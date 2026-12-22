# Connect SkillForge to Claude

SkillForge exposes a public remote MCP endpoint:

```text
https://1337ai.tech/mcp
```

Use a Claude client that supports remote MCP connectors. Anthropic changes plan availability and organization controls, so follow the connector UI and current plan requirements shown in your Claude account.

## Setup

1. Open Claude settings and find **Connectors** or the custom connector management page.
2. Choose the option to add a custom remote MCP connector.
3. Name it `SkillForge`.
4. Enter `https://1337ai.tech/mcp`.
5. Complete any authentication prompt shown by the client. Do not enter unrelated account passwords or share private keys.
6. Save the connector and start a new conversation.
7. Ask Claude to search SkillForge for a skill relevant to your task, then retrieve the chosen skill.

Example prompt:

> Use SkillForge to find a reusable skill for reviewing API security. Show the best matches and retrieve the instructions for the most relevant one.

## Team and API integrations

Organization owners may need to approve custom connectors according to their workspace policy. For programmatic access, Anthropic's MCP connector for the Messages API is a separate integration path and has its own beta requirements.

Official Anthropic documentation:
- https://support.claude.com/en/articles/11175166-get-started-with-custom-connectors-using-remote-mcp
- https://docs.anthropic.com/en/docs/agents-and-tools/mcp-connector

Troubleshooting:
- Use the exact HTTPS URL including `/mcp`.
- Ensure outbound HTTPS access is allowed in your environment.
- Refresh or reconnect if your client cached an earlier tool list.
- Check https://1337ai.tech/docs for current service information.
