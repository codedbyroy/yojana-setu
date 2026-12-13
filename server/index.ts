import express, { type ErrorRequestHandler } from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { schemes, states, sectors, schemeSearchText } from '../client/src/schemes.ts';

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '4kb' }));

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    counts: { schemes: schemes.length },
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
  const words = query.normalize('NFC').toLowerCase().match(/[\p{L}\p{M}\p{N}]+/gu) ?? [];
  return [...new Set(words.filter((word) => word.length >= 3 && !STOP_WORDS.has(word)))].slice(0, 6);
}

export function groundSchemes(input: AssistInput) {
  const terms = searchTerms(input.query);
  return schemes.filter((s) => {
    if (input.state && input.state !== 'all' && s.state !== input.state) return false;
    if (input.sector && input.sector !== 'all' && s.sector !== input.sector) return false;
    if (!terms.length) return false;
    const text = schemeSearchText(s);
    return terms.some((t) => text.includes(t));
  }).slice(0, 5);
}

function catalogAnswer(matched: typeof schemes) {
  return matched.length ? {
    answerEn: 'These catalog entries might help. Use the linked sources to check the published criteria.',
    answerHi: 'सूची की ये योजनाएँ उपयोगी हो सकती हैं। पात्रता की शर्तें जानने के लिए दिए गए स्रोत देखें।',
  } : {
    answerEn: 'No matching catalog entries. Try a scheme name, a topic, or different filters.',
    answerHi: 'सूची में कोई योजना नहीं मिली। योजना का नाम, विषय या अलग फ़िल्टर आज़माएँ।',
  };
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

function rankedSchemes(raw: string, matched: typeof schemes) {
  const order: unknown = JSON.parse(raw.trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, ''));
  if (!Array.isArray(order) || order.length !== matched.length || new Set(order).size !== order.length ||
      !order.every((index) => Number.isInteger(index) && index >= 0 && index < matched.length)) return null;
  return order.map((index) => matched[index]);
}

function validFilter(value: unknown, options: Record<string, string>) {
  return value === undefined || (typeof value === 'string' && Object.hasOwn(options, value));
}

app.post('/api/assist', async (req, res) => {
  res.set('Cache-Control', 'no-store');
  const body = req.body;
  if (!body || typeof body.query !== 'string' || !body.query.trim() || body.query.length > 300 ||
      !validFilter(body.state, states) || !validFilter(body.sector, sectors) ||
      (body.lang !== undefined && body.lang !== 'en' && body.lang !== 'hi')) {
    return res.status(400).json({ error: 'Provide a query of 1 to 300 characters and valid catalog filters.' });
  }

  const matched = groundSchemes(body);
  let ordered = matched;
  let providerUsed: Provider | null = null;
  // Only send public catalog data. Raw questions and profile details stay out of provider requests.
  if (matched.length > 1) {
    const entries = matched.map(({ name, summary }, index) => ({ index, name, summary }));
    const prompt = `Rank these public catalog entries by how descriptive they are. Return only a JSON array containing all indexes once. ${JSON.stringify(entries)}`;
    for (const config of primaryAndFailover(configs())) {
      if (activeCalls[config.name] >= 2) continue;
      activeCalls[config.name] += 1;
      try {
        const ranked = rankedSchemes(await providerText(config, prompt), matched);
        if (!ranked) continue;
        ordered = ranked;
        providerUsed = config.name;
        break;
      } catch {
        // Try the next configured provider, then use the catalog order.
      } finally {
        activeCalls[config.name] -= 1;
      }
    }
  }
  res.json({
    ...catalogAnswer(ordered),
    providerUsed,
    fallbackUsed: providerUsed === null,
    matchedSchemes: ordered.map((scheme) => scheme.name),
    sources: ordered.map(({ name, url }) => ({ name, url })),
  });
});

const clientDist = fileURLToPath(new URL('../client/dist/', import.meta.url));
app.use(express.static(clientDist));
app.get(/^(?!\/api(?:\/|$)).*/, (_req, res) => res.sendFile(path.join(clientDist, 'index.html')));

const handleError: ErrorRequestHandler = (error, _req, res, next) => {
  if (res.headersSent) return next(error);
  const status = error.status === 400 || error.status === 413 ? error.status : 500;
  res.status(status).json({ error: status === 500 ? 'Request failed' : 'Invalid request body' });
};
app.use(handleError);

const server = app.listen(Number(process.env.PORT ?? 3002), process.env.HOST ?? '127.0.0.1', (error) => {
  if (error) throw error;
  const address = server.address();
  if (address && typeof address !== 'string') console.log(`YojanaSetu listening on port ${address.port}`);
});
