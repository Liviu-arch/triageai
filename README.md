# TriageAI — Codegeist 2026

**Category:** Software teams · **Built on:** Atlassian Forge (UI Kit, nodejs24.x)

TriageAI triages Jira issues the moment they are created. It suggests a
priority, labels, and an assignee — and shows every reason behind each
suggestion, so a human can audit it before clicking **Apply**.

## What it does

- **Jira issue panel** (`jira:issuePanel`, UI Kit): opens on any issue and
  shows the suggested priority, labels, assignee, confidence, and the full
  list of reasons. One click applies the suggestion to the issue.
- **Auto-triage trigger** (`avi:jira:created:issue`): when an issue is
  created, the app computes the triage and stores it in Forge KVS, so the
  panel shows the suggestion instantly.
- **Transparent by design:** nothing is applied silently. The panel always
  lists its reasons and waits for a human to apply.

## How the triage works (honest version)

No external AI service is called. The engine in `src/triage.js` is an
explainable heuristic plus the project's own history:

1. **Keyword/type signals** — critical words (crash, outage, security,
   data loss, production down) push priority up; questions and docs fixes
   push it down; issue type (Incident, Bug) adds weight.
2. **Project history** — labels and assignees are borrowed from textually
   similar past issues (token overlap). The assignee suggestion names the
   person who handled similar issues before, with the matched words shown.
3. **Confidence** — derived from signal strength and history matches.

This is deliberately auditable. The upgrade path (documented in
`docs/SUBMISSION.md`) is to add an LLM call behind the same
`triageIssue()` interface; the panel and trigger would not change.

## Project structure

```text
manifest.yml            # modules, functions, scopes, runtime (nodejs24.x)
package.json            # deps: @forge/api, @forge/bridge, @forge/react,
                        #   @forge/resolver, @forge/kvs, react
src/
  index.js              # resolver (getTriage, applyTriage) + onIssueCreated trigger
  triage.js             # dependency-free triage engine
  frontend/index.jsx    # UI Kit issue panel
  mcp.js                # rovo:mcp tools: triage-issue, triage-draft (read-only)
test/
  triage.test.mjs       # 7 engine unit tests, node --test, no account needed
  mcp.test.mjs          # 3 MCP tool tests (draft tool + input guards)
docs/
  VIDEO_SCRIPT.md       # demo video outline (< 5 min)
  SUBMISSION.md         # Codegeist write-up outline
```

## Install (needs an Atlassian account — see "What still needs Rio")

1. Create an Atlassian account and a free cloud developer site
   (Jira): https://go.atlassian.com/cloud-dev
2. Log in the CLI and register this app (this replaces the placeholder
   app id in `manifest.yml`):

   ```bash
   npm install -g @forge/cli@latest
   forge login
   forge register
   ```

3. Deploy and install on your Jira site:

   ```bash
   forge deploy
   forge install --site <your-site>.atlassian.net --product jira
   ```

4. Open any Jira issue. Click the **TriageAI** panel button (••• menu
   on the issue view). Create a new issue to see auto-triage in action.

## Test without an account

```bash
npm install
npm test          # 10 unit tests (7 engine + 3 MCP) — 10/10 pass
npm run lint      # forge lint — REQUIRES login, see below
```

Verified without login (2026-12-09, Node v24.22.1, Forge CLI 16.1.0):

| Check | Result |
| --- | --- |
| `npm install` (deps resolve, incl. `@forge/kvs` 2.1.4) | pass |
| `npm test` — 10 unit tests (7 engine + 3 MCP, rechecked 2026-12-12) | 10/10 pass |
| `manifest.yml` structure (modules, functions, scopes, runtime, app id format) | valid |
| `src/index.js` + `src/frontend/index.jsx` bundle (esbuild) | pass, no syntax/import errors |
| All UI Kit components used exist in `@forge/react` 12.6.1 | confirmed |
| Panel icon URL returns HTTP 200 | confirmed |
| `forge lint` / `forge deploy` / `forge tunnel` / `forge create` | **need login** (see below) |

## What still needs Rio (nothing here deploys or submits by itself)

- **Atlassian account + free cloud developer site** (Jira). No account
  was created during this build.
- **`forge login` + `forge register`** — replaces the placeholder app id
  `ari:cloud:ecosystem::app/00000000-0000-0000-0000-000000000000`
  in `manifest.yml`.
- **`forge deploy` and `forge install`** on Rio's Jira site, then a live
  test: create an issue, open the panel, click Apply.
- **Demo video (< 5 min)** — outline in `docs/VIDEO_SCRIPT.md`; needs
  a screen recording of the installed app.
- **Devpost submission** — outline in `docs/SUBMISSION.md`; needs the
  install link, the video URL, and a repo URL. Deadline: 22 Dec 2026,
  12:00 PM PT (23 Dec 2026, 03:00 WIB).

## Notes

- Storage uses `@forge/kvs` (`import { kvs } from '@forge/kvs'`), not the
  removed `storage` export of `@forge/api` (removed in @forge/api 8.0.0,
  Atlassian change CHANGE-3252, June 2026).
- Scopes requested: `read:jira-work`, `write:jira-work` (apply
  suggestions), `read:jira-user` (assignee display names). Nothing else.
- No credentials, API keys, or paid services are used anywhere.
