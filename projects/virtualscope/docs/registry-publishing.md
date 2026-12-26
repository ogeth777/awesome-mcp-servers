# Publish VirtualScope to the official MCP Registry

VirtualScope is a public remote-only MCP server. Its `server.json` publishes the Streamable HTTP endpoint:

```text
https://virtualscope.lol/mcp
```

Registry identifier: `io.github.ogeth777/virtualscope`.

## Validate

Run from `projects/virtualscope`:

```bash
mcp-publisher validate
```

## Publish from GitHub Actions

The **VirtualScope Registry Publish** workflow uses GitHub Actions OIDC. It does not require a Personal Access Token, interactive device code, Cloudflare credentials or a Worker deployment.

Publication starts automatically when a change to `projects/virtualscope/server.json` is merged into `main`. It can also be started by:
- Pushing a version tag matching `virtualscope-v*` (for example `virtualscope-v1.3.0`).
- Selecting **Actions → VirtualScope Registry Publish → Run workflow** on the default branch.

The workflow:
1. Checks out the repository.
2. Installs the official `mcp-publisher` CLI.
3. Validates `server.json`.
4. Authenticates with `mcp-publisher login github-oidc` using the workflow's `id-token: write` permission.
5. Publishes the manifest.
6. Queries the official Registry and verifies that the published version matches `server.json`.

A successful Registry publish does not deploy or modify the Cloudflare Worker.

## Verify the listing

The official Registry lookup is:

```text
https://registry.modelcontextprotocol.io/v0.1/servers?search=io.github.ogeth777/virtualscope&version=latest
```

The server is published as a remote-only entry. No local package or install command is required. The live endpoint must remain publicly reachable.

## Security

Never put Cloudflare API tokens, D3 keys, DexPaprika keys, OAuth tokens or private signing material in the repository. The publishing workflow needs no Cloudflare secret. GitHub Actions obtains a short-lived OIDC token for the Registry.

For authentication and manifest details, follow the [official MCP Registry remote-server guide](https://modelcontextprotocol.org/registry/remote-servers) and [publisher CLI reference](https://github.com/modelcontextprotocol/registry/blob/main/docs/reference/cli/commands.md).
