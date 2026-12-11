import express from 'express';
import cors from 'cors';
import path from 'node:path';
import { schemes, states, sectors } from '../client/src/schemes.js';

const app = express();
app.use(cors());
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    counts: { schemes: schemes.length },
    providers: {
      groq: Boolean(process.env.GROQ_API_KEY || process.env.GROq_API_KEY),
      gemini: Boolean(process.env.GEMINI_API_KEY),
      openrouter: Boolean(process.env.OPENROUTER_API_KEY),
    },
  });
});

type Lang = 'en' | 'hi';
type Provider = 'groq' | 'gemini' | 'openrouter';
type AssistInput = { query: string; state?: string; sector?: string; lang?: Lang };
type ProviderConfig = { name: Provider; key: string; model: string };

const PRIORITY: Provider[] = ['groq', 'gemini', 'openrouter'];
const activeCalls: Record<Provider, number> = { groq: 0, gemini: 0, openrouter: 0 };
const TIMEOUT_MS = 8_000;
const STOP_WORDS = new Set(['the', 'and', 'for', 'with', 'what', 'which', 'who', 'how', 'can', 'are', 'does', 'is', 'need', 'this', 'that', 'from', 'about', 'please', 'help', 'want', 'get', 'you', 'your', 'my']);

function configs(): ProviderConfig[] {
  const result: ProviderConfig[] = [];
  const g = process.env.GROq_API_KEY || process.env.GROQ_API_KEY;
  const gm = process.env.GEMINI_API_KEY;
  const o = process.env.OPENROUTER_API_KEY;
  if (g) result.push({ name: 'groq', key: g, model: 'llama-3.3-70b-versatile' });
  if (gm) result.push({ name: 'gemini', key: gm, model: 'gemini-2.0-flash' });
  if (o) result.push({ name: 'openrouter', key: o, model: 'meta-llama/llama-3.3-70b-instruct' });
  return result;
}

function primaryAndFailover(available: ProviderConfig[]): ProviderConfig[] {
  const ranked = [...available].sort((a, b) => activeCalls[a.name] - activeCalls[b.name] || PRIORITY.indexOf(a.name) - PRIORITY.indexOf(b.name));
  const primary = ranked[0];
  return primary ? [primary, ...available.filter((item) => item.name !== primary.name).sort((a, b) => PRIORITY.indexOf(a.name) - PRIORITY.indexOf(b.name))] : [];
}

export function searchTerms(query: string): string[] {
  const words = query.toLowerCase().match(/[\p{L}\p{M}\p{N}]+/gu) ?? [];
  return [...new Set(words.filter((word) => word.length >= 3 && !STOP_WORDS.has(word)))].slice(0, 6);
}

export function groundSchemes(input: AssistInput) {
  const terms = searchTerms(input.query);
  return schemes.filter((s) => {
    if (input.state && input.state !== 'all' && s.state !== input.state) return false;
    if (input.sector && input.sector !== 'all' && s.sector !== input.sector) return false;
    if (!terms.length) return true;
    const text = `${s.name} ${s.summary} ${states[s.state]} ${sectors[s.sector]}`.toLowerCase();
    return terms.some((t) => text.includes(t));
  }).slice(0, 5);
}

export function offlineAnswer(input: AssistInput, matched: typeof schemes) {
  if (!matched.length) {
    return {
      answerEn: `No specific welfare schemes in the YojanaSetu catalog matched your query "${input.query}". Please check the filter selections or try another state/sector.`,
      answerHi: `योजनासेतु सूची में आपके प्रश्न "${input.query}" से मेल खाने वाली कोई योजना नहीं मिली। कृपया फ़िल्टर बदलें या अन्य राज्य/क्षेत्र का प्रयास करें।`,
    };
  }
  const titles = matched.map((s) => `- ${s.name} (${states[s.state]} · ${sectors[s.sector]}): ${s.summary}`).join('\n');
  return {
    answerEn: `Here are the matching welfare schemes based on your query:\n${titles}\nVisit official links for eligibility and application details.`,
    answerHi: `आपके प्रश्न के आधार पर कल्याणकारी योजनाएँ:\n${titles}\nपात्रता और आवेदन विवरण हेतु आधिकारिक लिंक देखें।`,
  };
}

function promptFor(input: AssistInput, groundingText: string): string {
  return `You are YojanaSetu, a helpful Indian welfare scheme guide. Answer the user's query in both English and Hindi. Ground every claim only in the supplied scheme JSON. Return only a JSON object with string fields answerEn and answerHi.\nUser query: ${input.query}\nPreferred language: ${input.lang ?? 'en'}\nScheme JSON: ${groundingText}`;
}

async function providerText(config: ProviderConfig, prompt: string): Promise<string> {
  const signal = AbortSignal.timeout(TIMEOUT_MS);
  let response: Response;
  if (config.name === 'gemini') {
    response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${config.model}:generateContent`, {
      method: 'POST', signal,
      headers: { 'content-type': 'application/json', 'x-goog-api-key': config.key },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
    });
  } else {
    const endpoint = config.name === 'groq' ? 'https://api.groq.com/openai/v1/chat/completions' : 'https://openrouter.ai/api/v1/chat/completions';
    response = await fetch(endpoint, {
      method: 'POST', signal,
      headers: { authorization: `Bearer ${config.key}`, 'content-type': 'application/json' },
      body: JSON.stringify({ model: config.model, messages: [{ role: 'user', content: prompt }], temperature: 0.2 }),
    });
  }
  if (!response.ok) throw new Error(`Provider request failed with status ${response.status}`);
  const data = await response.json() as Record<string, unknown>;
  if (config.name === 'gemini') {
    const candidates = data.candidates as Array<{ content?: { parts?: Array<{ text?: string }> } }> | undefined;
    return candidates?.[0]?.content?.parts?.map((part) => part.text ?? '').join('') ?? '';
  }
  const choices = data.choices as Array<{ message?: { content?: string } }> | undefined;
  return choices?.[0]?.message?.content ?? '';
}

function parseAnswer(text: string): { answerEn: string; answerHi: string } | null {
  const cleaned = text.trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '');
  try {
    const parsed = JSON.parse(cleaned) as Record<string, unknown>;
    if (typeof parsed.answerEn === 'string' && typeof parsed.answerHi === 'string') {
      return { answerEn: parsed.answerEn, answerHi: parsed.answerHi };
    }
  } catch {}
  return null;
}

app.post('/api/assist', async (req, res, next) => {
  try {
    const body = req.body;
    if (!body || typeof body !== 'object' || typeof body.query !== 'string' || !body.query.trim()) {
      return res.status(400).json({ error: 'query required' });
    }
    const input: AssistInput = {
      query: body.query,
      state: typeof body.state === 'string' ? body.state : undefined,
      sector: typeof body.sector === 'string' ? body.sector : undefined,
      lang: body.lang === 'hi' ? 'hi' : 'en',
    };
    const matched = groundSchemes(input);
    const groundingText = JSON.stringify(matched.map((s) => ({ name: s.name, state: states[s.state], sector: sectors[s.sector], summary: s.summary, url: s.url })));
    const offline = offlineAnswer(input, matched);
    const available = configs();
    for (const config of primaryAndFailover(available)) {
      activeCalls[config.name] += 1;
      try {
        const raw = await providerText(config, promptFor(input, groundingText));
        const parsed = parseAnswer(raw);
        if (!parsed) continue;
        return res.json({ ...parsed, providerUsed: config.name, fallbackUsed: false, matchedSchemes: matched.map((s) => s.name) });
      } catch {
      } finally {
        activeCalls[config.name] -= 1;
      }
    }
    res.json({ ...offline, providerUsed: null, fallbackUsed: true, matchedSchemes: matched.map((s) => s.name) });
  } catch (error) { next(error); }
});

const clientDist = path.resolve('dist');
app.use(express.static(clientDist));
app.get(/^(?!\/api(?:\/|$)).*/, (_req, res) => res.sendFile(path.join(clientDist, 'index.html')));

app.listen(Number(process.env.PORT) || 3002, () => console.log(`YojanaSetu server listening on port ${process.env.PORT || 3002}`));
