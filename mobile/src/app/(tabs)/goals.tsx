import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { View } from 'react-native';
import { Button, Card, Header, QueryState, Screen, Text, TextInput, s } from '@/components/finance-ui';
import { api, currentMonth, dateLabel, money, palette, parseNumberInput, preview, previewPayment, type Goal, type Snapshot } from '@/lib/flowlary';
import { useGoals } from '@/lib/queries';
import { useMobileLocale } from '@/lib/locale';

export default function Goals() {
  useMobileLocale();
  const query = useGoals();
  const client = useQueryClient();
  const [mode, setMode] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [deadline, setDeadline] = useState('');
  const [error, setError] = useState('');
  const mutation = useMutation({
    mutationFn: async (v: { mode: string; amount: number; name: string; deadline: string }) => {
      if (v.mode === 'new') {
        const body = { name: v.name, targetAmount: v.amount, currentSaved: 0, deadline: v.deadline };
        if (preview) return { _id: 'demo-' + Date.now(), ...body } as Goal;
        return api<Goal>('/api/goals', { method: 'POST', body: JSON.stringify(body) });
      }
      if (preview) return null;
      return api<Goal>('/api/goals/' + v.mode + '/contribute', { method: 'POST', body: JSON.stringify({ amount: v.amount }) });
    },
    onSuccess: async (goal, v) => {
      if (preview) {
        client.setQueryData<Goal[]>(['goals'], old => v.mode === 'new' && goal
          ? [...(old ?? []), goal] : old?.map(g => g._id === v.mode ? { ...g, currentSaved: g.currentSaved + v.amount } : g));
        if (v.mode !== 'new') client.setQueryData<Snapshot>(['snapshot', currentMonth()], old => old && previewPayment(old, v.amount));
      }
      else await client.invalidateQueries();
      setMode(null); setAmount(''); setName(''); setDeadline(''); setError('');
    },
  });
  function save() {
    const value = parseNumberInput(amount);
    const goal = query.data?.find(g => g._id === mode);
    if (!Number.isFinite(value) || value <= 0 || (goal && value > goal.targetAmount - goal.currentSaved)
      || (mode === 'new' && (!name.trim() || !/^\d{4}-\d{2}-\d{2}$/.test(deadline) || !Number.isFinite(Date.parse(deadline))))) {
      setError('Check the amount, goal name and deadline.'); return;
    }
    if (mode) { setError(''); mutation.mutate({ mode, amount: value, name: name.trim(), deadline }); }
  }
  return <Screen>
    <Header title="Savings goals" subtitle="Track progress toward your targets." />
    <Button label="+  New goal" onPress={() => { setMode('new'); setError(''); setAmount(''); }} />
    <QueryState loading={query.isLoading} error={query.error} retry={() => void query.refetch()} />
    {query.data?.length === 0 && <Card><Text style={s.muted}>No savings goals yet.</Text></Card>}
    {query.data?.map(goal => {
      const progress = goal.targetAmount > 0 ? Math.min(1, Math.max(0, goal.currentSaved / goal.targetAmount)) : 0;
      return <Card key={goal._id}>
        <Text style={s.heading}>{goal.name}</Text>
        <Text style={s.muted}>{money(goal.currentSaved)} of {money(goal.targetAmount)}</Text>
        <Text style={s.text}>{money(Math.max(0, goal.targetAmount - goal.currentSaved))} remaining to reach your target</Text>
        {goal.deadline && <Text style={s.muted}>{'Target date'} · {dateLabel(goal.deadline)}</Text>}
        <View style={{ height: 10, borderRadius: 10, overflow: 'hidden', backgroundColor: palette.line }}>
          <View style={{ height: 10, backgroundColor: palette.green, width: (progress * 100) + '%' as `${number}%` }} />
        </View>
        <Text style={s.strong}>{Math.round(progress * 100)}% complete</Text>
        {progress < 1 && <Button label="Add contribution" onPress={() => { setMode(goal._id); setAmount(''); setError(''); }} />}
      </Card>;
    })}
    {mode && <Card><Text style={s.heading}>{mode === 'new' ? 'New goal' : 'Contribution'}</Text>
      {mode === 'new' && <>
        <TextInput style={input} value={name} onChangeText={setName} placeholder="Goal name" />
        <TextInput style={input} value={deadline} onChangeText={setDeadline} placeholder="Deadline YYYY-MM-DD" />
      </>}
      <TextInput style={input} value={amount} onChangeText={setAmount} placeholder={mode === 'new' ? 'Target amount' : 'Amount'} keyboardType="decimal-pad" />
      <Button label="Save" disabled={mutation.isPending} onPress={save} />
      <Button label="Cancel" onPress={() => setMode(null)} />
    </Card>}
    {(error || mutation.error) && <Text accessibilityRole="alert">{error || mutation.error?.message}</Text>}
  </Screen>;
}
const input = { borderWidth: 1, borderColor: palette.line, borderRadius: 12, padding: 12, color: palette.ink };
