# TriageAI Privacy Policy

Last updated: 14 December 2026

TriageAI is a Jira Forge app that suggests a priority, labels, and an assignee for newly created Jira issues. This policy explains what data the app handles.

## Data the app accesses

When installed on a Jira site, TriageAI reads issue data on that site: issue summaries, descriptions, issue types, priorities, labels, project keys, and assignee display names and account IDs. It reads recent resolved issues in the same project to base its suggestions on past triage patterns.

## Data the app stores

TriageAI stores its triage suggestions inside Atlassian Forge storage (Forge KVS) on the installing site. A stored suggestion contains the suggested priority, labels, an optional suggested assignee account ID, and the reasons for the suggestion. Applied suggestions also record what was applied and when. This data stays within Atlassian's infrastructure and is scoped to the app installation.

## Data sharing

TriageAI does not send issue data to any external server. All processing happens inside Atlassian Forge. The app does not use external AI or LLM services; suggestions are produced by a built-in heuristic engine. No data is sold or shared with third parties.

## Changes the app makes

TriageAI only changes an issue (priority, labels, assignee) when a user clicks Apply in the TriageAI panel. It does not modify issues automatically.

## Contact

Questions about this policy: raziel2695@gmail.com
