# Publish VirtualScope to the official MCP Registry

VirtualScope is a remote-only MCP server. Its `server.json` uses the Streamable HTTP endpoint:

`https://virtualscope.lol/mcp`

The manifest is prepared at `projects/virtualscope/server.json`. Its namespace is `io.github.ogeth777/virtualscope`, which is intended for GitHub-based Registry authentication.

## Publish from GitHub Actions

1. Open the repository's **Actions** tab.
2. Select **VirtualScope Registry Publish**.
3. Choose **Run workflow** on the default branch after this project branch has been merged.
4. Open the running job log. The official publisher CLI will print a GitHub device login URL and a one-time code.
5. Open the URL, sign in as the GitHub account `ogeth777`, enter the one-time code and authorize the MCP Registry publisher.
6. Return to the job. It validates and publishes `server.json`, then queries the Registry to confirm the new version.

The device code is short-lived and should be treated as a one-time credential. Do not copy it into chat, issues, commits or repository files. The workflow does not need a Cloudflare token and does not deploy or modify the Worker.

## Verify the listing

After a successful run, the official Registry lookup is:

`https://registry.modelcontextprotocol.io/v0.1/servers?search=io.github.ogeth777/virtualscope&version=latest`

The Registry preview can change. If validation or login fails, inspect the published CLI's error and the [official remote-server publishing guide](https://modelcontextprotocol.org/registry/remote-servers).

## Ownership and scope

The official Registry verifies the namespace used in `server.json`. GitHub namespace authentication proves control of the GitHub account namespace; it does not prove ownership of the remote hostname. The live endpoint must remain publicly reachable. See the [official MCP Registry documentation](https://modelcontextprotocol.org/registry/remote-servers#ownership-verification).
