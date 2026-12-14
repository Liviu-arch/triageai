# TriageAI — Codegeist 2026 submission write-up outline

**Hackathon:** Codegeist 2026 (Atlassian, Devpost) — $120,000 in cash prizes
**Category:** Software teams
**Deadline:** 22 Dec 2026, 12:00 PM PT (23 Dec 2026, 03:00 WIB)
**App:** Forge app for Jira (UI Kit + trigger + resolver functions)

## 1. Title and tagline

- **Title:** TriageAI
- **Tagline:** "Jira triage with reasons — priority, labels, and assignee
  suggested the second an issue is created, and nothing applied until a
  human says so."

## 2. The problem

- New Jira issues arrive with no priority, no labels, and no owner.
- Triage is manual, inconsistent, and slow; urgent issues wait behind
  questions and docs fixes.
- Existing automation is opaque: teams do not trust suggestions they
  cannot audit.

## 3. The solution

- **Auto-triage on create:** a Forge trigger (`avi:jira:created:issue`)
  analyzes every new issue and stores the suggestion in Forge KVS.
- **Issue panel:** a UI Kit `jira:issuePanel` shows the suggested priority,
  labels, assignee, confidence, and the full list of reasons.
- **Human in control:** one click applies the suggestion; Re-analyze
  recomputes it. Nothing is applied silently.

## 4. How it is built (Forge)

- `jira:issuePanel` (UI Kit, `render: native`) + `trigger` on
  `avi:jira:created:issue` + `function` modules (`resolver`,
  `triage-trigger`), runtime `nodejs24.x`.
- Backend (`src/index.js`): resolver functions `getTriage` and
  `applyTriage` (Jira REST API via `api.asApp().requestJira`), trigger
  handler `onIssueCreated`.
- Storage: `@forge/kvs` (the legacy `storage` export of `@forge/api` was
  removed in v8.0.0 — this app uses the current API).
- Scopes: `read:jira-work`, `write:jira-work`, `read:jira-user`,
  `storage:app`.
- Frontend (`src/frontend/index.jsx`): ForgeReconciler + `useProductContext`
  + `invoke`, UI Kit components only.

## 5. The "AI" — stated honestly

- v1 is an **explainable heuristic + project-history engine**
  (`src/triage.js`, dependency-free; 10 unit tests total — 7 engine +
  3 MCP, 10/10 pass): keyword/type signals
  score priority; token-overlap with past issues borrows labels and
  assignees; every suggestion carries its reasons.
- No external LLM is called and no issue data leaves Atlassian — a
  deliberate choice for trust and for teams that cannot send data out.
- **Upgrade path:** an LLM call can sit behind the same `triageIssue()`
  interface later (same panel, same trigger); the heuristic becomes the
  fallback and the audit trail stays.

## 6. Bonus-prize angles

- **MCP app bonus ($1,500, 6 winners):** BUILT 2026-12-12. `rovo:mcp`
  module in `manifest.yml` + `src/mcp.js` expose two read-only tools:
  `triage-issue` (by issue key, with project history) and
  `triage-draft` (draft text, no Jira call). Verified live 14 Dec 2026
  on a Forge demo site with Rovo: a published Rovo agent with both
  tools triaged a demo issue to Highest / `bug` / 75% confidence.
  One submission can win one category prize + one bonus.
- **Marketplace bonus ($1,500):** publish the app to the Atlassian
  Marketplace after the hackathon.

## 7. What was challenging

- `forge create` needs a logged-in Atlassian account and a Developer
  Space — scaffolding was done by hand from the official docs and
  verified locally (see README verification table).
- The legacy Forge Storage API was removed from `@forge/api` 8.x during
  2026; migrated to `@forge/kvs` (note: the export is `kvs`, not
  `storage`).

## 8. Links to fill in before submitting (need Rio)

- [x] Demo video URL: https://youtu.be/eGAFPXqZt1Y (1:45, public)
- [x] GitHub repo URL: https://github.com/Liviu-arch/triageai
- [x] Installation link (production, Jira): https://developer.atlassian.com/console/install/85adf25c-3042-4abb-ab99-01633cea1a0f?signature=AYABePkztvNEHoL49ZeX58wec10AAAADAAdhd3Mta21zAEthcm46YXdzOmttczp1cy13ZXN0LTI6NzA5NTg3ODM1MjQzOmtleS83MDVlZDY3MC1mNTdjLTQxYjUtOWY5Yi1lM2YyZGNjMTQ2ZTcAuAECAQB4CxqLTo9l4lqXuFjNim1xJM%2Bp%2F3TVP9xHS2BrU5DRRucBCktXCtNDTQCYljkChQH6tAAAAH4wfAYJKoZIhvcNAQcGoG8wbQIBADBoBgkqhkiG9w0BBwEwHgYJYIZIAWUDBAEuMBEEDHFmcAwpxw7g56uMngIBEIA7Jqds3iNvACdD8tgxgAqrkPGq2yxvK9HPuUaTo0ogUd4n7NNiyR6E9smA38Myf4RMOWs3B1ntNDL7wP0AB2F3cy1rbXMAS2Fybjphd3M6a21zOmV1LXdlc3QtMTo3MDk1ODc4MzUyNDM6a2V5LzQ2MzBjZTZiLTAwYzMtNGRlMi04NzdiLTYyN2UyMDYwZTVjYwC4AQICAHi9bVMAkme4qVQX1fQHo6ePw3H40A7cGfz7yrmSfBWMXgEXjLBJ5%2B35YTHRik%2Fqq3L7AAAAfjB8BgkqhkiG9w0BBwagbzBtAgEAMGgGCSqGSIb3DQEHBqBvMG0CAQAwaAYJKoZIhvcNAQcBMB4GCWCGSAFlAwQBLjARBAyH%2FIqzW8NnpxkZEOgCARCAO9jgZe62lH9T8Cd0MsPx4GQLHvug%2FDvuN6Qhe9PIj8c4ICdzOOv%2FpEkAASkpfE9Zd%2F2aLP71XuuzMxwUAgAAAAAMAAAQAAAAAAAAAAAAAAAAAB4lsfGV2lRt5aKWzFCLDgf%2F%2F%2F%2F%2FAAAAAQAAAAAAAAAAAAAAAQAAADKihf%2B7BZ8jZSkyuPbaP%2FFhLnNh0x7KfKw0HriltIasTzh5W5PWOxrkzTpL2Yld%2BlQe74ttj%2F5uMmtlrTW79kdG3Hg%3D&product=jira
- [ ] Confirm the app is new / built during the hackathon (Codegeist rule:
      projects must be new or rebuilt on Forge during the hackathon)

## 9. Submission checklist (Devpost)

- [ ] Title, tagline, category: Software teams
- [ ] Description (sections 2–5 above, adapted to the Devpost form)
- [x] Demo video < 5 min, public YouTube link: https://youtu.be/eGAFPXqZt1Y
- [x] Installation link judges can install (section 8)
- [x] Public GitHub repo with README
- [ ] Submitted before 22 Dec 2026, 12:00 PM PT
