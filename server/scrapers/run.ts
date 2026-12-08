import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { nationalRuleScrapers, nationalSchemeScrapers } from "./national/index.ts";
import { stateScrapers } from "./states/index.ts";
import {
  defaultOfficialLinkClient,
  emptyLinkCache,
  emptyLinkReport,
  enrichGovtRulesWithLinks,
  enrichSchemesWithLinks,
  type LinkCache,
  type LinkReport,
  type ScrapedGovtRule,
  type ScrapedScheme,
  type SchemeWithDiscovery,
} from "./links.ts";
import type { GovtRule } from "../../shared/types.ts";

/**
 * D1 export runner. Rows preserve the existing database fields and add verified
 * scheme/application links and application guidance. Offline rows remain
 * available for previews; fallback IDs must still be excluded before D1 inserts.
 */
export interface ScrapeOutput {
  schemaVersion: 1;
  scrapedAt: string;
  counts: {
    schemes: number;
    govtRules: number;
    fallbackRecords: number;
  };
  fallbackIds: string[];
  schemes: ScrapedScheme[];
  govtRules: ScrapedGovtRule[];
}

interface RuntimeProcess {
  argv?: string[];
  stdout?: { write: (message: string) => void };
  stderr?: { write: (message: string) => void };
  exitCode?: number;
  env?: Record<string, string | undefined>;
}

interface ScrapeRun {
  output: ScrapeOutput;
  cache: LinkCache;
  report: LinkReport;
  cacheWritable: boolean;
}

const CACHE_PATH = fileURLToPath(new URL("./cache/links.json", import.meta.url));
const REPORT_PATH = fileURLToPath(new URL("./link-report.json", import.meta.url));

async function safelyRun<T>(scraper: () => Promise<T[]>): Promise<T[]> {
  try {
    return await scraper();
  } catch {
    return [];
  }
}

function byId<T extends { id: string }>(records: T[]): T[] {
  const ids = new Set<string>();
  return records.filter((record) => {
    if (ids.has(record.id)) return false;
    ids.add(record.id);
    return true;
  });
}

function combineLinkReports(...reports: LinkReport[]): LinkReport {
  const combined = emptyLinkReport();
  for (const report of reports) {
    combined.checked += report.checked;
    combined.ok += report.ok;
    combined.redirected += report.redirected;
    combined.dead += report.dead;
    combined.stale += report.stale;
    combined.homepageRejected += report.homepageRejected;
    combined.missing += report.missing;
    combined.homepageOnly += report.homepageOnly;
    combined.attempts.push(...report.attempts);
  }
  return combined;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

async function loadLinkCache(): Promise<{ cache: LinkCache; writable: boolean }> {
  try {
    const text = await readFile(CACHE_PATH, "utf8");
    const parsed: unknown = JSON.parse(text);
    if (!isRecord(parsed) || parsed.schemaVersion !== 1 || !isRecord(parsed.entries)) {
      return { cache: emptyLinkCache(), writable: false };
    }
    return { cache: parsed as unknown as LinkCache, writable: true };
  } catch (error) {
    if (isRecord(error) && error.code === "ENOENT") return { cache: emptyLinkCache(), writable: true };
    return { cache: emptyLinkCache(), writable: false };
  }
}

async function writeJson(path: string, value: unknown): Promise<void> {
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, `${JSON.stringify(value, null, 2)}\n`, "utf8");
}

async function writeCacheAtomically(cache: LinkCache): Promise<void> {
  await mkdir(dirname(CACHE_PATH), { recursive: true });
  const temporaryPath = `${CACHE_PATH}.tmp`;
  await writeFile(temporaryPath, `${JSON.stringify(cache, null, 2)}\n`, "utf8");
  await rename(temporaryPath, CACHE_PATH);
}

async function createScrapeRun(): Promise<ScrapeRun> {
  const cacheState = await loadLinkCache();
  const [nationalSchemes, nationalRules, stateResults] = await Promise.all([
    Promise.all(nationalSchemeScrapers.map(({ run }) => safelyRun<SchemeWithDiscovery>(run))),
    Promise.all(nationalRuleScrapers.map(({ run }) => safelyRun<GovtRule>(run))),
    Promise.all(stateScrapers.map(({ run }) => safelyRun<SchemeWithDiscovery>(run))),
  ]);

  const schemes = byId([...nationalSchemes.flat(), ...stateResults.flat()]).sort((left, right) => {
    const stateOrder = left.stateCode.localeCompare(right.stateCode, "en");
    return stateOrder || left.name.localeCompare(right.name, "en");
  });
  const govtRules = byId(nationalRules.flat()).sort((left, right) => {
    return right.updatedAt.localeCompare(left.updatedAt) || left.title.localeCompare(right.title, "en");
  });
  const schemeLinks = await enrichSchemesWithLinks(schemes, {
    client: defaultOfficialLinkClient,
    cache: cacheState.cache,
  });
  const ruleLinks = await enrichGovtRulesWithLinks(govtRules, {
    client: defaultOfficialLinkClient,
    cache: schemeLinks.cache,
  });
  const report = combineLinkReports(schemeLinks.report, ruleLinks.report);
  const fallbackIds = [...schemeLinks.schemes, ...ruleLinks.rules]
    .filter((record) => record.id.startsWith("fallback-"))
    .map((record) => record.id)
    .sort();

  return {
    output: {
      schemaVersion: 1,
      scrapedAt: new Date().toISOString(),
      counts: {
        schemes: schemeLinks.schemes.length,
        govtRules: ruleLinks.rules.length,
        fallbackRecords: fallbackIds.length,
      },
      fallbackIds,
      schemes: schemeLinks.schemes,
      govtRules: ruleLinks.rules,
    },
    cache: ruleLinks.cache,
    report,
    cacheWritable: cacheState.writable,
  };
}

/** Execute all national and state scrapers and return a D1-ready JSON bundle. */
export async function runScrapers(): Promise<ScrapeOutput> {
  return (await createScrapeRun()).output;
}

export const runAllScrapers = runScrapers;

function isDirectExecution(): boolean {
  const runtime = globalThis as typeof globalThis & { process?: RuntimeProcess };
  const entryPath = runtime.process?.argv?.[1];
  if (!entryPath) return false;
  const modulePath = decodeURIComponent(new URL(import.meta.url).pathname).replace(/\\/g, "/");
  const normalizedEntry = entryPath.replace(/\\/g, "/");
  return modulePath === normalizedEntry || modulePath.endsWith(`/${normalizedEntry.replace(/^\.\//, "")}`);
}

async function main(): Promise<void> {
  const runtime = globalThis as typeof globalThis & { process?: RuntimeProcess };
  try {
    const result = await createScrapeRun();
    await writeJson(REPORT_PATH, result.report);
    if (result.cacheWritable) await writeCacheAtomically(result.cache);
    const json = `${JSON.stringify(result.output, null, 2)}\n`;
    if (runtime.process?.stdout) runtime.process.stdout.write(json);
    else console.log(json);
    if (runtime.process?.env?.CI === "true" && (result.report.dead > 0 || result.report.homepageOnly > 0)) {
      if (runtime.process.stderr) {
        runtime.process.stderr.write(
          `Scraper link gate failed: dead=${result.report.dead}, homepageOnly=${result.report.homepageOnly}\n`,
        );
      }
      runtime.process.exitCode = 1;
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    const output = `Scraper runner failed: ${message}\n`;
    if (runtime.process?.stderr) runtime.process.stderr.write(output);
    else console.error(output);
    if (runtime.process) runtime.process.exitCode = 1;
  }
}

if (isDirectExecution()) void main();
