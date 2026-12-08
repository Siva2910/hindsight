import React, { useEffect, useState } from 'react';
import ForgeReconciler, {
  Text, Stack, Inline, Button, Textfield, TextArea, Lozenge, Heading, Strong, SectionMessage,
} from '@forge/react';
import { invoke } from '@forge/bridge';

const App = () => {
  const [decisions, setDecisions] = useState([]);
  const [stats, setStats] = useState(null);
  const [title, setTitle] = useState('');
  const [reason, setReason] = useState('');
  const [keywords, setKeywords] = useState('');

  const load = () => {
    invoke('getDecisions').then(setDecisions);
    invoke('getStats').then(setStats);
  };
  useEffect(() => { load(); }, []);

  const save = async () => {
    if (!title) return;
    await invoke('addDecision', { title, reason, keywords });
    setTitle(''); setReason(''); setKeywords('');
    load();
  };

  return (
    <Stack space="space.200">
      {stats && (
        <SectionMessage appearance="discovery" title="Hindsight impact">
          <Stack space="space.075">
            <Inline space="space.200">
              <Text><Strong>{stats.warnings}</Strong> of {stats.tickets} new tickets flagged</Text>
              <Text><Strong>{stats.decisions}</Strong> decisions remembered</Text>
            </Inline>
            {stats.top && (
              <Text>Most cited: {stats.top.title} ({stats.top.count}x)</Text>
            )}
          </Stack>
        </SectionMessage>
      )}

      {decisions.length === 0 && (
        <SectionMessage appearance="information" title="No decisions yet">
          <Text>Log your first decision below, or load the demo set to see Hindsight in action.</Text>
        </SectionMessage>
      )}

      <Heading size="small">Team decisions ({decisions.length})</Heading>
      {decisions.map(d => (
        <Stack key={d.id} space="space.050">
          <Inline space="space.100">
            <Lozenge appearance="new">#{d.id}</Lozenge>
            <Lozenge appearance="default">{d.date}</Lozenge>
            {d.source ? <Lozenge appearance="inprogress">{d.source}</Lozenge> : null}
          </Inline>
          <Text><Strong>{d.title}</Strong></Text>
          <Text>{d.reason}</Text>
        </Stack>
      ))}

      <Heading size="small">Log a decision</Heading>
      <Textfield placeholder="What was decided?" value={title} onChange={e => setTitle(e.target.value)} />
      <TextArea placeholder="Why? Alternatives rejected?" value={reason} onChange={e => setReason(e.target.value)} />
      <Textfield placeholder="Keywords, comma separated (redis, cache, memcached)" value={keywords} onChange={e => setKeywords(e.target.value)} />
      <Inline space="space.100">
        <Button appearance="primary" onClick={save}>Save decision</Button>
        <Button onClick={() => invoke('seed').then(load)}>Load demo decisions</Button>
      </Inline>
    </Stack>
  );
};

ForgeReconciler.render(<React.StrictMode><App /></React.StrictMode>);
