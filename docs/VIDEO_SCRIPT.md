# TriageAI — demo video script outline

**Target length:** 4:40 (limit: under 5 minutes, Codegeist rule)
**Format:** screen recording of the installed app + voiceover. No face cam
needed. Record after `forge deploy` + `forge install` on a Jira dev site.

## 0:00–0:25 — Hook: the problem

- **Visual:** a Jira backlog full of untriaged issues; a new issue arrives
  with no priority, no labels, no assignee.
- **Voiceover:** "Every new Jira issue starts the same way: no priority,
  no labels, no owner. Somebody has to triage it by hand — or it sits
  there. TriageAI does the first pass in seconds, and shows its work."

## 0:25–1:15 — Auto-triage on create (the trigger)

- **Visual:** create a new issue live: summary "Checkout crashes on
  submit in production", description with error details. Save.
- **Visual:** open the issue, click the TriageAI panel.
- **Voiceover:** "I just created a production crash. Before anyone touched
  it, TriageAI already analyzed it — the trigger runs on issue creation
  and stores the suggestion."
- **Visual:** panel shows: Priority **Highest**, labels `bug, security`,
  assignee suggestion, confidence 85%, reasons list.
- **Voiceover:** "Highest priority, bug label, and Ana as assignee — with
  the reasons: critical keywords, issue type, and Ana fixed three similar
  checkout issues before."

## 1:15–2:15 — Transparency + human control

- **Visual:** scroll the reasons list; point at each reason.
- **Voiceover:** "Nothing is hidden. Every suggestion lists why. And
  nothing is applied until a human says so."
- **Visual:** click **Apply suggestion**. Issue updates: priority Highest,
  labels set, assignee Ana. Show the updated issue fields.
- **Visual:** create a second issue: "How to export a report to CSV?"
  Panel shows Low priority, `docs` label, no assignee forced.
- **Voiceover:** "A question gets Low priority and a docs label. The same
  engine, the opposite answer — and you can still override it."

## 2:15–3:15 — How it works (architecture, 60 seconds)

- **Visual:** simple diagram or code walkthrough (manifest.yml, triage.js,
  index.js, panel).
- **Voiceover:** "Under the hood it is a Forge app: a jira:issuePanel in
  UI Kit, a trigger on issue created, and two resolver functions. The
  engine scores transparent keyword signals and borrows labels and
  assignees from similar past issues in the same project. No external AI
  service, no data leaves Atlassian — and the engine is unit-tested."

## 3:15–3:55 — MCP bonus: triage from chat (Rovo agent)

- **Visual:** Rovo side panel with a custom agent that has the TriageAI
  tools added (Connected apps → TriageAI → "Triage a Jira issue").
  Ask: "Triage PROJ-123" using the production-crash issue from earlier.
- **Voiceover:** "The same engine is also an MCP tool. Ask Rovo to
  triage an issue and it calls TriageAI — same priority, labels,
  assignee, and reasons, read-only, nothing changed until a human
  applies it in Jira."
- **Visual:** agent reply shows the JSON suggestion with reasons.
  Optional second call: "Triage this draft: checkout crashes on
  submit" to show `triage-draft` before an issue is even filed.

## 3:55–4:20 — Why it matters + who it is for

- **Visual:** backlog before/after; team triage time.
- **Voiceover:** "Support and engineering teams triage hundreds of issues
  a week. TriageAI removes the first pass, keeps the human in control,
  and gets smarter as the project history grows."

## 4:20–4:40 — Close + links

- **Visual:** Devpost page / repo on screen.
- **Voiceover:** "TriageAI — triage with reasons. Built on Forge for
  Codegeist 2026. Links in the description."

## Recording checklist

- [ ] Jira dev site with a project that has history (10+ resolved issues
      with varied labels/assignees) so the assignee suggestion shows up.
- [ ] Two demo issues ready: the production crash and the CSV question.
- [ ] Rovo activated on the dev site; custom agent created in Rovo Studio
      with both TriageAI tools added and test-called once before recording
      (MCP bonus segment). If Rovo is unavailable on the site, cut the
      3:15 segment and keep the 4:00 close — do not fake the tool call.
- [ ] Panel visible: record at 1080p, zoom the panel, keep the cursor slow.
- [ ] Captions on. Export under 5:00 — hard cut at 4:45.
- [ ] Upload to YouTube (public or unlisted) and paste the URL into the
      Devpost submission.
