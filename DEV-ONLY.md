# dev-only branch

Fork of [Nyrest/orca-mcp-plugin](https://github.com/Nyrest/orca-mcp-plugin). `main` mirrors upstream.
This branch starts at the reviewed upstream commit `d115a39` (0.5.8) and changes:

| File | Change | Why |
|---|---|---|
| `src/main.ts` | listen on `127.0.0.1` instead of `::` | upstream accepts LAN clients with no switch to turn it off |
| `src/defaults.json` | `hosts` set to the paired `dev` environment | upstream has a host allowlist but no setting for it; Orca starts agents with all approvals off, so they must not run on the Mac |
| `src/orca/cli.ts` | also look in `/Applications/Orca.app` | plugin workers may not run from the app's main executable on macOS |
| `orca-plugin.json` | repository points to this fork | the plugin finds its own installation by publisher |

The panel may still list LAN addresses. They do not work on this branch.

## Update from upstream

1. Read the upstream diff: `git fetch upstream && git diff d115a39 upstream/main -- src orca-plugin.json package.json package-lock.json`.
2. Merge the reviewed commit into `dev-only`. Resolve `main.mjs` and `panel.mjs` by rebuilding, never by hand.
3. `npm ci --ignore-scripts && npm run build && npm test`
4. Commit the rebuilt files, push, and install the new commit by its full ID.

If the `dev` environment is paired again it gets a new ID (`orca host list`): change `src/defaults.json` and
`tests/dev-only.spec.ts`. A saved profile keeps its old value, so uninstall the plugin before installing the new build.
