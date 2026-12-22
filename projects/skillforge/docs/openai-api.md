# Use SkillForge from the OpenAI API

The OpenAI Responses API supports remote MCP tools. This is separate from adding a custom MCP app to the ChatGPT web workspace.

## JavaScript

Install the official OpenAI SDK and set `OPENAI_API_KEY` and `OPENAI_MODEL` in your local environment:

```bash
npm install openai
```

Then run:

```javascript
import OpenAI from "openai";

const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

const response = await client.responses.create({
  model: process.env.OPENAI_MODEL,
  tools: [
    {
      type: "mcp",
      server_label: "skillforge",
      server_description: "Search and retrieve reusable AI-agent skills.",
      server_url: "https://1337ai.tech/mcp",
      require_approval: "always"
    }
  ],
  input: "Find a reusable skill for reviewing API security."
});

console.log(response.output_text);
```

Use a model that supports remote MCP tools in your account. Keep `require_approval: "always"` while evaluating the integration. Only relax approvals after reviewing the live tools and your own application's security requirements.

Official docs: https://developers.openai.com/api/docs/guides/tools-connectors-mcp
