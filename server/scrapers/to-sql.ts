import { runScrapers, type ScrapeOutput } from "./run.ts";
import type { GovtRule, Scheme } from "../../shared/types.ts";

const SCHEME_COLUMNS = [
  "id",
  "name",
  "description",
  "state_code",
  "target_group",
  "benefit",
  "eligibility",
  "documents",
  "how_to_apply",
  "official_url",
  "min_age",
  "max_age",
  "max_annual_income_inr",
  "requires_farmer",
  "gender",
  "created_at",
  "updated_at",
].join(", ");

const GOVT_RULE_COLUMNS = [
  "id",
  "title",
  "summary",
  "details",
  "state_code",
  "category",
  "effective_date",
  "source_url",
  "created_at",
  "updated_at",
].join(", ");

/** Quote one string as a SQLite SQL literal. */
function sqlString(value: string): string {
  return `'${value.replace(/'/g, "''")}'`;
}

function nullableSqlString(value: string | null): string {
  return value === null ? "NULL" : sqlString(value);
}

function sqlNumber(value: number | null): string {
  if (value === null) return "NULL";
  if (!Number.isFinite(value)) throw new TypeError(`Cannot emit a non-finite SQL number: ${value}`);
  return String(value);
}

function sqlStringArray(value: readonly string[]): string {
  return sqlString(JSON.stringify(value));
}

function schemeValues(scheme: Scheme): string[] {
  return [
    sqlString(scheme.id),
    sqlString(scheme.name),
    sqlString(scheme.description),
    sqlString(scheme.stateCode),
    sqlString(scheme.targetGroup),
    sqlString(scheme.benefit),
    sqlStringArray(scheme.eligibility),
    sqlStringArray(scheme.documents),
    sqlString(scheme.howToApply),
    nullableSqlString(scheme.officialUrl),
    sqlNumber(scheme.minAge),
    sqlNumber(scheme.maxAge),
    sqlNumber(scheme.maxAnnualIncomeInr),
    scheme.requiresFarmer ? "1" : "0",
    nullableSqlString(scheme.gender),
    sqlString(scheme.createdAt),
    sqlString(scheme.updatedAt),
  ];
}

function govtRuleValues(rule: GovtRule): string[] {
  return [
    sqlString(rule.id),
    sqlString(rule.title),
    sqlString(rule.summary),
    sqlString(rule.details),
    sqlString(rule.stateCode),
    sqlString(rule.category),
    nullableSqlString(rule.effectiveDate),
    nullableSqlString(rule.sourceUrl),
    sqlString(rule.createdAt),
    sqlString(rule.updatedAt),
  ];
}

function insertStatement(table: string, columns: string, values: string[]): string {
  return `INSERT OR REPLACE INTO ${table} (${columns}) VALUES (${values.join(", ")});`;
}

/**
 * Convert a scraper bundle into D1-compatible SQL, omitting every row whose ID
 * is listed as a fallback. Each INSERT is kept on one line for easy inspection.
 */
export function scrapeOutputToSql(output: ScrapeOutput): string {
  const fallbackIds = new Set(output.fallbackIds);
  const statements = [
    ...output.schemes
      .filter((scheme) => !fallbackIds.has(scheme.id))
      .map((scheme) => insertStatement("schemes", SCHEME_COLUMNS, schemeValues(scheme))),
    ...output.govtRules
      .filter((rule) => !fallbackIds.has(rule.id))
      .map((rule) => insertStatement("govt_rules", GOVT_RULE_COLUMNS, govtRuleValues(rule))),
  ];

  return statements.join("\n");
}

interface RuntimeProcess {
  argv?: string[];
  stdout?: { write: (message: string) => void };
  stderr?: { write: (message: string) => void };
  exitCode?: number;
}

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
    const sql = scrapeOutputToSql(await runScrapers());
    if (!sql) return;
    const output = `${sql}\n`;
    if (runtime.process?.stdout) runtime.process.stdout.write(output);
    else console.log(output);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    const output = `Scraper SQL export failed: ${message}\n`;
    if (runtime.process?.stderr) runtime.process.stderr.write(output);
    else console.error(output);
    if (runtime.process) runtime.process.exitCode = 1;
  }
}

if (isDirectExecution()) void main();
