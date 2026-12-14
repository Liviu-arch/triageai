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

## Install

TriageAI is deployed to production and distribution is enabled. Judges
can install it on a Jira site from the production installation link in
`docs/SUBMISSION.md` (section 8). Demo video (1:45, public):
https://youtu.be/eGAFPXqZt1Y

To build and deploy your own copy instead:

1. Create an Atlassian account and a free cloud developer site
   (Jira): https://go.atlassian.com/cloud-dev
2. Log in the CLI and register your own copy of the app:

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

4. Open any Jira issue and open the TriageAI panel from the Apps menu
   next to the issue title. Create a new issue to see auto-triage in action.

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
| `forge lint` | 0 errors, 1 warning (`app.rovo` field, required Jan 2027) |

## Status (verified live, 14 Dec 2026)

- Registered, deployed (development v3.0.0, production v2.0.0), and
  installed on a live Jira site; distribution enabled for judges.
- Issue-created trigger verified live: a critical checkout issue was
  auto-triaged to priority Highest with label `bug` at 75% confidence.
- Issue panel verified live, including the Apply suggestion flow
  attaching the suggested label.
- MCP tools verified live through Rovo: a published Rovo agent with
  both TriageAI tools (`triage-issue`, `triage-draft`) triaged a demo
  issue to Highest / `bug` / 75% confidence.
- Demo video (1:45, public): https://youtu.be/eGAFPXqZt1Y
- Codegeist deadline: 22 Dec 2026, 12:00 PM PT (23 Dec 2026, 03:00 WIB).

## Notes

- Storage uses `@forge/kvs` (`import { kvs } from '@forge/kvs'`), not the
  removed `storage` export of `@forge/api` (removed in @forge/api 8.0.0,
  Atlassian change CHANGE-3252, June 2026).
- Scopes requested: `read:jira-work`, `write:jira-work` (apply
  suggestions), `read:jira-user` (assignee display names), `storage:app` (Forge KVS
  suggestions). Nothing else.
- No credentials, API keys, or paid services are used anywhere.
