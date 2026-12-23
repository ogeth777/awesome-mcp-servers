const domain = process.env.SKILLFORGE_D3_DOMAIN || "1337ai.tech";
const apiKey = process.env.D3_API_KEY;
const requireReady = process.argv.includes("--require-ready");

const url = new URL("https://api.d3.com/v1/check");
url.searchParams.set("domain", domain);
if (apiKey) url.searchParams.set("fresh", "true");

const headers = { accept: "application/json" };
if (apiKey) headers.authorization = "Bearer " + apiKey;

let response;
try {
  response = await fetch(url, { headers, signal: AbortSignal.timeout(30000) });
} catch (error) {
  console.error("Could not reach the D3 readiness API:", error?.message || error);
  process.exit(1);
}

if (!response.ok) {
  const body = (await response.text()).slice(0, 1000);
  console.error("D3 readiness API returned", response.status, body);
  process.exit(1);
}

const report = await response.json();
const readiness = report.readiness;
if (!readiness || !Array.isArray(readiness.checks)) {
  console.error("D3 returned an unexpected readiness response.");
  process.exit(1);
}

console.log("D3 Agent Readiness —", report.domain || domain);
console.log("Checked:", report.checkedAt || "unknown");
console.log("Cached:", report.cached === true ? "yes (up to one hour old)" : "no");
console.log("Score:", readiness.passed + "/4");
console.log("Ready:", readiness.ready === true ? "YES" : "NO");
for (const check of readiness.checks) {
  const suffix = check.reason ? " — " + check.reason : "";
  console.log((check.state === "pass" ? "PASS" : check.state === "fail" ? "FAIL" : "UNKNOWN") + " " + check.id + suffix);
}
if (requireReady && readiness.ready !== true) process.exitCode = 1;
