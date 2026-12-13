// TriageAI engine: dependency-free, explainable issue triage.
//
// No external AI service is called. The engine scores an issue from
// transparent keyword/type signals plus the project's own history
// (labels and assignees of textually similar past issues), and returns
// every reason behind each suggestion so a human can audit it.
// Unit-tested with `npm test` (node --test, no dependencies).

export const PRIORITY_ORDER = ['Highest', 'High', 'Medium', 'Low', 'Lowest'];

// Each signal: regexes over summary+description, score delta, and a
// human-readable reason shown in the panel.
const SIGNALS = [
  {
    name: 'critical-keywords',
    pattern: /\b(crash|crashes|down|outage|unavailable|data loss|data-loss|corrupt|security|vulnerab|breach|exploit|injection|\bxss\b|\bcsrf\b|production is down|payment fail|payments? fail)\b/i,
    delta: 40,
    reason: 'Contains critical keywords (crash, outage, security, data loss, production down)',
  },
  {
    name: 'high-keywords',
    pattern: /\b(error|fails?|failed|broken|blocker|blocking|urgent|regression|customer|customers? impact|timeout|500|exception|not working|doesn.?n?t work)\b/i,
    delta: 20,
    reason: 'Contains high-severity keywords (error, broken, blocker, regression, customer impact)',
  },
  {
    name: 'low-keywords',
    pattern: /\b(how to|question|docs?|documentation|typo|cosmetic|nice to have|suggestion|enhancement|idea|polish)\b/i,
    delta: -15,
    reason: 'Looks like a question, docs fix, or cosmetic request',
  },
  {
    name: 'workaround',
    pattern: /\bworkaround\b/i,
    delta: -10,
    reason: 'A workaround exists, lowering urgency',
  },
];

const LABEL_RULES = [
  { pattern: /\b(crash|error|exception|bug|broken|fails?|regression|incorrect|wrong)\b|doesn.?t (work|respond)|does nothing|not working|not respond|unresponsive/i, label: 'bug' },
  { pattern: /\b(security|vulnerab|breach|exploit|injection|\bxss\b|\bcsrf\b|auth|permission|login)\b/i, label: 'security' },
  { pattern: /\b(slow|latency|performance|timeout|memory|leak|optimis|optimiz)\b/i, label: 'performance' },
  { pattern: /\b(docs?|documentation|readme|typo|spelling)\b/i, label: 'docs' },
  { pattern: /\b(ui|ux|layout|button|design|css|style|mobile|responsive)\b/i, label: 'ux' },
  { pattern: /\b(api|endpoint|webhook|integration|sdk)\b/i, label: 'api' },
];

// Minimal stop-word list so similarity matching ignores filler words.
const STOP_WORDS = new Set([
  'the', 'a', 'an', 'and', 'or', 'of', 'to', 'in', 'on', 'for', 'with', 'is',
  'are', 'was', 'were', 'it', 'this', 'that', 'please', 'when', 'after',
  'before', 'should', 'would', 'could', 'can', 'not', 'no', 'we', 'i', 'you',
  'as', 'at', 'by', 'from', 'into', 'our', 'your', 'my', 'be', 'been', 'has',
  'have', 'had', 'do', 'does', 'did', 'but', 'if', 'then', 'than', 'so',
]);

export function tokenize(text) {
  return (text || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 2 && !STOP_WORDS.has(w));
}

// Flatten Atlassian Document Format (ADF) to plain text.
export function extractText(adf) {
  if (!adf) return '';
  if (typeof adf === 'string') return adf;
  const parts = [];
  const walk = (node) => {
    if (!node || typeof node !== 'object') return;
    if (node.type === 'text' && typeof node.text === 'string') parts.push(node.text);
    if (Array.isArray(node.content)) node.content.forEach(walk);
  };
  walk(adf);
  return parts.join('').replace(/\s+/g, ' ').trim();
}

function jaccard(a, b) {
  const setA = new Set(a);
  const setB = new Set(b);
  let intersection = 0;
  for (const w of setA) if (setB.has(w)) intersection++;
  const union = setA.size + setB.size - intersection;
  return union === 0 ? 0 : intersection / union;
}

function scorePriority(text, issueType, reasons) {
  let score = 0;
  for (const signal of SIGNALS) {
    if (signal.pattern.test(text)) {
      score += signal.delta;
      reasons.push(`${signal.reason} (${signal.delta > 0 ? '+' : ''}${signal.delta})`);
    }
  }
  if (issueType === 'Incident') {
    score += 40;
    reasons.push('Issue type is Incident (+40)');
  } else if (issueType === 'Bug') {
    score += 10;
    reasons.push('Issue type is Bug (+10)');
  }
  if (score >= 40) return 'Highest';
  if (score >= 20) return 'High';
  if (score >= 0) return 'Medium';
  if (score >= -15) return 'Low';
  return 'Lowest';
}

function suggestLabels(text, tokens, history) {
  const labels = new Set();
  const reasons = [];
  for (const rule of LABEL_RULES) {
    if (rule.pattern.test(text)) {
      labels.add(rule.label);
      reasons.push(`Label "${rule.label}" matched keywords in the issue text`);
    }
  }
  // Borrow labels from the most similar past issues.
  const scored = history
    .map((h) => ({ h, sim: jaccard(tokens, h.tokens || []) }))
    .filter((x) => x.sim >= 0.15)
    .sort((a, b) => b.sim - a.sim)
    .slice(0, 5);
  const labelCounts = new Map();
  for (const { h } of scored) {
    for (const label of h.labels || []) {
      labelCounts.set(label, (labelCounts.get(label) || 0) + 1);
    }
  }
  const borrowed = [...labelCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 2)
    .map(([label]) => label);
  for (const label of borrowed) {
    if (!labels.has(label)) {
      labels.add(label);
      reasons.push(`Label "${label}" appears on similar past issues`);
    }
  }
  return { labels: [...labels].slice(0, 5), reasons };
}

function suggestAssignee(tokens, history) {
  // Rank past assignees by how similar their resolved issues are.
  const byAssignee = new Map();
  for (const h of history) {
    if (!h.assignee || !h.assignee.accountId) continue;
    const sim = jaccard(tokens, h.tokens || []);
    if (sim < 0.1) continue;
    const entry = byAssignee.get(h.assignee.accountId) || {
      assignee: h.assignee,
      totalSim: 0,
      count: 0,
      matched: new Set(),
    };
    entry.totalSim += sim;
    entry.count += 1;
    for (const w of tokens) {
      if ((h.tokens || []).includes(w)) entry.matched.add(w);
    }
    byAssignee.set(h.assignee.accountId, entry);
  }
  const ranked = [...byAssignee.values()].sort(
    (a, b) => b.totalSim - a.totalSim || b.count - a.count,
  );
  const best = ranked[0];
  if (!best || best.count < 1) return { assignee: null, reason: null };
  return {
    assignee: best.assignee,
    reason: `${best.assignee.displayName} handled ${best.count} similar issue(s) before (matched: ${[...best.matched].slice(0, 5).join(', ')})`,
  };
}

// issue: { summary, description (ADF or string), issueType, projectKey }
// history: [{ key, tokens, labels, assignee: { accountId, displayName } | null }]
export function triageIssue({ issue, history = [] }) {
  const descriptionText = extractText(issue.description);
  const text = `${issue.summary || ''}\n${descriptionText}`;
  const tokens = tokenize(text);
  const reasons = [];

  const priority = scorePriority(text, issue.issueType, reasons);
  const { labels, reasons: labelReasons } = suggestLabels(text, tokens, history);
  const { assignee, reason: assigneeReason } = suggestAssignee(tokens, history);
  reasons.push(...labelReasons);
  if (assigneeReason) reasons.push(assigneeReason);

  // Confidence: strong keyword signals raise it; a history match raises it more.
  let confidence = 50;
  if (reasons.length >= 2) confidence += 15;
  if (assignee) confidence += 15;
  if (labels.length > 0) confidence += 10;
  if (tokens.length < 5) confidence -= 20;
  confidence = Math.max(10, Math.min(95, confidence));

  return {
    priority,
    labels,
    assignee: assignee ? { accountId: assignee.accountId, displayName: assignee.displayName } : null,
    confidence,
    reasons,
    analyzedAt: new Date().toISOString(),
  };
}
