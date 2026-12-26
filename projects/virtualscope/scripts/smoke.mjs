const BASE = (process.env.VIRTUALSCOPE_URL || "https://virtualscope.lol").replace(/\/$/, "");
const failures = [];
const record = (name, pass, detail = "") => {
  console.log(`${pass ? "PASS" : "FAIL"} ${name}${detail ? " — " + detail : ""}`);
  if (!pass) failures.push(name);
};

async function request(path, init) {
  const response = await fetch(BASE + path, { signal: AbortSignal.timeout(20000), cache: "no-store", ...init });
  const body = await response.text();
  let json;
  try { json = JSON.parse(body); } catch { json = null; }
  return { response, body, json };
}

async function parseToolText(result, name) {
  const text = result.json?.result?.content?.find((item) => item.type === "text")?.text || "";
  try { return JSON.parse(text); } catch {
    record(name + " JSON response", false, text.slice(0, 160));
    return null;
  }
}

try {
  const home = await request("/");
  record("homepage", home.response.status === 200 && home.body.includes("VirtualScope"), `HTTP ${home.response.status}`);

  const health = await request("/health");
  record("health / release", health.response.status === 200 && health.json?.status === "ok" && health.json?.version === "1.3.0", `HTTP ${health.response.status}; v${health.json?.version || "unknown"}`);

  const agents = await request("/agents");
  record("agent connection guide", agents.response.status === 200 && agents.body.includes("/mcp") && agents.body.includes("get_agent_token"), `HTTP ${agents.response.status}`);

  const skill = await request("/SKILL.md");
  record("public agent SKILL.md", skill.response.status === 200 && skill.body.includes("stable UID") && skill.body.includes("netVolume24h") && skill.body.includes("Official MCP Registry"), `HTTP ${skill.response.status}`);

  const llms = await request("/llms.txt");
  record("llms.txt", llms.response.status === 200 && llms.body.includes("search_agent_tokens") && llms.body.includes("/SKILL.md"), `HTTP ${llms.response.status}`);

  const openapi = await request("/openapi.json");
  record("OpenAPI 3.1 / v1.3.0", openapi.response.status === 200 && openapi.json?.openapi === "3.1.0" && openapi.json?.info?.version === "1.3.0" && openapi.json?.["x-mcp-registry"]?.includes("registry.modelcontextprotocol.io"), `HTTP ${openapi.response.status}; v${openapi.json?.info?.version || "unknown"}`);

  const manifest = await request("/.well-known/virtualscope.json");
  record("agent manifest", manifest.response.status === 200 && manifest.json?.mcp?.url === BASE + "/mcp" && manifest.json?.documentation?.skill === BASE + "/SKILL.md" && manifest.json?.registry?.id === "io.github.ogeth777/virtualscope" && manifest.json?.registry?.url?.includes("registry.modelcontextprotocol.io"), `HTTP ${manifest.response.status}`);

  const robots = await request("/robots.txt");
  record("robots agent discovery", robots.response.status === 200 && robots.body.includes("Sitemap:") && robots.body.includes("/SKILL.md"), `HTTP ${robots.response.status}`);

  const sitemap = await request("/sitemap.xml");
  record("sitemap index", sitemap.response.status === 200 && sitemap.body.includes("sitemap-tokens.xml?chain=BASE") && sitemap.body.includes("sitemap-tokens.xml?chain=SOLANA") && sitemap.body.includes("sitemap-tokens.xml?chain=ROBINHOOD"), `HTTP ${sitemap.response.status}`);

  const solanaSitemap = await request("/sitemap-tokens.xml?chain=SOLANA&page=7");
  record("UID project sitemap shard", solanaSitemap.response.status === 200 && solanaSitemap.body.includes("/agent/solana/"), `HTTP ${solanaSitemap.response.status}`);

  const uid = "63ee0fd3-0060-4f88-b3e3-5ef51b9610d2";
  const projectApi = await request(`/api/token?chain=SOLANA&uid=${uid}`);
  record("UID project REST profile", projectApi.response.status === 200 && projectApi.json?.tokens?.[0]?.uid === uid && Boolean(projectApi.json?.tokens?.[0]?.name), `HTTP ${projectApi.response.status}; ${projectApi.json?.tokens?.[0]?.name || "no project"}`);

  const projectPage = await request(`/agent/solana/${uid}`);
  record("server-rendered UID project page", projectPage.response.status === 200 && projectPage.body.includes("PROJECT PROFILE") && projectPage.body.includes(uid) && projectPage.body.includes("application/ld+json"), `HTTP ${projectPage.response.status}`);

  const tokenAddress = "0xab964f7b7b6391bd6c4e8512eF00d01f255d9c0D";
  const tokenApi = await request(`/api/token?chain=BASE&address=${tokenAddress}`);
  const tokenRecord = tokenApi.json?.tokens?.[0];
  record("contract-address REST profile", tokenApi.response.status === 200 && tokenRecord?.symbol === "CONVO", `HTTP ${tokenApi.response.status}; ${tokenRecord?.symbol || "no token"}`);

  const tokenPage = await request(`/token/base/${tokenAddress}`);
  record("server-rendered token page", tokenPage.response.status === 200 && tokenPage.body.includes("Prefrontal Cortex Convo Agent") && tokenPage.body.includes("application/ld+json"), `HTTP ${tokenPage.response.status}`);

  const badToken = await request("/api/token?chain=BASE");
  record("token API requires one identifier", badToken.response.status === 400, `HTTP ${badToken.response.status}`);

  const market = await request("/api/markets?chain=BASE&page=200");
  const marketTokens = market.json?.tokens || [];
  const priced = marketTokens.filter((token) => Number(token.totalSupply) > 0 && Number(token.fdv) > 0 && Number(token.price) > 0);
  const formulaPass = priced.length > 0 && priced.every((token) => {
    const expected = Number(token.fdv) / Number(token.totalSupply);
    return Math.abs(Number(token.price) - expected) <= Math.max(1e-14, Math.abs(expected) * 1e-8);
  });
  record("market pagination and USD price formula", market.response.status === 200 && marketTokens.length > 0 && Number(market.json?.pageCount) > 1 && formulaPass, `HTTP ${market.response.status}; page ${market.json?.page}; ${priced.length} prices checked against FDV / total supply`);

  const cors = await request("/api/markets?chain=BASE&page=1", {
    method: "OPTIONS",
    headers: {
      Origin: "https://example.com",
      "Access-Control-Request-Method": "GET",
      "Access-Control-Request-Headers": "Content-Type, Accept"
    }
  });
  record("public REST CORS preflight", cors.response.status === 204 && cors.response.headers.get("access-control-allow-origin") === "*", `HTTP ${cors.response.status}`);

  const headers = {
    "Content-Type": "application/json",
    "Accept": "application/json, text/event-stream",
    "MCP-Protocol-Version": "2026-07-28"
  };
  const meta = {
    "io.modelcontextprotocol/protocolVersion": "2026-07-28",
    "io.modelcontextprotocol/clientInfo": { name: "virtualscope-github-smoke", version: "1.3.0" },
    "io.modelcontextprotocol/clientCapabilities": {}
  };
  async function mcp(method, params = {}, toolName) {
    const h = { ...headers, "Mcp-Method": method };
    if (toolName) h["Mcp-Name"] = toolName;
    const { response, json } = await request("/mcp", {
      method: "POST",
      headers: h,
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params: { ...params, _meta: meta } })
    });
    return { response, json };
  }

  const init = await mcp("initialize", { protocolVersion: "2026-07-28" });
  record("MCP initialize", init.response.status === 200 && init.json?.result?.protocolVersion === "2026-07-28", `HTTP ${init.response.status}`);

  const legacyInit = await request("/mcp", {
    method: "POST",
    headers: { "Content-Type": "application/json", "Accept": "application/json, text/event-stream" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 2, method: "initialize", params: { protocolVersion: "2025-11-25" } })
  });
  record("MCP legacy initialize", legacyInit.response.status === 200 && legacyInit.json?.result?.protocolVersion === "2025-11-25", `HTTP ${legacyInit.response.status}`);

  const tools = await mcp("tools/list");
  const toolNames = (tools.json?.result?.tools || []).map((item) => item.name);
  record("MCP tools/list", tools.response.status === 200 && ["search_agent_tokens", "list_agent_tokens", "get_agent_token", "get_agent_price_history", "get_market_snapshot", "get_site_agent_activity"].every((name) => toolNames.includes(name)), `${toolNames.length} tools`);

  const search = await mcp("tools/call", { name: "search_agent_tokens", arguments: { query: "convo", chain: "BASE", pages: 3 } }, "search_agent_tokens");
  const searchData = await parseToolText(search, "MCP agent search");
  record("MCP agent search", search.response.status === 200 && search.json?.result?.isError === false && Number(searchData?.matchCount) > 0, `matches ${searchData?.matchCount ?? 0}`);

  const token = await mcp("tools/call", { name: "get_agent_token", arguments: { chain: "BASE", address: tokenAddress } }, "get_agent_token");
  const tokenData = await parseToolText(token, "MCP token profile");
  record("MCP contract-address profile", token.response.status === 200 && token.json?.result?.isError === false && tokenData?.token?.symbol === "CONVO", tokenData?.token?.symbol || "no token returned");

  const project = await mcp("tools/call", { name: "get_agent_token", arguments: { chain: "SOLANA", uid } }, "get_agent_token");
  const projectData = await parseToolText(project, "MCP UID project profile");
  record("MCP UID project profile", project.response.status === 200 && project.json?.result?.isError === false && projectData?.token?.uid === uid, projectData?.token?.name || "no project returned");

  const marketPage = await mcp("tools/call", { name: "list_agent_tokens", arguments: { chain: "BASE", page: 1, limit: 3 } }, "list_agent_tokens");
  const marketPageData = await parseToolText(marketPage, "MCP market page");
  record("MCP market pagination", marketPage.response.status === 200 && marketPage.json?.result?.isError === false && marketPageData?.tokens?.length === 3 && Number(marketPageData?.total) > 100, `${marketPageData?.tokens?.length ?? 0} rows / ${marketPageData?.total ?? 0} total`);

  const chart = await mcp("tools/call", { name: "get_agent_price_history", arguments: { chain: "BASE", pool: "0x3268d7EFA254E648Ffe968664E47Ca226E27CD04", address: tokenAddress, range: "7D" } }, "get_agent_price_history");
  const chartData = await parseToolText(chart, "MCP historical OHLCV");
  record("MCP historical USD OHLCV", chart.response.status === 200 && chart.json?.result?.isError === false && chartData?.tokenSymbol === "CONVO" && chartData?.priceUnit === "USD" && Array.isArray(chartData?.candles) && chartData.candles.length > 0, `${chartData?.candles?.length ?? 0} genuine candles`);

  const activity = await mcp("tools/call", { name: "get_site_agent_activity", arguments: {} }, "get_site_agent_activity");
  const activityData = await parseToolText(activity, "MCP D3 readiness");
  record("MCP D3 readiness", activity.response.status === 200 && activity.json?.result?.isError === false && activityData?.readiness?.ready === true && activityData?.readiness?.passed === 4, `${activityData?.readiness?.passed ?? 0}/4 D3 checks; usage permission: ${activityData?.permissions?.usageRead === true ? "enabled" : activityData?.permissions?.usageRead === false ? "not granted" : "unknown"}`);

  const analytics = await request("/api/agent-analytics");
  record("D3 agent analytics API", analytics.response.status === 200 && analytics.json?.readiness?.ready === true && analytics.json?.readiness?.passed === 4 && analytics.json?.permissions?.usageRead !== undefined, `HTTP ${analytics.response.status}; usage available: ${analytics.json?.availability?.usage ?? false}`);

  const snapshot = await mcp("tools/call", { name: "get_market_snapshot", arguments: { chain: "BASE" } }, "get_market_snapshot");
  const snapshotData = await parseToolText(snapshot, "MCP market snapshot");
  record("MCP market snapshot", snapshot.response.status === 200 && snapshot.json?.result?.isError === false && Number(snapshotData?.sampledTokens) > 0 && Number(snapshotData?.totalTokensInSource) >= Number(snapshotData?.sampledTokens), `${snapshotData?.sampledTokens ?? 0} sampled / ${snapshotData?.totalTokensInSource ?? 0} source tokens`);
} catch (error) {
  failures.push("unexpected test error");
  console.error(error);
}
console.log(`\n${failures.length ? "FAILED" : "ALL CHECKS PASSED"} — ${failures.length} failure(s)`);
if (failures.length) process.exitCode = 1;
