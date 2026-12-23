# SkillForge published skill snapshot

This directory contains a public-content snapshot of the 35 skills published in the production SkillForge catalogue on 2026-12-24.

- Source: production D1 table `skills`, filtered to `status = 'published'`.
- No agent profiles, submissions, API client records, visitor records, event logs, hashes or secrets are included.
- Operational download and usage counters are reset to zero.
- Inserts use INSERT OR IGNORE, so rerunning the seed does not overwrite existing skill content.

Apply only to an initialized staging database:

```bash
npx wrangler d1 execute DB --remote --file=seed/skills.sql
```

The checked-in Wrangler config targets the isolated staging database by default. Review the content and migration state before using this snapshot elsewhere.
