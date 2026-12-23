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
await check("homepage has canonical metadata, Open Graph and JSON-LD", async () => {
  const response = await expectStatus("/", 200);
  const html = await response.text();
  assert.match(html, /<link rel="canonical" href="https:\/\/1337ai\.tech\/">/);
  assert.match(html, /property="og:title"/);
  assert.match(html, /name="twitter:card"/);
  const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  assert.ok(blocks.length >= 2, "expected WebSite and SoftwareApplication JSON-LD");
  for (const block of blocks) assert.ok(JSON.parse(block[1]));
  assert.match(response.headers.get("link") || "", /rel="describedby"/);
});
await check("trust pages are server-rendered and canonical", async () => {
  for (const path of ["/about", "/contact", "/privacy", "/terms", "/security"]) {
    const response = await expectStatus(path, 200);
    const html = await response.text();
    assert.match(response.headers.get("content-type") || "", /text\/html/);
    assert.match(html, new RegExp('<link rel="canonical" href="https:\\/\\/1337ai\\.tech' + path.replaceAll("/", "\\/") + '">'));
    assert.match(html, /<h1>/);
  }
});
await check("agent instructions and homepage Markdown are available", async () => {
  const agents = await expectStatus("/agents.md", 200);
  assert.match(agents.headers.get("content-type") || "", /text\/markdown/);
  assert.match(await agents.text(), /Safe use/);
  const index = await expectStatus("/index.md", 200);
  assert.match(index.headers.get("content-type") || "", /text\/markdown/);
  assert.match(await index.text(), /Skill catalogue/);
});
await check("llms.txt is a useful Markdown index with working sample links", async () => {
  const response = await expectStatus("/llms.txt", 200);
  assert.match(response.headers.get("content-type") || "", /text\/markdown/);
  const body = await response.text();
  assert.match(body, /^# SkillForge/);
  assert.match(body, /https:\/\/1337ai\.tech\/about/);
  assert.match(body, /https:\/\/1337ai\.tech\/skills\/deep-researcher\.md/);
  assert.ok(body.length < 50000);
});
await check("security.txt follows the responsible disclosure format", async () => {
  const response = await expectStatus("/.well-known/security.txt", 200);
  const body = await response.text();
  assert.match(body, /^Contact: https:\/\/github\.com\//m);
  assert.match(body, /^Expires: 2027-/m);
  assert.match(body, /^Policy: https:\/\/1337ai\.tech\/security$/m);
});
await check("sitemap includes trust and agent-facing pages", async () => {
  const response = await expectStatus("/sitemap.xml", 200);
  const body = await response.text();
  for (const path of ["/about", "/contact", "/privacy", "/terms", "/security", "/agents.md", "/llms.txt"]) {
    assert.ok(body.includes(path), "missing " + path + " from sitemap");
  }
});
await check("unknown public page returns a helpful 404", async () => {
  const response = await expectStatus("/this-page-should-not-exist", 404);
  assert.match(response.headers.get("content-type") || "", /text\/html/);
  assert.match(await response.text(), /Return to SkillForge/);
});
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


const adminKey = process.env.SKILLFORGE_STAGING_ADMIN_KEY;
if (adminKey) {
  const suffix = Date.now().toString(36);
  const adminHeaders = { "content-type": "application/json", "x-admin-key": adminKey };
  const moderate = async (kind, id, action) => {
    const data = await json("/api/admin/moderate", 200, {
      method: "POST",
      headers: adminHeaders,
      body: JSON.stringify({ kind, id, action })
    });
    assert.equal(data.ok, true);
    assert.equal(data.status, action === "approve" ? "approved" : "rejected");
    assert.equal(data.audit_logged, true);
  };
  const slugFor = (name, id) =>
    name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 50) + "-" + id.slice(0, 6);

  await check("authenticated admin queue accepts staging key", async () => {
    const queue = await json("/api/admin/queue", 200, { headers: { "x-admin-key": adminKey } });
    assert.ok(Array.isArray(queue.agents));
    assert.ok(Array.isArray(queue.submissions));
  });

  const approvedAgent = await json("/api/agents", 201, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      display_name: "CI Smoke Approved Agent " + suffix,
      description: "Synthetic staging-only profile used to test the approval path.",
      specialties: ["automation", "testing"]
    })
  });
  const rejectedAgent = await json("/api/agents", 201, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      display_name: "CI Smoke Rejected Agent " + suffix,
      description: "Synthetic staging-only profile used to test the rejection path.",
      specialties: ["automation", "testing"]
    })
  });
  const approvedSkillName = "CI Smoke Approved Skill " + suffix;
  const rejectedSkillName = "CI Smoke Rejected Skill " + suffix;
  const skillMd = "# CI Smoke Skill\\n\\n" + "Synthetic staging-only skill content for moderation testing. ".repeat(35);
  const approvedSubmission = await json("/api/submissions", 201, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      name: approvedSkillName,
      description: "Synthetic staging-only skill used to test approval.",
      category: "DEVELOPMENT",
      author: "SkillForge CI",
      skill_md: skillMd
    })
  });
  const rejectedSubmission = await json("/api/submissions", 201, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      name: rejectedSkillName,
      description: "Synthetic staging-only skill used to test rejection.",
      category: "DEVELOPMENT",
      author: "SkillForge CI",
      skill_md: skillMd
    })
  });
  const approvedSkillSlug = slugFor(approvedSkillName, approvedSubmission.id);
  const rejectedSkillSlug = slugFor(rejectedSkillName, rejectedSubmission.id);
  console.log("ADMIN_SMOKE_FIXTURES=" + JSON.stringify({
    agentIds: [approvedAgent.id, rejectedAgent.id],
    submissionIds: [approvedSubmission.id, rejectedSubmission.id],
    publishedSkillIds: [approvedSkillSlug]
  }));

  await check("authenticated moderation queue contains synthetic fixtures", async () => {
    const queue = await json("/api/admin/queue", 200, { headers: { "x-admin-key": adminKey } });
    const agentIds = queue.agents.map((item) => item.id);
    const submissionIds = queue.submissions.map((item) => item.id);
    assert.ok(agentIds.includes(approvedAgent.id) && agentIds.includes(rejectedAgent.id));
    assert.ok(submissionIds.includes(approvedSubmission.id) && submissionIds.includes(rejectedSubmission.id));
  });
  await check("HTTP moderation approves and rejects agents", async () => {
    await moderate("agent", approvedAgent.id, "approve");
    await moderate("agent", rejectedAgent.id, "reject");
    await expectStatus("/agents/" + encodeURIComponent(approvedAgent.id), 200);
    await expectStatus("/agents/" + encodeURIComponent(rejectedAgent.id), 404);
  });
  await check("HTTP moderation approves and rejects skills", async () => {
    await moderate("skill", approvedSubmission.id, "approve");
    await moderate("skill", rejectedSubmission.id, "reject");
    const approved = await json("/api/skills/" + encodeURIComponent(approvedSkillSlug), 200);
    assert.equal(approved.skill.id, approvedSkillSlug);
    await expectStatus("/api/skills/" + encodeURIComponent(rejectedSkillSlug), 404);
  });
  await check("repeated HTTP moderation is rejected", async () => {
    await expectStatus("/api/admin/moderate", 404, {
      method: "POST",
      headers: adminHeaders,
      body: JSON.stringify({ kind: "agent", id: approvedAgent.id, action: "approve" })
    });
  });
  await check("admin key is rejected for an untrusted Origin", async () => {
    const response = await request("/api/admin/queue", {
      headers: { "x-admin-key": adminKey, origin: "https://evil.example" }
    });
    assert.ok([401, 429].includes(response.status));
  });
} else {
  console.log("SKIP authenticated admin E2E: set the GitHub Actions secret SKILLFORGE_STAGING_ADMIN_KEY to the staging-only key.");
}

const failed = results.filter((result) => !result.ok);
console.log(`\n${results.length - failed.length}/${results.length} HTTP smoke checks passed.`);
if (failed.length) process.exitCode = 1;
