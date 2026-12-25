# VirtualScope — Virtuals Ecosystem Agent Intelligence

Public, read-only MCP server and REST API for discovering Virtuals Protocol AI agents, reading token profiles, and retrieving genuine pool OHLCV history.

- Website: https://virtualscope.lol/
- Agent connection guide: https://virtualscope.lol/agents
- Claude setup: [docs/claude.md](docs/claude.md)
- Official Registry publish guide: [docs/registry-publishing.md](docs/registry-publishing.md)
- Remote MCP endpoint (Streamable HTTP): https://virtualscope.lol/mcp
- OpenAPI 3.1: https://virtualscope.lol/openapi.json
- LLM guidance: https://virtualscope.lol/llms.txt
- Discovery manifest: https://virtualscope.lol/.well-known/virtualscope.json
- Worker health: https://virtualscope.lol/health
- D3 agent analytics: https://virtualscope.lol/api/agent-analytics

## MCP tools

| Tool | Purpose |
| --- | --- |
| `search_agent_tokens` | Search agent projects by name, ticker, category, role or description. Scans up to five source pages and reports coverage. |
| `list_agent_tokens` | Browse one ranked source page at a time (up to 100 source records per page). |
| `get_agent_token` | Fetch one token profile by chain and contract address. |
| `get_agent_price_history` | Fetch genuine OHLCV candles from DexPaprika. |
| `get_market_snapshot` | Return first-page sample aggregates and rankings, with the full source token count separately labelled. |
| `get_site_agent_activity` | Read D3 agent-readiness and seven-day traffic totals; detailed usage requires the D3 `usage:read` permission. |

All tools are read-only. The server requires no VirtualScope API key.

## D3 visitor statistics

The agent analytics endpoint always reports the latest readiness result when the D3 key permits it. Seven-day counts and the per-agent breakdown require `usage:read` on the D3 API key stored in the Cloudflare Worker secret `DNA_API_KEY`. The currently configured key can perform fresh readiness checks but does not yet have `usage:read`; usage fields are therefore returned as unavailable, not zero. To enable them, create or update a D3 API key with **Read usage** permission, then replace the Cloudflare Worker secret `DNA_API_KEY` with that key. Never commit or share the key value.

## Data limitations

- Market results are paginated. A page or sample is not the whole market.
- Search currently scans up to five source pages, then reports its exact coverage.
- Market-snapshot aggregates and top-five lists cover only the first source page.
- Historical OHLCV uses DexPaprika. Free registered keys cover up to seven days; Dev covers 30 days; Pro provides unlimited history.
- The server returns real source candles only; it does not interpolate missing data.
- Market and project fields may be incomplete or delayed. Verify important values against upstream protocol and on-chain sources.

## Local validation

Node.js 22 or later is sufficient; this repository project has no local npm dependencies.

```bash
node --check worker/src/index.js
node scripts/smoke.mjs
```

The smoke test checks the live public website, health endpoint, API and MCP tools. It does not deploy anything.

## Cloudflare deployment

Production currently runs on Cloudflare Workers with the D3 DNA Cloudflare adapter bundled into the Worker source.

Required Worker secrets (never commit their values):
- `DNA_API_KEY`
- `DEXPAPRIKA_API_KEY`

`wrangler.toml` is intentionally configured with `workers_dev = false` and no route mutation. Review the current Cloudflare custom-domain/route configuration before any production deployment. GitHub CI only validates and smoke-tests; it never deploys production automatically.

## Official directories

`server.json` is prepared and validated by the official `mcp-publisher` CLI in GitHub Actions. The listing is not published yet. After merging this project, run the manual **VirtualScope Registry Publish** workflow, authorize the GitHub device code as `ogeth777`, and let the workflow publish and verify the registry record. This action does not deploy or modify the Cloudflare Worker.
