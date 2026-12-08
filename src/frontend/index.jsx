import React, { useEffect, useState } from 'react';
import ForgeReconciler, { Text, Stack, Button, Textfield, TextArea, Lozenge, Heading } from '@forge/react';
import { invoke } from '@forge/bridge';

const App = () => {
  const [decisions, setDecisions] = useState([]);
  const [title, setTitle] = useState('');
  const [reason, setReason] = useState('');
  const [keywords, setKeywords] = useState('');

  const load = () => invoke('getDecisions').then(setDecisions);
  useEffect(() => { load(); }, []);

  const save = async () => {
    if (!title) return;
    await invoke('addDecision', { title, reason, keywords });
    setTitle(''); setReason(''); setKeywords('');
    load();
  };

  return (
    <Stack space="space.150">
      <Heading size="small">Log a decision</Heading>
      <Textfield placeholder="What was decided?" value={title} onChange={e => setTitle(e.target.value)} />
      <TextArea placeholder="Why? Alternatives rejected?" value={reason} onChange={e => setReason(e.target.value)} />
      <Textfield placeholder="Keywords, comma separated (redis, cache)" value={keywords} onChange={e => setKeywords(e.target.value)} />
      <Button appearance="primary" onClick={save}>Save decision</Button>
      <Button onClick={() => invoke('seed').then(load)}>Load demo decisions</Button>
      <Heading size="small">Team decisions ({decisions.length})</Heading>
      {decisions.map(d => (
        <Stack key={d.id} space="space.050">
          <Text><Lozenge appearance="inprogress">#{d.id}</Lozenge> {d.title}</Text>
          <Text>{d.reason} ({d.date})</Text>
        </Stack>
      ))}
    </Stack>
  );
};

ForgeReconciler.render(<React.StrictMode><App /></React.StrictMode>);
