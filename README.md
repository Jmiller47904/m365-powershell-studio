# M365 PowerShell Studio

A VS Code-style workspace for building, reviewing, and exporting Microsoft 365 PowerShell scripts, with safety guards built in. It generates scripts locally; it never connects to your tenant.

[![Build M365 PowerShell Studio](https://github.com/Jmiller47904/m365-powershell-studio/actions/workflows/ci.yml/badge.svg)](https://github.com/Jmiller47904/m365-powershell-studio/actions/workflows/ci.yml)
![Status: beta](https://img.shields.io/badge/status-beta-8a7cf6)
![Node.js 22.13+](https://img.shields.io/badge/node-%3E%3D22.13-339933)
![Next.js 16](https://img.shields.io/badge/Next.js-16-000000)

**Download:** no prebuilt installers or hosted demo yet. Watch [Releases](https://github.com/Jmiller47904/m365-powershell-studio/releases) or [run it locally](#quickstart) in a couple of minutes.

![M365 PowerShell Studio showing the script library, a generated New-EntraUsers.ps1 script, the Create users from CSV builder, and the local review terminal](docs/images/studio.png)

## Features

- **Editor and script library**: editable PowerShell with lightweight syntax highlighting, a service explorer (Entra ID, Exchange Online, Teams, SharePoint Online, Microsoft Graph, Intune, Security & Compliance), recent scripts, copy, and `.ps1` export.
- **Guided "Create users from CSV" builder**: choose usage location and the force-password-change setting, then **Generate script** to write them into a reviewed template for Entra ID user creation via Microsoft Graph.
- **Safe-by-default generated scripts**:
  - Running the script without `-Execute` only prints planned actions; it does not open a Graph connection.
  - `-Execute -WhatIf` keeps PowerShell's `ShouldProcess` preview available before a real write.
  - Requests the least-privileged `User.Create` scope, sets `$ErrorActionPreference = "Stop"`, and disconnects from Graph on completion.
- **Local CSV preflight**: reads a selected CSV in the browser to report row-level problems (missing fields, basic UPN/alias issues, case-insensitive duplicates). The file is never uploaded, stored, or embedded in the script, and temporary passwords never appear in the report.
- **Local script review**: checks the execution guard, `ShouldProcess` placement, Graph disconnect cleanup, and supported Graph mutation commands.
- **Permissions panel**: shows the required Graph scope and admin-consent notes for the current script.
- **Runs as a web app, installable PWA, or Electron desktop shell** (Windows, macOS, Linux).

Currently only the **Create a user** quick template generates code. The other cards (Add group members, Assign licenses, Mailbox permissions, Create a Team) are marked **Planned** and are disabled so they can't produce placeholder scripts.

## What it doesn't do

- It does not run PowerShell or connect to Microsoft 365 from the browser or desktop app. The status bar's "Local only" means exactly that.
- It does not bundle PSScriptAnalyzer or validate full PowerShell syntax.
- A passing CSV preflight does not verify domain ownership, existing accounts, Graph property rules, password policy, or effective permissions.
- There is no automatic rollback.

Review every exported script in PowerShell 7, run PSScriptAnalyzer where available, and use `-Execute -WhatIf` before an intentional run.

## Quickstart

Requires Node.js 22.13 or newer. The build helpers use Linux utilities (`flock`, `curl`, GNU `timeout`); on Windows, use WSL or the Docker image.

```bash
git clone https://github.com/Jmiller47904/m365-powershell-studio.git
cd m365-powershell-studio
npm ci
npm run dev
```

Open the local address printed by the dev server.

### Docker

```bash
docker build -t m365-powershell-studio .
docker run --rm -p 3000:3000 m365-powershell-studio
```

### Desktop (Electron)

```bash
npm run desktop:dev                                       # development
M365_STUDIO_URL=https://your-host.example npm run desktop # point the shell at a self-hosted deployment
npm run desktop:dist                                      # build installers (NSIS, DMG, AppImage)
```

The shell also accepts `--url`. Electron and electron-builder are pinned to exact versions.

### CSV preflight from the command line

```bash
node scripts/csv-preflight.mjs users.csv
```

Expected columns: `DisplayName,UserPrincipalName,MailNickname,TemporaryPassword`. Handles quoted commas, doubled quotes, multiline fields, BOM, and CRLF. Exit codes: `0` ready for review, `2` blocked or empty plan, `1` malformed or unreadable file. Output contains names and UPNs, so save or share it intentionally; passwords and unknown columns are never printed.

## Privacy and security

- CSV files are read locally for preview only and never uploaded or stored. The exported script takes `-CsvPath` at runtime, so execution input stays in PowerShell.
- Treat your source CSV as sensitive; it contains temporary passwords.
- Generated scripts use delegated Microsoft Graph access with `User.Create`, per [Microsoft's create-user documentation](https://learn.microsoft.com/en-us/graph/api/user-post-users?view=graph-rest-1.0).

## Development

```bash
npm run lint
npm run test:preflight     # CSV preflight tests
npm run test:safety        # script safety and review tests
npm run build && npm test  # build, validate the artifact, and check rendered HTML
```

Project layout:

- `app/page.tsx`: editor, service explorer, builder panel, dialogs, and state
- `lib/csv-preflight.mjs`, `lib/script-review.mjs`: shared preflight and review logic (used by the UI and CLI)
- `electron/`: desktop shell
- `tests/`: unit and rendered-artifact tests
- `scripts/`: bounded install, build, and artifact validation helpers

### Hosting notes

The repository is the source of truth; no specific host is required. `npm run build` followed by `npm run web:start` runs the Vinext server, and the Dockerfile works on any Node 22 container host. The project was started from a ChatGPT Sites template, so it also contains optional pieces for that platform: `.openai/hosting.json` (optional D1/R2 bindings), `app/chatgpt-auth.ts` (optional Sign in with ChatGPT helpers), `db/` and `examples/d1/` (Drizzle/D1 scaffolding), and timeout overrides for the install/build helpers (`SITES_INSTALL_TIMEOUT`, `SITES_BUILD_TIMEOUT`, and related variables). None of these are used by the current UI. See the [vinext docs](https://github.com/cloudflare/vinext) for runtime details.

## Contributing

Issues and pull requests are welcome. Please run the lint and test commands above before opening a PR, use synthetic users and domains in examples, and keep new templates behind the same guards: preview by default, explicit `-Execute`, `ShouldProcess`, least-privileged scopes, and cleanup.

## License

No license file has been added yet. Until a license is chosen, all rights are reserved by the author.
