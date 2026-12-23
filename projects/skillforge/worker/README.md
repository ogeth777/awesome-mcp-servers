{
  "name": "skillforge-worker",
  "private": true,
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "check": "node --check src/index.js && node scripts/validate.mjs",
    "seed:staging": "wrangler d1 execute DB --remote --file=seed/skills.sql"
  },
  "dependencies": {
    "@d3-inc/d3-dna-cloudflare-adapter": "0.13.0"
  },
  "devDependencies": {
    "wrangler": "^4.0.0"
  }
}
