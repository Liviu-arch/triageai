# TriageAI — Devpost submission description (paste-ready draft)

**Title:** TriageAI
**Tagline:** Jira triage with reasons — priority, labels, and assignee suggested the second an issue is created, and nothing applied until a human says so.
**Category:** Software teams

## The problem

New Jira issues arrive with no priority, no labels, and no owner. Triage is manual, inconsistent, and slow: urgent issues wait behind questions and docs fixes, and somebody has to do the first pass by hand, every time. Existing automation is opaque — teams do not trust suggestions they cannot audit, so they ignore them.

## The solution

TriageAI does the first pass in seconds, and shows its work. A Forge trigger runs the moment an issue is created and stores a suggestion. Open the issue and the TriageAI panel shows the suggested priority, labels, assignee, a confidence score, and the full list of reasons behind each suggestion. One click applies it; Re-analyze recomputes it. Nothing is ever applied silently — a human always has the last word.

A production crash gets Highest priority, a bug label, and the teammate who fixed three similar checkout issues before. A question about exporting a report gets Low priority and a docs label. Same engine, opposite answer — and you can still override either one.

## How it is built

TriageAI is a Forge app for Jira: a `jira:issuePanel` in UI Kit, a trigger on `avi:jira:created:issue`, two resolver functions (`getTriage`, `applyTriage`), and a `rovo:mcp` module exposing two read-only MCP tools, runtime `nodejs24.x`. Suggestions are stored in Forge KVS. Scopes: `read:jira-work`, `write:jira-work`, `read:jira-user`, `storage:app`. No data leaves Atlassian.

## The "AI" — stated honestly

Version 1 is an explainable heuristic plus project-history engine, not an external LLM. Keyword and issue-type signals score priority; token overlap with similar past issues in the same project borrows labels and assignees; every suggestion carries its reasons. The engine is dependency-free and covered by 10 unit tests (7 engine + 3 MCP, 10/10 pass). An LLM call can sit behind the same `triageIssue()` interface later — the heuristic then becomes the fallback and the audit trail stays.

## Bonus: Best app with Atlassian MCP

The same engine is exposed as MCP tools through a Forge `rovo:mcp` module (`src/mcp.js`), so Rovo agents and third-party MCP clients can triage conversationally: `triage-issue` suggests priority, labels, and assignee for an existing issue by key, using project history; `triage-draft` triages draft issue text before it is filed. Both are read-only (`actionVerb: GET`) and return confidence plus reasons — the agent relays a suggestion, a human still applies it. Verified live through a published Rovo agent on a Forge demo site, which triaged a demo issue to Highest priority, label `bug`, 75% confidence.

## Who it is for

Support and engineering teams that triage hundreds of issues a week. TriageAI removes the first pass, keeps the human in control, and gets smarter as the project history grows.

---

*Updated 2026-12-14. Public GitHub repo: https://github.com/Liviu-arch/triageai — production deployed, distribution active, installation link saved in `NEXT_STEPS.md` section 3. Demo video: https://youtu.be/eGAFPXqZt1Y (1:45, public). Deadline: 22 Dec 2026, 12:00 PM PT (23 Dec 2026, 03:00 WIB).*
