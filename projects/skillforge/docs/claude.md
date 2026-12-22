# Connect SkillForge to Claude

SkillForge exposes a public remote MCP endpoint:

```text
https://1337ai.tech/mcp
```

Anthropic's current help documentation says custom remote MCP connectors are available on Claude, Cowork and Claude Desktop for Free, Pro, Max, Ultra, Team and Enterprise plans. Free accounts are limited to one custom connector. Organization policy may still control access.

## Add the connector

1. Open Claude and go to **Settings → Connectors**.
2. Choose **Add custom connector**.
3. Enter `SkillForge` as the connector name.
4. Paste `https://1337ai.tech/mcp` as the remote MCP URL.
5. Complete any authentication prompt shown by Claude. Never provide your Claude password, unrelated account credentials or private signing keys.
6. Save the connector and open a new conversation.
7. Ask Claude to search SkillForge for a skill relevant to your task, then retrieve the selected skill's instructions.

Example prompt:

> Use SkillForge to find a reusable skill for reviewing API security. Show the best matches and retrieve the instructions for the most relevant one.

## Cloud connectivity

Claude connects to remote MCP servers from Anthropic's cloud infrastructure, not from the user's local device. The server must therefore be publicly reachable from Anthropic's infrastructure over standard HTTPS port 443. SkillForge's public endpoint is:

```text
https://1337ai.tech/mcp
```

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
