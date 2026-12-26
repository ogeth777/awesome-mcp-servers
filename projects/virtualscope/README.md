# VirtualScope — Virtuals Ecosystem Agent Intelligence

[![Listed on mcpHQ](https://img.shields.io/badge/Listed%20on-mcpHQ-8A2BE2)](https://github.com/mcpHQ/awesome-mcp-servers)

Public, read-only MCP server and REST API for discovering, researching and comparing Virtuals Protocol projects and AI-agent tokens.

- Website: https://virtualscope.lol/
- Human/agent connection guide: https://virtualscope.lol/agents
- Agent skill: https://virtualscope.lol/SKILL.md
- LLM guidance: https://virtualscope.lol/llms.txt
- Remote MCP endpoint (Streamable HTTP): https://virtualscope.lol/mcp
- OpenAPI 3.1: https://virtualscope.lol/openapi.json
- Discovery manifest: https://virtualscope.lol/.well-known/virtualscope.json
- Project/token sitemap index: https://virtualscope.lol/sitemap.xml
- Worker health: https://virtualscope.lol/health
- D3 readiness and optional agent analytics: https://virtualscope.lol/api/agent-analytics
- Official Registry identifier: `io.github.ogeth777/virtualscope`
- Official MCP Registry: https://registry.modelcontextprotocol.io/v0.1/servers?search=io.github.ogeth777%2Fvirtualscope&version=latest

## Connect

The public remote MCP endpoint is:

```text
https://virtualscope.lol/mcp
```

Transport: Streamable HTTP over HTTPS. Public tools are read-only and do not require a VirtualScope API key.

## MCP tools

| Tool | Purpose |
| --- | --- |
| `search_agent_tokens` | Search projects by name, ticker, category, role or description. Scans up to five ranked source pages and reports exact coverage. |
| `list_agent_tokens` | Browse a ranked source page, up to 100 records per page. |
| `get_agent_token` | Fetch one project by its stable Virtuals UID, or a launched token by contract address. Exactly one identifier is required. |
| `get_agent_price_history` | Fetch genuine USD-denominated OHLCV candles from DexPaprika. Requires both the pool and target token contract addresses. |
| `get_market_snapshot` | Return first-page sample aggregates and rankings, with the full source token count separately labelled. |
| `get_site_agent_activity` | Read D3 Agent Readiness and, when separately permitted, seven-day traffic totals. |

All tools are read-only. No wallet connection, signing, trading or transaction broadcast is required.

## REST API

List a market page:

```http
GET https://virtualscope.lol/api/markets?chain=BASE&page=1
```

Read a launched token by contract address:

```http
GET https://virtualscope.lol/api/token?chain=BASE&address={tokenAddress}
```

Read a project that has not launched a token contract yet:

```http
GET https://virtualscope.lol/api/token?chain=SOLANA&uid={projectUid}
```

Retrieve genuine seven-day USD price candles:

```http
GET https://virtualscope.lol/api/chart?chain=BASE&pool={poolAddress}&address={tokenAddress}&range=7D
```

Supported networks: `BASE`, `SOLANA`, `ROBINHOOD`.

## Identity and pagination

Every Virtuals project has a stable UID. Use UID-based profiles when the source record has no launched token contract address. Use the contract-address route for launched tokens. Price-history requests always require both the pool address and the target token contract address.

Market results are paginated. Each source page contains up to 100 projects. Do not treat the first page as the whole market. Human-facing search filters the currently loaded page; MCP search scans up to five 100-record pages and reports the number scanned.

## Data interpretation

- Token USD price is derived from the Virtuals feed: FDV in VIRTUAL divided by total supply, multiplied by the current VIRTUAL/USD reference price. If total supply is unavailable, the service falls back to market cap divided by circulating supply.
- Market cap and FDV are USD estimates derived from Virtuals-reported VIRTUAL values and the VIRTUAL/USD reference price.
- 24-hour token volume is reported in USD by the Virtuals Protocol feed.
- The Virtuals `netVolume24h` field has no documented unit. VirtualScope returns it as a raw value and does not label it USD.
- DexPaprika price candles are genuine provider OHLCV data. Pool-volume units are not assumed to be USD. The service inspects pool metadata to identify the requested token as the base or quote asset before returning prices.
- Free registered DexPaprika keys provide up to seven days of history; 30 days requires Dev; Pro provides extended history. Missing candles are never invented or interpolated.
- A market page or snapshot is a sample, not the entire market. Source fields may be incomplete or delayed.

## D3 visitor statistics

The Agent Readiness result can pass while visit counts remain unavailable. Seven-day counts and the per-agent breakdown require `usage:read` on a separate D3 reporting key.

Keep `DNA_API_KEY` dedicated to the existing site middleware; do not replace it. Create a second D3 key with **Usage → Read** and store it as the optional Cloudflare Worker secret `D3_REPORTING_API_KEY`. Until that is configured, readiness still works, while traffic totals are explicitly unavailable. Never commit or share either key value.

## Local validation

Node.js 22 or later is sufficient; this repository project has no local npm dependencies.

```bash
node --check worker/src/index.js
node scripts/smoke.mjs
```

The smoke test checks the live public website, discovery documents, UID and contract-address profiles, data calculations, CORS, sitemap shards and the public MCP tools. It does not deploy anything.

## Cloudflare deployment

Production runs on Cloudflare Workers with the D3 DNA Cloudflare adapter bundled into the Worker source.

Required Worker secrets (never commit their values):
- `DNA_API_KEY` — existing D3 middleware key; keep this unchanged.
- `DEXPAPRIKA_API_KEY` — DexPaprika history key.
- `D3_REPORTING_API_KEY` — optional separate D3 key with `usage:read` for traffic reporting.

`wrangler.toml` is intentionally configured with `workers_dev = false` and no route mutation. Review the current custom-domain/route configuration before any production deployment. GitHub CI only validates and smoke-tests; it never deploys production automatically.

## Official MCP Registry

The remote-only manifest is maintained in `server.json`. Its identifier is `io.github.ogeth777/virtualscope`, and its transport points to the live Streamable HTTP endpoint above.

Validate it with:

```bash
mcp-publisher validate
```

The **VirtualScope Registry Publish** GitHub Actions workflow uses GitHub Actions OIDC; it does not require a Personal Access Token, interactive device code, Cloudflare credentials or a production deployment. It runs automatically when the manifest is merged into `main`, and can also be run manually or by pushing a version tag. The workflow publishes the manifest and verifies the Registry response.

The Registry listing is separate from the website and Worker deployment. A successful Registry publish does not change production infrastructure.
