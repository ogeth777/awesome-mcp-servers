# Connect SkillForge to ChatGPT

SkillForge's public remote MCP endpoint is:

```text
https://1337ai.tech/mcp
```

## ChatGPT custom MCP apps

OpenAI's current help documentation describes custom MCP server connections for ChatGPT Business and Enterprise/Edu workspaces. Workspace roles, admin policy and feature availability apply. Do not assume that custom MCP connections are available on every personal ChatGPT plan.

For an eligible workspace:

1. Open ChatGPT on the web.
2. Open **Plugins** and choose **Add custom MCP server** (labels may change).
3. Name the connection `SkillForge`.
4. Enter `https://1337ai.tech/mcp` as the HTTPS endpoint.
5. Configure authentication according to the connection UI and the live server requirements.
6. Review the risk notice, create the connection and inspect the discovered tools.
7. Test a read-only request such as searching for an API-security skill.

Official OpenAI guide:
https://help.openai.com/en/articles/12584461-connecting-custom-mcp-servers-in-chatgpt

## OpenAI Responses API

Developers can attach a public remote MCP server to a Responses API request with a tool of type `mcp`. See [openai-api.md](openai-api.md) for a runnable example.

Official documentation:
https://developers.openai.com/api/docs/guides/tools-connectors-mcp

## Safety

Keep tool approval enabled while testing. Review the live tool list before granting access to submission or other write-capable tools. Never paste OpenAI API keys or private credentials into a chat or public repository.
