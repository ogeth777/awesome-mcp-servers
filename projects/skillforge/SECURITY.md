# Security policy

SkillForge's public documentation and Cloudflare Worker source are maintained in this directory. The production service is hosted at https://1337ai.tech.

## Report a vulnerability

Do not publish exploit details, credentials, personal data or unpatched vulnerabilities in public issues. Contact the project owner through a contact channel published on https://1337ai.tech and include the affected endpoint, impact and safe reproduction details.

## Never commit

- Cloudflare API tokens or account credentials;
- application secrets or API keys;
- MCP Registry signing/private keys;
- .env, .dev.vars, local state or Wrangler cache files;
- session cookies, customer data or production database exports.

The Registry private key proves control of the 1337ai.tech namespace. Keep it in a secure secret manager and never commit it to GitHub.

## Worker security expectations

- Keep DNA_API_KEY and SKILLFORGE_ADMIN_KEY in Cloudflare Worker secrets. If authenticated staging E2E tests are enabled, mirror only the staging admin key into the GitHub Actions secret SKILLFORGE_STAGING_ADMIN_KEY; never use the production admin key.
- Use the staging Wrangler configuration for development and validation.
- Require authentication for moderation endpoints and rate-limit failed attempts.
- Bound request body sizes and validate all untrusted input.
- Keep public analytics aggregated; do not expose raw visitor identifiers or API token hashes.
- Back up D1 before production schema changes and test every migration on staging first.
- Keep production deployment separate from CI dry-runs.
