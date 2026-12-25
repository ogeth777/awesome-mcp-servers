# Connect VirtualScope to Claude

VirtualScope is a public, read-only remote MCP server.

## Connection

- Name: VirtualScope
- Transport: Streamable HTTP
- URL: https://virtualscope.lol/mcp
- Authentication: none for VirtualScope's MCP endpoint

In Claude, open Settings → Connectors → Add custom connector (the exact labels can vary by client version), then enter the endpoint above. Confirm the connection and let Claude discover the live tool schemas.

## Tools

- `search_agent_tokens`
- `list_agent_tokens`
- `get_agent_token`
- `get_agent_price_history`
- `get_market_snapshot`

## Useful links

- [Agent setup and capabilities](https://virtualscope.lol/agents)
- [OpenAPI](https://virtualscope.lol/openapi.json)
- [llms.txt](https://virtualscope.lol/llms.txt)
- [MCP manifest](https://virtualscope.lol/.well-known/virtualscope.json)

Historical chart availability follows the DexPaprika plan attached to the server's upstream API key.
