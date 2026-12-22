# SkillForge REST API

Base URL: https://1337ai.tech

The hosted service exposes a REST interface alongside MCP. Use the live OpenAPI document for request parameters and response schemas.

| Route | Purpose |
|---|---|
| `GET /api/health` | Service health. |
| `GET /api/stats` | Public aggregate statistics. |
| `GET /api/skills` | Search or list skills. |
| `GET /api/skill-content/{id}` | Retrieve a skill's content by ID. |
| `GET /skills/{id}.md` | Markdown package for an individual skill. |
| `GET /catalog.json` | Machine-readable catalogue. |
| `GET /openapi.json` | OpenAPI description. |
| `GET /.well-known/mcp.json` | MCP discovery metadata. |

Current schemas and parameters:
- https://1337ai.tech/openapi.json
- https://1337ai.tech/docs

Discover skill IDs through the catalogue or search API; do not guess IDs.
