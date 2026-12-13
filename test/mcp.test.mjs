// Unit tests for the TriageAI MCP tools (src/mcp.js).
// triage-draft needs no Jira call, so it runs locally; triage-issue
// needs a live site and is only checked for its input guard here.
// Run with: npm test (needs `npm install` first for @forge/api).
import test from 'node:test';
import assert from 'node:assert/strict';
import { triageIssueText, triageIssueByKey } from '../src/mcp.js';

test('MCP triage-draft suggests Highest for a production crash', async () => {
  const out = JSON.parse(
    await triageIssueText({
      summary: 'Checkout crashes in production',
      description: 'Outage: customers cannot pay',
      issueType: 'Incident',
    }),
  );
  assert.equal(out.suggestedPriority, 'Highest');
  assert.equal(out.issueKey, null);
  assert.ok(out.reasons.length >= 1);
  assert.match(out.note, /Nothing was changed/);
});

test('MCP triage-draft requires a summary', async () => {
  assert.match(await triageIssueText({}), /Missing required input: summary/);
});

test('MCP triage-issue requires an issueKey', async () => {
  assert.match(await triageIssueByKey({}), /Missing required input: issueKey/);
});
