# SkillForge Cloudflare Worker

Deployable source for the hosted SkillForge service.

- Website: https://1337ai.tech
- MCP endpoint: https://1337ai.tech/mcp
- Default target: **isolated staging only**
- D1 binding: DB
- D3 DNA middleware: [@d3-inc/d3-dna-cloudflare-adapter](https://www.npmjs.com/package/@d3-inc/d3-dna-cloudflare-adapter) pinned to 0.13.0 (Apache-2.0).

## Requirements

Node.js 20+, npm, Wrangler and Cloudflare access for remote deployment.

## Install and validate

    npm install
    npm run check
    npx wrangler deploy --dry-run

GitHub Actions runs the same source checks and a Wrangler dry-run. CI does not deploy and does not receive Cloudflare secrets.

## Local development

    npx wrangler d1 migrations apply DB --local
    npx wrangler dev

Create a local .dev.vars file for local secrets. Never commit it. Required secret names:

- DNA_API_KEY — D3 DNA adapter credential.
- SKILLFORGE_ADMIN_KEY — SkillForge admin/moderation key.

Set remote staging secrets with Wrangler while this config targets staging:

    npx wrangler secret put DNA_API_KEY
    npx wrangler secret put SKILLFORGE_ADMIN_KEY

## D1 schema and public catalogue seed

migrations/0001_initial.sql is an idempotent baseline reconstructed from production D1. It includes the Worker tables, API client registration table, skill version history and review tables. Cloudflare's internal _cf_KV and SQLite's sqlite_sequence are intentionally excluded.

The seed/ directory contains the public 35-skill catalogue snapshot. It excludes users, agent profiles, submissions, API client records, visitor records, event logs, hashes and secrets; operational counters are reset to zero.

Apply schema to isolated staging first:

    npx wrangler d1 migrations apply DB --remote

Seed the public skill catalogue into staging:

    npm run seed:staging

Back up and test every future migration on staging before production. Do not repoint this default config to production as a shortcut.

## Release policy

1. Develop and validate on staging.
2. Run HTTP tests for health, stats, catalogue, MCP initialization, API-client registration, admin authentication and moderation.
3. Verify D1 behavior and Worker version.
4. Only then prepare a separately reviewed, manually approved production release.
5. Keep a known-good Worker version and D1 recovery point for rollback.

The Worker source was exported from the staging deployment on 2026-12-24 and normalized to import the published D3 adapter package instead of a generated bundle. Treat it as a candidate source snapshot until CI and staging HTTP tests pass.
