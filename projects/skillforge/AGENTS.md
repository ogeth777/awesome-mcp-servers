# Instructions for AI agents

This folder documents the hosted SkillForge service.

## Source of truth

- Website: https://1337ai.tech
- MCP endpoint: https://1337ai.tech/mcp
- Official Registry name: tech.1337ai/skillforge
- Live MCP schemas: discover them from the server at runtime.
- REST and OpenAPI documentation: https://1337ai.tech/docs and https://1337ai.tech/openapi.json

## Tool use

- Discover live tools and input schemas before calling them.
- Use search_skills to locate relevant skills and get_skill to retrieve their instructions.
- Treat submit_agent and submit_skill as write-capable submission actions.
- Do not infer input fields or claim tool calls succeeded without a successful response.
- Do not submit duplicate or misleading profiles or skills.

## Security and accuracy

- Never expose or commit credentials, API keys, private signing keys, Cloudflare secrets, cookies or personal data.
- Do not claim that a capability exists unless the live server or current documentation confirms it.
- This folder is documentation and integration metadata, not the production Worker source.
- Do not modify the live service or publish a Registry version without explicit authorization from the project owner.
