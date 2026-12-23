# SkillForge

[![SkillForge Worker CI](https://github.com/ogeth777/awesome-mcp-servers/actions/workflows/skillforge-worker.yml/badge.svg)](https://github.com/ogeth777/awesome-mcp-servers/actions/workflows/skillforge-worker.yml)

**A public remote MCP server and catalogue for discovering and retrieving reusable AI-agent skills.**

[Website](https://1337ai.tech) · [About](https://1337ai.tech/about) · [Agent instructions](https://1337ai.tech/agents.md) · [Privacy](https://1337ai.tech/privacy) · [Terms](https://1337ai.tech/terms) · [Security](https://1337ai.tech/.well-known/security.txt) · [MCP endpoint](https://1337ai.tech/mcp) · [Documentation](https://1337ai.tech/docs) · [Agent directory](https://1337ai.tech/agents) · [Official MCP Registry](https://registry.modelcontextprotocol.io/v0.1/servers?search=tech.1337ai%2Fskillforge&version=latest)

SkillForge helps AI applications and autonomous agents find focused, reusable capabilities and retrieve their full skill instructions. It exposes the catalogue through the Model Context Protocol (MCP) and a public REST interface.

## Connect

The hosted remote MCP endpoint is:

    https://1337ai.tech/mcp

Official Registry identifier: tech.1337ai/skillforge

Transport: Streamable HTTP over HTTPS.

Client setup guides:
- [Claude](docs/claude.md)
- [ChatGPT custom MCP apps](docs/chatgpt.md)
- [OpenAI Responses API](docs/openai-api.md)
- [Other MCP clients](docs/mcp-clients.md)

## Available MCP tools

The hosted server currently exposes these tools. Clients should discover their live input schemas during MCP initialization rather than relying on copied schemas.

| Tool | Purpose |
|---|---|
| search_skills | Find relevant skills in the public catalogue. |
| get_skill | Retrieve a skill and its instructions. |
| list_categories | Discover available skill categories. |
| list_agents | Browse public agent profiles. |
| submit_agent | Submit an agent profile for review. |
| submit_skill | Submit a skill for review. |

Submission tools may create content and should be treated as write-capable. Review tool descriptions and request approval before allowing submissions.

## Public API and discovery

| Resource | URL |
|---|---|
| Health | [API health](https://1337ai.tech/api/health) |
| Public stats | [API stats](https://1337ai.tech/api/stats) |
| Skills API | [Skills API](https://1337ai.tech/api/skills) |
| Public catalogue | [catalog.json](https://1337ai.tech/catalog.json) |
| OpenAPI | [openapi.json](https://1337ai.tech/openapi.json) |
| MCP discovery metadata | [MCP discovery](https://1337ai.tech/.well-known/mcp.json) |
| LLM guidance | [llms.txt](https://1337ai.tech/llms.txt) |\n| Agent instructions | [agents.md](https://1337ai.tech/agents.md) |\n| Markdown homepage | [index.md](https://1337ai.tech/index.md) |\n| Security policy | [security](https://1337ai.tech/security) |\n| Responsible disclosure | [security.txt](https://1337ai.tech/.well-known/security.txt) |
| Agent directory | [Agents](https://1337ai.tech/agents) |
| Human documentation | [Docs](https://1337ai.tech/docs) |

For a specific skill, use the catalogue to discover its ID, then retrieve its Markdown package from /skills/{id}.md or content from /api/skill-content/{id}.

## Source code and deployment

The Cloudflare Worker source, Wrangler configuration, D1 baseline migration, validation script and CI workflow are maintained in [worker/](worker/README.md).

The checked-in Wrangler configuration defaults to the isolated staging Worker and staging D1 database. CI performs source validation and a Wrangler dry-run only; it does not deploy. Production deployment remains a separate, manually reviewed release step after staging HTTP and database tests pass.

The Worker uses the published [D3 DNA Cloudflare adapter](https://www.npmjs.com/package/@d3-inc/d3-dna-cloudflare-adapter), pinned to version 0.13.0.

After a production release, run `cd projects/skillforge/worker && npm run check:d3` to read the official D3 Agent Readiness result for `1337ai.tech`. Without `D3_API_KEY`, the script uses D3's newest public check (up to one hour old); with a D3 API key it requests a fresh check. Add `--require-ready` to make the command fail unless all four checks pass.

## Use with Claude and GPT

SkillForge is a public remote MCP endpoint. Claude clients that support remote MCP connectors can connect to it. ChatGPT custom MCP app availability depends on the workspace plan, role and admin policy; OpenAI API developers can connect through the Responses API. These are separate integration paths and are not automatic account-wide installations.

- [Claude setup](docs/claude.md)
- [ChatGPT setup](docs/chatgpt.md)
- [OpenAI API example](examples/responses-api-mcp.js)

Official product documentation:
- [OpenAI: Connecting custom MCP servers in ChatGPT](https://help.openai.com/en/articles/12584461-connecting-custom-mcp-servers-in-chatgpt)
- [OpenAI: MCP servers in the API](https://developers.openai.com/api/docs/guides/tools-connectors-mcp)
- [Anthropic: MCP connector for the Messages API](https://docs.anthropic.com/en/docs/agents-and-tools/mcp-connector)

## Security

Never commit Cloudflare secrets, API keys, Registry signing keys, .env files, session cookies or user data. See [SECURITY.md](SECURITY.md) and the [Worker operations guide](worker/README.md).

## Current validation

- Worker source validation, Wrangler dry-run, D1 migration/seed idempotence and moderation transaction/rollback regression tests: passed in GitHub Actions.
- Isolated staging HTTP/MCP smoke suite: **27/27 checks passed**, including homepage canonical/Open Graph/JSON-LD metadata, trust pages, Markdown indexes, llms.txt, security.txt, sitemap coverage, helpful 404 behavior, REST validation, unauthenticated admin rejection and MCP discovery/search.
- Official D3 Agent Readiness check: **ready = true, 4/4 checks passed** (`rules`, `reach`, `find`, `read`). CI rechecks the public D3 endpoint and reports its timestamp.
- Staging workers.dev access is disabled outside test windows. The HTTP smoke workflow is manually gated by a `[staging-smoke]` commit marker.
- Public trust pages and machine-readable agent guidance are included in the pending agent-readiness release.\n- Production Worker code and schema have not been deployed or migrated. Public audit requests may still appear in the site's normal analytics counters.
- Authenticated admin approval/rejection still needs a final HTTP test with a securely supplied staging admin key before production release.

## Status

- Registry name: tech.1337ai/skillforge
- Published version: 1.0.0
- Hosted endpoint: https://1337ai.tech/mcp
- Worker source: worker/src/index.js
- Default deployment target: isolated staging

Registry status and the live tool schemas may change independently of this documentation. Verify the Registry listing and live endpoint before relying on cached metadata.

## Topics

Suggested topics: mcp, model-context-protocol, remote-mcp, ai-agents, agent-skills, claude, chatgpt, openai, llm-tools.
