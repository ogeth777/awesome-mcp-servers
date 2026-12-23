import assert from "node:assert/strict";

const base = (process.env.SKILLFORGE_SMOKE_URL || "").replace(/\/+$/, "");
assert.ok(base.startsWith("https://"), "SKILLFORGE_SMOKE_URL must be an HTTPS URL");

const results = [];
async function check(name, run) {
  try {
    await run();
    results.push({ name, ok: true });
    console.log("PASS " + name);
  } catch (error) {
    results.push({ name, ok: false });
    console.error("FAIL " + name + ": " + (error?.message || error));
  }
}
async function request(path, init = {}) {
  const headers = new Headers(init.headers || {});
  if (!headers.has("user-agent")) headers.set("user-agent", "Mozilla/5.0 (compatible; SkillForgeSmoke/1.0; +https://1337ai.tech)");
  if (!headers.has("accept")) headers.set("accept", "text/html,application/json,application/xml,text/plain,*/*");
  return fetch(base + path, { redirect: "manual", ...init, headers });
}
async function expectStatus(path, expected, init) {
  const response = await request(path, init);
  if (response.status !== expected) {
    const body = (await response.clone().text()).slice(0, 240).replace(/\\s+/g, " ");
    throw new Error(path + " returned " + response.status + "; body: " + body);
  }
  return response;
}
async function json(path, expected = 200, init) {
  const response = await expectStatus(path, expected, init);
  return response.json();
}

await check("health endpoint and D1 connection", async () => {
  const data = await json("/api/health");
  assert.equal(data.status, "ok");
  assert.equal(data.database, "connected");
});
await check("public stats reflect seeded catalogue", async () => {
  const data = await json("/api/stats");
  assert.equal(data.published_skills, 35);
});
await check("catalogue JSON exposes 35 published skills", async () => {
  const data = await json("/catalog.json");
  assert.equal(data.total, 35);
  assert.equal(data.skills.length, 35);
});
await check("MCP discovery manifest is valid", async () => {
  const data = await json("/.well-known/mcp.json");
  assert.equal(data.name, "SkillForge");
  assert.ok(data.url.endsWith("/mcp"));
});
await check("OpenAPI document is valid and includes MCP", async () => {
  const data = await json("/openapi.json");
  assert.equal(data.openapi, "3.1.0");
  assert.ok(data.paths["/mcp"]);
  assert.ok(data.paths["/api/analytics"]);
});
await check("robots.txt and sitemap.xml are reachable", async () => {
  const robots = await expectStatus("/robots.txt", 200);
  assert.match(await robots.text(), /User-agent:/);
  const sitemap = await expectStatus("/sitemap.xml", 200);
  assert.match(await sitemap.text(), /urlset/);
});
for (const path of ["/", "/docs", "/integrate", "/agents", "/skills/deep-researcher"]) {
  await check("public page " + path, async () => {
    const response = await expectStatus(path, 200);
    assert.match(response.headers.get("content-type") || "", /text\/html/);
  });
}
await check("raw SKILL.md download", async () => {
  const response = await expectStatus("/skills/deep-researcher.md", 200);
  assert.match(await response.text(), /Deep Research Analyst/);
});
await check("unknown skill API returns 404", async () => {
  await expectStatus("/api/skill-content/no-such-skill", 404);
});
async function expectAuthBlocked(path, init) {
  const response = await request(path, init);
  assert.ok([401, 429].includes(response.status), path + " should reject unauthenticated access; got " + response.status);
  const data = await response.json();
  if (response.status === 401) assert.equal(data.error, "Unauthorized");
  if (response.status === 429) assert.match(data.error, /Too many failed admin authentication attempts/);
}
await check("admin queue blocks unauthenticated access", async () => {
  await expectAuthBlocked("/api/admin/queue");
});
await check("admin moderation blocks unauthenticated access", async () => {
  await expectAuthBlocked("/api/admin/moderate", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ kind: "skill", id: "smoke-test", action: "approve" })
  });
});
await check("API client registration validates input", async () => {
  await expectStatus("/api/clients", 400, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ client_name: "x" })
  });
});
await check("oversized REST request is rejected", async () => {
  await expectStatus("/api/clients", 413, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ client_name: "x".repeat(70000) })
  });
});
await check("MCP legacy initialization works", async () => {
  const data = await json("/mcp", 200, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      accept: "application/json, text/event-stream",
      "mcp-protocol-version": "2025-11-25"
    },
    body: JSON.stringify({
      jsonrpc: "2.0",
      id: 1,
      method: "initialize",
      params: {
        protocolVersion: "2025-11-25",
        capabilities: {},
        clientInfo: { name: "skillforge-http-smoke", version: "1.0.0" }
      }
    })
  });
  assert.equal(data.result.protocolVersion, "2025-11-25");
});
await check("MCP tools/list exposes SkillForge tools", async () => {
  const data = await json("/mcp", 200, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      accept: "application/json, text/event-stream",
      "mcp-protocol-version": "2025-11-25"
    },
    body: JSON.stringify({ jsonrpc: "2.0", id: 2, method: "tools/list", params: {} })
  });
  const names = (data.result.tools || []).map((tool) => tool.name);
  assert.ok(names.includes("search_skills"));
  assert.ok(names.includes("get_skill"));
});
await check("MCP search_skills tool executes read-only query", async () => {
  const data = await json("/mcp", 200, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      accept: "application/json, text/event-stream",
      "mcp-protocol-version": "2025-11-25"
    },
    body: JSON.stringify({
      jsonrpc: "2.0",
      id: 3,
      method: "tools/call",
      params: { name: "search_skills", arguments: { query: "security", limit: 3 } }
    })
  });
  assert.equal(data.result.isError, false);
});

const failed = results.filter((result) => !result.ok);
console.log(`\n${results.length - failed.length}/${results.length} HTTP smoke checks passed.`);
if (failed.length) process.exitCode = 1;
