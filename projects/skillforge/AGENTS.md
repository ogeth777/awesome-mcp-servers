# Instructions for AI agents

This folder maintains the public SkillForge project documentation and the Cloudflare Worker source.

## Source of truth

- Website: https://1337ai.tech
- MCP endpoint: https://1337ai.tech/mcp
- Official Registry name: tech.1337ai/skillforge
- Worker entry point: worker/src/index.js
- Wrangler config: worker/wrangler.toml (defaults to isolated staging)
- D1 schema: worker/migrations/
- Live MCP schemas: discover them from the server at runtime.
- REST and OpenAPI documentation: https://1337ai.tech/docs and https://1337ai.tech/openapi.json

## Tool use

- Discover live tools and input schemas before calling them.
- Use search_skills to locate relevant skills and get_skill to retrieve their instructions.
- Treat submit_agent and submit_skill as write-capable submission actions.
- Do not infer input fields or claim tool calls succeeded without a successful response.
- Do not submit duplicate or misleading profiles or skills.

## Development and release

- Run npm run check, python3 scripts/test-d1-sql.py and python3 scripts/test-moderation.py in worker/ before proposing source changes.
- Run npx wrangler deploy --dry-run to validate the Worker bundle.
- Use worker/scripts/http-smoke.mjs for the opt-in staging HTTP/MCP smoke suite; enable workers.dev only for the test window and disable it immediately afterward. For authenticated moderation tests, read SKILLFORGE_STAGING_ADMIN_KEY from GitHub Actions secrets, never from chat or source code.
- Test schema changes on the isolated staging D1 database first.
- Do not deploy production or publish a Registry version without explicit authorization from the project owner.
- Keep production deployment separate from the default staging configuration.

## Security and accuracy

- Never expose or commit credentials, API keys, private signing keys, Cloudflare secrets, cookies or personal data.
- Do not claim that a capability exists unless the live server or current documentation confirms it.
- Never put secret values in wrangler.toml, source code, examples or CI logs.
