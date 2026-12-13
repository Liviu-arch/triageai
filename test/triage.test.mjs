// Unit tests for the TriageAI engine. Run with: npm test
// (node --test, no dependencies, no Atlassian account needed).
import test from 'node:test';
import assert from 'node:assert/strict';
import { triageIssue, extractText, tokenize } from '../src/triage.js';

test('critical keywords suggest Highest priority', () => {
  const result = triageIssue({
    issue: {
      summary: 'Production is down, checkout crashes',
      description: 'Customers cannot pay, outage in prod',
      issueType: 'Incident',
    },
    history: [],
  });
  assert.equal(result.priority, 'Highest');
  assert.ok(result.reasons.length >= 2);
  assert.ok(result.reasons.join(' ').includes('critical'));
});

test('a plain question suggests Low priority', () => {
  const result = triageIssue({
    issue: {
      summary: 'How to export a report to CSV?',
      description: 'Question about the docs',
      issueType: 'Task',
    },
    history: [],
  });
  assert.equal(result.priority, 'Low');
  assert.ok(result.labels.includes('docs'));
});

test('a normal bug is Medium with the bug label', () => {
  const result = triageIssue({
    issue: {
      summary: 'Login button does not respond on mobile',
      description: 'Tapping login does nothing on small screens',
      issueType: 'Bug',
    },
    history: [],
  });
  assert.equal(result.priority, 'Medium');
  assert.ok(result.labels.includes('bug'));
  assert.ok(result.labels.includes('ux'));
});

test('assignee is suggested from similar past issues', () => {
  const history = [
    {
      key: 'PROJ-1',
      tokens: tokenize('Login button does not respond on mobile checkout flow'),
      labels: ['bug', 'ux'],
      assignee: { accountId: 'acc-ana', displayName: 'Ana' },
    },
    {
      key: 'PROJ-2',
      tokens: tokenize('Database migration for billing reports'),
      labels: ['backend'],
      assignee: { accountId: 'acc-budi', displayName: 'Budi' },
    },
  ];
  const result = triageIssue({
    issue: {
      summary: 'Login button broken on mobile',
      description: 'Users cannot log in from their phones',
      issueType: 'Bug',
    },
    history,
  });
  assert.equal(result.assignee?.displayName, 'Ana');
  assert.ok(result.reasons.join(' ').includes('Ana'));
});

test('labels are borrowed from similar past issues', () => {
  const history = [
    {
      key: 'PROJ-9',
      tokens: tokenize('API timeout on invoice endpoint'),
      labels: ['api', 'performance'],
      assignee: null,
    },
  ];
  const result = triageIssue({
    issue: {
      summary: 'Invoice API times out',
      description: 'The invoice endpoint is slow',
      issueType: 'Bug',
    },
    history,
  });
  assert.ok(result.labels.includes('api'));
});

test('no signal at all falls back to Medium with low confidence', () => {
  const result = triageIssue({
    issue: { summary: 'Thing', description: '', issueType: 'Task' },
    history: [],
  });
  assert.equal(result.priority, 'Medium');
  assert.ok(result.confidence < 50);
});

test('ADF description is flattened to plain text', () => {
  const adf = {
    type: 'doc',
    version: 1,
    content: [
      {
        type: 'paragraph',
        content: [
          { type: 'text', text: 'Checkout ' },
          { type: 'text', text: 'crashes', marks: [{ type: 'strong' }] },
          { type: 'text', text: ' on submit' },
        ],
      },
    ],
  };
  assert.equal(extractText(adf), 'Checkout crashes on submit');
});
