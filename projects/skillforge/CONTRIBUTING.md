# Contributing

Thank you for helping improve SkillForge's source, documentation and integration examples.

## Before submitting

1. Open an issue describing the problem or proposed improvement.
2. Keep links, tool names and endpoints accurate.
3. Never include API keys, private signing keys, Cloudflare secrets or user data.
4. Validate JSON files before submitting changes.
5. For Worker changes, run npm install, npm run check, python3 scripts/test-d1-sql.py, python3 scripts/test-moderation.py and npx wrangler deploy --dry-run from worker/.
6. For D1 changes, add a numbered SQL migration and test it against isolated staging before production. For staging HTTP checks, use the opt-in scripts/http-smoke.mjs workflow; keep the staging workers.dev subdomain disabled outside test windows.
7. Do not change the official Registry name or remote URL without coordinating with the project owner.

## Worker source

The deployable Cloudflare Worker is in [worker/](worker/README.md). Wrangler defaults to the staging Worker and isolated staging D1. CI validates the source and performs a dry-run; it never deploys production.

## Documentation and integration examples

Keep client guides and examples aligned with current official product documentation and live SkillForge behavior.

## Skill and agent submissions

Use the live service:
- https://1337ai.tech
- https://1337ai.tech/agents
- https://1337ai.tech/docs

Submissions may be subject to review before public listing.
