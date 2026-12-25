const BASE = (process.env.VIRTUALSCOPE_URL || "https://virtualscope.lol").replace(/\/$/, "");
const failures = [];
const record = (name, pass, detail = "") => {
  console.log(`${pass ? "PASS" : "FAIL"} ${name}${detail ? " — " + detail : ""}`);
  if (!pass) failures.push(name);
};
async function request(path, init) {
  const response = await fetch(BASE + path, { signal: AbortSignal.timeout(20000), ...init });
  const body = await response.text();
  let json;
  try { json = JSON.parse(body); } catch { json = null; }
  return { response, body, json };
}
try {
  const home = await request("/");
  record("homepage", home.response.status === 200 && home.body.includes("VirtualScope"), `HTTP ${home.response.status}`);

  const health = await request("/health");
  record("health", health.response.status === 200 && health.json?.status === "ok", `HTTP ${health.response.status}`);

  const llms = await request("/llms.txt");
  record("llms.txt", llms.response.status === 200 && llms.body.includes("search_agent_tokens"), `HTTP ${llms.response.status}`);

  const openapi = await request("/openapi.json");
  record("OpenAPI 3.1", openapi.response.status === 200 && openapi.json?.openapi === "3.1.0", `HTTP ${openapi.response.status}`);

  const manifest = await request("/.well-known/virtualscope.json");
  record("agent manifest", manifest.response.status === 200 && manifest.json?.mcp?.url === BASE + "/mcp", `HTTP ${manifest.response.status}`);

  const headers = {
    "Content-Type": "application/json",
    "Accept": "application/json, text/event-stream",
    "MCP-Protocol-Version": "2026-07-28"
  };
  const meta = {
    "io.modelcontextprotocol/protocolVersion": "2026-07-28",
    "io.modelcontextprotocol/clientInfo": { name: "virtualscope-github-smoke", version: "1.0.0" },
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
  const toolNames = (tools.json?.result?.tools || []).map(x => x.name);
  record("MCP tools/list", tools.response.status === 200 && ["search_agent_tokens","list_agent_tokens","get_agent_token","get_agent_price_history","get_market_snapshot","get_site_agent_activity"].every(x => toolNames.includes(x)), `${toolNames.length} tools`);

  const search = await mcp("tools/call", { name: "search_agent_tokens", arguments: { query: "convo", chain: "BASE", pages: 3 } }, "search_agent_tokens");
  let searchData;
  try { searchData = JSON.parse(search.json?.result?.content?.[0]?.text || "{}"); } catch {}
  record("MCP agent search", search.response.status === 200 && search.json?.result?.isError === false && (searchData?.matchCount || 0) > 0, `matches ${searchData?.matchCount ?? 0}`);

  const token = await mcp("tools/call", { name: "get_agent_token", arguments: { chain: "BASE", address: "0xab964f7b7b6391bd6c4e8512eF00d01f255d9c0D" } }, "get_agent_token");
  let tokenData;
  try { tokenData = JSON.parse(token.json?.result?.content?.[0]?.text || "{}"); } catch {}
  record("MCP token profile", token.response.status === 200 && token.json?.result?.isError === false && tokenData?.token?.symbol === "CONVO", tokenData?.token?.symbol || "no token returned");

  const chart = await mcp("tools/call", { name: "get_agent_price_history", arguments: { chain: "BASE", pool: "0x3268d7EFA254E648Ffe968664E47Ca226E27CD04", range: "7D" } }, "get_agent_price_history");
  let chartData;
  try { chartData = JSON.parse(chart.json?.result?.content?.[0]?.text || "{}"); } catch {}
  record("MCP historical OHLCV", chart.response.status === 200 && chart.json?.result?.isError === false && Array.isArray(chartData?.candles) && chartData.candles.length > 0, `${chartData?.candles?.length ?? 0} genuine candles`);

  const activity = await mcp("tools/call", { name: "get_site_agent_activity", arguments: {} }, "get_site_agent_activity");
  let activityData;
  try { activityData = JSON.parse(activity.json?.result?.content?.[0]?.text || "{}"); } catch {}
  record("MCP D3 readiness", activity.response.status === 200 && activity.json?.result?.isError === false && activityData?.readiness?.ready === true && activityData?.readiness?.passed === 4, `${activityData?.readiness?.passed ?? 0}/4 D3 checks; usage permission: ${activityData?.permissions?.usageRead === true ? "enabled" : activityData?.permissions?.usageRead === false ? "not granted" : "unknown"}`);

  const analytics = await request("/api/agent-analytics");
  record("D3 agent analytics API", analytics.response.status === 200 && analytics.json?.readiness?.ready === true && analytics.json?.readiness?.passed === 4 && analytics.json?.permissions?.usageRead !== undefined, `HTTP ${analytics.response.status}; usage available: ${analytics.json?.availability?.usage ?? false}`);

  const snapshot = await mcp("tools/call", { name: "get_market_snapshot", arguments: { chain: "BASE" } }, "get_market_snapshot");
  let snapshotData;
  try { snapshotData = JSON.parse(snapshot.json?.result?.content?.[0]?.text || "{}"); } catch {}
  record("MCP market snapshot", snapshot.response.status === 200 && snapshot.json?.result?.isError === false && Number(snapshotData?.sampledTokens) > 0 && Number(snapshotData?.totalTokensInSource) >= Number(snapshotData?.sampledTokens), `${snapshotData?.sampledTokens ?? 0} sampled / ${snapshotData?.totalTokensInSource ?? 0} source tokens`);
} catch (error) {
  failures.push("unexpected test error");
  console.error(error);
}
console.log(`\n${failures.length ? "FAILED" : "ALL CHECKS PASSED"} — ${failures.length} failure(s)`);
if (failures.length) process.exitCode = 1;
