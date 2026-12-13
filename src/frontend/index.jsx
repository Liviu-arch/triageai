import React, { useEffect, useState } from 'react';
import ForgeReconciler, {
  Text,
  Heading,
  Button,
  SectionMessage,
  List,
  ListItem,
  Strong,
  Box,
  Inline,
  useProductContext,
} from '@forge/react';
import { invoke } from '@forge/bridge';

const App = () => {
  const context = useProductContext();
  const issueKey = context?.extension?.issue?.key;
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [message, setMessage] = useState(null);

  const load = async () => {
    if (!issueKey) return;
    setLoading(true);
    try {
      const result = await invoke('getTriage', { issueKey });
      setData(result);
    } catch (err) {
      setMessage({ type: 'error', text: `Could not analyze this issue: ${err.message}` });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [issueKey]);

  const applySuggestion = async () => {
    if (!data?.suggestion) return;
    setApplying(true);
    try {
      await invoke('applyTriage', {
        issueKey,
        priority: data.suggestion.priority,
        labels: data.suggestion.labels,
        assigneeAccountId: data.suggestion.assignee?.accountId || null,
      });
      setMessage({ type: 'success', text: 'Suggestion applied to this issue.' });
      await load();
    } catch (err) {
      setMessage({ type: 'error', text: `Could not apply suggestion: ${err.message}` });
    } finally {
      setApplying(false);
    }
  };

  if (!issueKey) {
    return <Text>Open a Jira issue to see its TriageAI suggestion.</Text>;
  }

  if (loading || !data) {
    return <Text>Analyzing this issue…</Text>;
  }

  const { suggestion, stored, issue } = data;

  return (
    <Box>
      <Heading as="h3">TriageAI</Heading>
      <Text>
        Suggested triage for <Strong>{issue.key}</Strong> — {issue.summary}
      </Text>

      <Text>
        Priority: <Strong>{suggestion.priority}</Strong> (current: {issue.priority || 'unset'})
        {' · '}Confidence: {suggestion.confidence}%
      </Text>

      <Text>
        Labels: {suggestion.labels.length > 0 ? suggestion.labels.join(', ') : 'none suggested'}
        {' · '}Assignee:{' '}
        {suggestion.assignee ? suggestion.assignee.displayName : 'none suggested'}
        {issue.assignee ? ` (current: ${issue.assignee})` : ''}
      </Text>

      <Heading as="h4">Why this suggestion</Heading>
      <List>
        {suggestion.reasons.map((reason, i) => (
          <ListItem key={i}>
            <Text>{reason}</Text>
          </ListItem>
        ))}
      </List>

      {stored && (
        <Text>
          Auto-triaged when this issue was created at {stored.analyzedAt}.
        </Text>
      )}

      {message && (
        <SectionMessage title={message.type === 'error' ? 'Error' : 'Done'} appearance={message.type === 'error' ? 'error' : 'success'}>
          <Text>{message.text}</Text>
        </SectionMessage>
      )}

      <Inline>
        <Button appearance="primary" onClick={applySuggestion} isDisabled={applying}>
          {applying ? 'Applying…' : 'Apply suggestion'}
        </Button>
        <Button onClick={load} isDisabled={loading}>
          Re-analyze
        </Button>
      </Inline>

      <Text>
        TriageAI is transparent: every suggestion lists its reasons. Nothing is
        applied until you click Apply.
      </Text>
    </Box>
  );
};

ForgeReconciler.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
