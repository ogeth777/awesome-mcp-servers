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
