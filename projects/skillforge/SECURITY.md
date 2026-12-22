# Security policy

This folder contains public documentation and integration metadata. The production service is hosted separately at https://1337ai.tech.

## Report a vulnerability

Do not publish exploit details, credentials, personal data or unpatched vulnerabilities in public issues. Contact the project owner through a contact channel published on https://1337ai.tech and include the affected endpoint, impact and safe reproduction details.

## Never commit

- Cloudflare API tokens or account credentials;
- application secrets or API keys;
- MCP Registry signing/private keys;
- `.env` files, access tokens, session cookies or user data.

The Registry private key proves control of the `1337ai.tech` namespace. Keep it in a secure secret manager and never commit it to GitHub.
