import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = fileURLToPath(new URL(".", import.meta.url));
const root = resolve(here, "..");
const projectRoot = resolve(root, "..");
const read = (p) => readFileSync(resolve(root, p), "utf8");
const worker = read("src/index.js");
const safeJson = read("src/safe-json.js");
const migration = read("migrations/0001_initial.sql");
const seed = read("seed/skills.sql");
const manifest = JSON.parse(readFileSync(resolve(projectRoot, "server.json"), "utf8"));
const checks = [
 ["D3 adapter is an explicit npm dependency", worker.includes('from "@d3-inc/d3-dna-cloudflare-adapter"')],
 ["Worker entry point is wrapped", worker.includes("export default withD3Edge(")],
 ["bounded JSON parser is imported", worker.includes('readJsonBody as sfReadJson } from "./safe-json.js"')],
 ["bounded JSON parser enforces streamed size", safeJson.includes("total > maxBytes")],
 ["bounded JSON parser rejects invalid UTF-8", safeJson.includes('new TextDecoder("utf-8", { fatal: true })')],
 ["unbounded request.json() is absent", !worker.includes("request.json()")],
 ["streamed body size is enforced", safeJson.includes("total > maxBytes")],
 ["OpenAPI analytics path is declared only once", (worker.match(/"\\/api\\/analytics":\\{/g) || []).length === 2],
 ["admin authentication is implemented", worker.includes("SKILLFORGE_ADMIN_KEY")],
 ["API registration migration exists", migration.includes("CREATE TABLE IF NOT EXISTS api_client_registrations")],
 ["skill version history migration exists", migration.includes("CREATE TABLE IF NOT EXISTS skill_versions")],
 ["skill reviews migration exists", migration.includes("CREATE TABLE IF NOT EXISTS skill_reviews")],
 ["published skill seed contains 35 records", (seed.match(/INSERT OR IGNORE INTO skills/g) || []).length === 35],
 ["seed excludes operational telemetry", !/INSERT OR IGNORE INTO (api_events|page_views|external_clients|api_clients)/i.test(seed)],
 ["MCP registry identity matches", manifest.name === "tech.1337ai/skillforge"],
 ["MCP endpoint matches production domain", manifest.remotes?.some((x) => x.url === "https://1337ai.tech/mcp")],
 ["Wrangler defaults to isolated staging", read("wrangler.toml").includes('name = "skillforge-hub-staging"') && read("wrangler.toml").includes("skillforge_test_20261223")]
];
checks.push(["no PEM private key material in Worker source", !/-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/.test(worker)]);
for (const [label, passed] of checks) console.log((passed ? "PASS " : "FAIL ") + label);
if (checks.some(([, passed]) => !passed)) process.exitCode = 1;
console.log(`\n${checks.filter(([, passed]) => passed).length}/${checks.length} checks passed.`);
