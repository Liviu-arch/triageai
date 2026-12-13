// TriageAI MCP tools: the same explainable engine as the issue panel,
// exposed through the Forge `rovo:mcp` module so Rovo agents and
// third-party MCP clients can triage issues conversationally.
// Read-only: tools suggest, a human still applies.
import api, { route } from '@forge/api';
import { triageIssue, extractText, tokenize } from './triage.js';

function formatSuggestion(issueKey, suggestion) {
  return JSON.stringify(
    {
      issueKey: issueKey || null,
      suggestedPriority: suggestion.priority,
      suggestedLabels: suggestion.labels,
      suggestedAssignee: suggestion.assignee
        ? suggestion.assignee.displayName
        : null,
      confidence: suggestion.confidence,
      reasons: suggestion.reasons,
      note: 'Suggestion only. Nothing was changed on the issue.',
    },
    null,
    2,
  );
}

// Tool: triage an existing Jira issue by key, using project history
// for label/assignee suggestions. asApp() so third-party MCP clients
// work without a per-user consent entry (per Atlassian Rovo MCP docs).
export async function triageIssueByKey(payload) {
  const { issueKey } = payload || {};
  if (!issueKey) return 'Missing required input: issueKey (for example PROJ-123).';

  const res = await api
    .asApp()
    .requestJira(
      route`/rest/api/3/issue/${issueKey}?fields=summary,description,issuetype,project`,
    );
  if (!res.ok) return `Could not fetch issue ${issueKey} (status ${res.status}).`;
  const issue = await res.json();

  let history = [];
  const projectKey = issue.fields.project?.key;
  if (projectKey) {
    const jql = `project = ${projectKey} AND assignee is not EMPTY ORDER BY updated DESC`;
    const histRes = await api
      .asApp()
      .requestJira(
        route`/rest/api/3/search/jql?jql=${encodeURIComponent(jql)}&maxResults=50&fields=summary,description,labels,assignee`,
      );
    if (histRes.ok) {
      const data = await histRes.json();
      history = (data.issues || []).map((past) => ({
        key: past.key,
        tokens: tokenize(
          `${past.fields.summary || ''}\n${extractText(past.fields.description)}`,
        ),
        labels: past.fields.labels || [],
        assignee: past.fields.assignee
          ? {
              accountId: past.fields.assignee.accountId,
              displayName: past.fields.assignee.displayName,
            }
          : null,
      }));
    }
  }

  const suggestion = triageIssue({
    issue: {
      summary: issue.fields.summary,
      description: issue.fields.description,
      issueType: issue.fields.issuetype?.name,
      projectKey,
    },
    history,
  });
  return formatSuggestion(issue.key, suggestion);
}

// Tool: triage draft issue text before it is filed. No Jira call.
export async function triageIssueText(payload) {
  const { summary, description, issueType } = payload || {};
  if (!summary) return 'Missing required input: summary.';
  const suggestion = triageIssue({
    issue: { summary, description: description || '', issueType: issueType || 'Task' },
    history: [],
  });
  return formatSuggestion(null, suggestion);
}
