// TriageAI backend: resolver for the Jira issue panel + trigger that
// triages every issue the moment it is created.
//
// Resolver functions (called from the panel via invoke()):
//   - getTriage   { issueKey } -> { suggestion, stored, issue }
//   - applyTriage { issueKey, priority, labels, assigneeAccountId } -> { ok }
// Trigger function:
//   - onIssueCreated(event) runs on avi:jira:created:issue, computes the
//     triage and stores it in Forge Storage for the panel to show.
import { makeResolver } from '@forge/resolver';
import api, { route } from '@forge/api';
import { kvs } from '@forge/kvs';
import { triageIssue, extractText, tokenize } from './triage.js';

const ISSUE_FIELDS = 'summary,description,issuetype,project,labels,priority,assignee';
const HISTORY_FIELDS = 'summary,description,labels,assignee';

async function fetchIssue(issueKey) {
  const res = await api.asApp().requestJira(
    route`/rest/api/3/issue/${issueKey}?fields=${ISSUE_FIELDS}`,
  );
  if (!res.ok) throw new Error(`Failed to fetch issue ${issueKey}: ${res.status}`);
  return res.json();
}

async function fetchHistory(projectKey) {
  const jql = `project = ${projectKey} AND assignee is not EMPTY ORDER BY updated DESC`;
  const res = await api.asApp().requestJira(
    route`/rest/api/3/search/jql?jql=${encodeURIComponent(jql)}&maxResults=50&fields=${HISTORY_FIELDS}`,
  );
  if (!res.ok) return [];
  const data = await res.json();
  return (data.issues || []).map((issue) => {
    const text = `${issue.fields.summary || ''}\n${extractText(issue.fields.description)}`;
    return {
      key: issue.key,
      tokens: tokenize(text),
      labels: issue.fields.labels || [],
      assignee: issue.fields.assignee
        ? {
            accountId: issue.fields.assignee.accountId,
            displayName: issue.fields.assignee.displayName,
          }
        : null,
    };
  });
}

function toTriageInput(issue) {
  return {
    summary: issue.fields.summary,
    description: issue.fields.description,
    issueType: issue.fields.issuetype?.name,
    projectKey: issue.fields.project?.key,
  };
}

export const handler = makeResolver({
  getTriage: async ({ payload }) => {
  const { issueKey } = payload;
  const issue = await fetchIssue(issueKey);
  const history = await fetchHistory(issue.fields.project.key);
  const suggestion = triageIssue({ issue: toTriageInput(issue), history });
  const stored = await kvs.get(`triage:${issueKey}`);
  return {
    suggestion,
    stored: stored || null,
    issue: {
      key: issue.key,
      summary: issue.fields.summary,
      issueType: issue.fields.issuetype?.name,
      priority: issue.fields.priority?.name || null,
      labels: issue.fields.labels || [],
      assignee: issue.fields.assignee?.displayName || null,
    },
  };
  },
  applyTriage: async ({ payload }) => {
  const { issueKey, priority, labels, assigneeAccountId } = payload;
  const fields = {};
  if (priority) {
    // Priority is set by id in Jira; map the suggested name to its id.
    const res = await api.asApp().requestJira(route`/rest/api/3/priority`);
    if (!res.ok) throw new Error(`Failed to list priorities: ${res.status}`);
    const priorities = await res.json();
    const match = priorities.find((p) => p.name.toLowerCase() === priority.toLowerCase());
    if (match) fields.priority = { id: match.id };
  }
  if (Array.isArray(labels)) fields.labels = labels;
  if (assigneeAccountId) fields.assignee = { accountId: assigneeAccountId };

  const res = await api.asApp().requestJira(route`/rest/api/3/issue/${issueKey}`, {
    method: 'PUT',
    headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
    body: JSON.stringify({ fields }),
  });
  if (!res.ok) throw new Error(`Failed to update issue ${issueKey}: ${res.status}`);
  await kvs.set(`triage:${issueKey}:applied`, {
    priority: priority || null,
    labels: labels || [],
    assigneeAccountId: assigneeAccountId || null,
    appliedAt: new Date().toISOString(),
  });
  return { ok: true };
  },
});

// Runs automatically when a Jira issue is created. Computes the triage
// from the event payload and stores it so the panel can show it
// instantly, even before anyone opens the issue.
export async function onIssueCreated(event) {
  const issueKey = event?.issue?.key;
  if (!issueKey) return;
  try {
    const projectKey = event.issue.fields?.project?.key;
    const history = projectKey ? await fetchHistory(projectKey) : [];
    const suggestion = triageIssue({
      issue: {
        summary: event.issue.fields?.summary,
        description: event.issue.fields?.description,
        issueType: event.issue.fields?.issuetype?.name,
        projectKey,
      },
      history,
    });
    await kvs.set(`triage:${issueKey}`, suggestion);
    console.log(`TriageAI: stored triage for ${issueKey} (priority ${suggestion.priority})`);
  } catch (err) {
    console.error(`TriageAI: failed to triage ${issueKey}: ${err.message}`);
  }
}
