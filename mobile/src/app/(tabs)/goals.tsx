import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Alert, Pressable, View } from 'react-native';
import { SymbolView } from 'expo-symbols';
import { Button, Card, Header, QueryState, Screen, Text, TextInput, s } from '@/components/finance-ui';
import { api, currentMonth, dateLabel, money, palette, parseNumberInput, preview, previewPayment, type Goal, type Snapshot } from '@/lib/flowlary';
import { useGoals } from '@/lib/queries';
import { useMobileLocale } from '@/lib/locale';

const goalColors = ['#4F46E5', '#0F766E', '#2563EB', '#DB2777', '#EA580C', '#16A34A'];
const goalIcons = ['Target', 'Home', 'Car', 'Plane', 'Laptop', 'Heart'];
const iconSymbols = {
  Target: { android: 'target', ios: 'target', web: 'target' },
  Home: { android: 'home', ios: 'house', web: 'home' },
  Car: { android: 'directions_car', ios: 'car', web: 'directions_car' },
  Plane: { android: 'flight', ios: 'airplane', web: 'flight' },
  Laptop: { android: 'laptop', ios: 'laptopcomputer', web: 'laptop' },
  Heart: { android: 'favorite', ios: 'heart', web: 'favorite' },
} as const;
const fieldStyle = { backgroundColor: '#F5F2FA', borderWidth: 1, borderColor: '#DDD7EA', borderRadius: 12, padding: 13, color: palette.ink } as const;

export default function Goals() {
  const { t } = useMobileLocale();
  const query = useGoals();
  const client = useQueryClient();
  const [mode, setMode] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [initialSaved, setInitialSaved] = useState('');
  const [monthlyContribution, setMonthlyContribution] = useState('');
  const [icon, setIcon] = useState('Target');
  const [color, setColor] = useState(goalColors[0]);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const mutation = useMutation({
    mutationFn: async (v: { mode: string; amount: number; name: string; currentSaved: number; monthlyContribution: number; deadline: string; icon: string; color: string }) => {
      if (v.mode === 'new' || v.mode === 'edit') {
        const body = { name: v.name, targetAmount: v.amount, currentSaved: v.currentSaved,
          monthlyContribution: v.monthlyContribution, deadline: v.deadline, icon: v.icon.toLowerCase(), color: v.color };
        if (preview) return { _id: editingId ?? 'demo-' + Date.now(), ...body } as Goal;
        return api<Goal>(v.mode === 'edit' ? '/api/goals/' + editingId : '/api/goals', { method: v.mode === 'edit' ? 'PATCH' : 'POST', body: JSON.stringify(body) });
      }
      if (preview) return null;
      return api<Goal>('/api/goals/' + v.mode + '/contribute', { method: 'POST', body: JSON.stringify({ amount: v.amount }) });
    },
    onSuccess: async (goal, v) => {
      if (preview) {
        client.setQueryData<Goal[]>(['goals'], old => v.mode === 'new' && goal
          ? [...(old ?? []), goal] : old?.map(g => v.mode === 'edit' && goal && g._id === editingId ? goal : g._id === v.mode ? { ...g, currentSaved: g.currentSaved + v.amount } : g));
        if (v.mode !== 'new' && v.mode !== 'edit') client.setQueryData<Snapshot>(['snapshot', currentMonth()], old => old && previewPayment(old, v.amount));
      } else await client.invalidateQueries();
      setMode(null); setAmount(''); setName(''); setInitialSaved(''); setMonthlyContribution(''); setErrors({});
    },
  });
  const deletion = useMutation({
    mutationFn: async (id: string) => { if (!preview) await api('/api/goals/' + id, { method: 'DELETE' }); return id; },
    onSuccess: async id => {
      if (preview) client.setQueryData<Goal[]>(['goals'], old => old?.filter(g => g._id !== id));
      else await client.invalidateQueries();
      setMode(null);
    },
  });
  function editGoal(goal: Goal) {
    setEditingId(goal._id); setMode('edit'); setName(goal.name); setAmount(String(goal.targetAmount));
    setInitialSaved(String(goal.currentSaved)); setMonthlyContribution(String(goal.monthlyContribution ?? 0));
    setIcon(goalIcons.find(i => i.toLowerCase() === goal.icon?.toLowerCase()) ?? 'Target');
    setColor(goal.color ?? goalColors[0]); setErrors({});
  }
  function deleteGoal(goal: Goal) {
    Alert.alert(t('Delete goal?'), goal.name, [{ text: t('Cancel'), style: 'cancel' },
      { text: t('Delete'), style: 'destructive', onPress: () => deletion.mutate(goal._id) }]);
  }

  function estimatedFinish(target: number, saved: number, monthly: number) {
    if (!Number.isFinite(target) || target <= saved) return target > 0 && saved >= target ? new Date() : null;
    if (!Number.isFinite(monthly) || monthly <= 0) return null;
    const finish = new Date();
    finish.setMonth(finish.getMonth() + Math.ceil((target - saved) / monthly));
    return finish;
  }

  function save() {
    const value = parseNumberInput(amount);
    const next: Record<string, string> = {};
    if (mode === 'new' || mode === 'edit') {
      if (!name.trim()) next.name = 'Name is required';
      if (!amount.trim()) next.amount = 'This field is required.';
      else if (!Number.isFinite(value) || value <= 0) next.amount = 'Target amount must be positive';
      if (!initialSaved.trim()) next.initialSaved = 'This field is required.';
      else if (!Number.isFinite(parseNumberInput(initialSaved)) || parseNumberInput(initialSaved) < 0) next.initialSaved = 'Enter a valid amount.';
      if (!monthlyContribution.trim()) next.monthlyContribution = 'This field is required.';
      else if (!Number.isFinite(parseNumberInput(monthlyContribution)) || parseNumberInput(monthlyContribution) < 0) next.monthlyContribution = 'Monthly contribution cannot be negative';
      const finish = estimatedFinish(value, parseNumberInput(initialSaved), parseNumberInput(monthlyContribution));
      if (!finish && !next.monthlyContribution) next.monthlyContribution = 'Add a monthly contribution to estimate the finish date.';
      setErrors(next);
      if (Object.keys(next).length) return;
      if (mode) mutation.mutate({ mode, amount: value, name: name.trim(), currentSaved: parseNumberInput(initialSaved),
        monthlyContribution: parseNumberInput(monthlyContribution), deadline: finish!.toISOString(), icon, color });
      return;
    }
    const goal = query.data?.find(g => g._id === mode);
    if (!amount.trim()) next.amount = 'This field is required.';
    else if (!Number.isFinite(value) || value <= 0 || (goal && value > goal.targetAmount - goal.currentSaved)) next.amount = 'Enter a valid amount within the remaining goal.';
    setErrors(next);
    if (Object.keys(next).length) return;
    if (mode) mutation.mutate({ mode, amount: value, name: '', currentSaved: 0, monthlyContribution: 0, deadline: '', icon: '', color: '' });
  }

  const targetValue = parseNumberInput(amount);
  const savedValue = parseNumberInput(initialSaved);
  const monthlyValue = parseNumberInput(monthlyContribution);
  const finish = mode === 'new' || mode === 'edit' ? estimatedFinish(targetValue, savedValue, monthlyValue) : null;
  const finishText = finish ? finish.toLocaleDateString(undefined, { month: 'long', year: 'numeric' }) : 'Set a monthly contribution';

  return <Screen>
    <Header title="Savings goals" subtitle="Track progress toward your targets." />
    <Button label="+  New goal" onPress={() => { setMode('new'); setErrors({}); setAmount(''); setName(''); setInitialSaved(''); setMonthlyContribution(''); setIcon('Target'); setColor(goalColors[0]); }} />
    {deletion.error && <Text accessibilityRole="alert" style={{ color: '#A02D26' }}>{deletion.error.message}</Text>}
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
          <View style={{ height: 10, backgroundColor: goal.color ?? palette.green, width: (progress * 100) + '%' as `${number}%` }} />
        </View>
        <Text style={s.strong}>{Math.round(progress * 100)}% complete</Text>
        <Button label="Edit goal" onPress={() => editGoal(goal)} />
        <Button label="Delete goal" disabled={deletion.isPending} onPress={() => deleteGoal(goal)} />
        {progress < 1 && <Button label="Add contribution" onPress={() => { setMode(goal._id); setAmount(''); setErrors({}); }} />}
      </Card>;
    })}
    {mode && <Card>
      <Text style={s.heading}>{mode === 'new' ? 'New goal' : mode === 'edit' ? 'Edit goal' : 'Contribution'}</Text>
      {(mode === 'new' || mode === 'edit') && <>
        <GoalField label="Goal Title" placeholder="e.g., New Laptop, Vacation..." value={name} onChange={value => { setName(value); setErrors(old => ({ ...old, name: '' })); }} error={errors.name} />
        <GoalField label="Target (MAD)" placeholder="e.g., 10,000" value={amount} onChange={value => { setAmount(value); setErrors(old => ({ ...old, amount: '' })); }} error={errors.amount} numeric />
        <GoalField label="Initial (MAD)" placeholder="e.g., 1,000" value={initialSaved} onChange={value => { setInitialSaved(value); setErrors(old => ({ ...old, initialSaved: '' })); }} error={errors.initialSaved} numeric />
        <GoalField label="Monthly Plan" placeholder="e.g., 500" value={monthlyContribution} onChange={value => { setMonthlyContribution(value); setErrors(old => ({ ...old, monthlyContribution: '' })); }} error={errors.monthlyContribution} numeric />
        <Text style={s.strong}>Estimated Finish</Text>
        <View style={{ backgroundColor: '#F5F2FA', borderColor: '#DDD7EA', borderWidth: 1, borderRadius: 12, padding: 13 }}>
          <Text style={{ color: finish ? palette.ink : palette.muted }}>{finishText}</Text>
        </View>
        <Text style={s.strong}>Icon</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {goalIcons.map(item => <Pressable key={item} accessibilityRole="button" accessibilityState={{ selected: icon === item }} onPress={() => setIcon(item)}
            style={{ borderWidth: 1, borderColor: icon === item ? color : '#DDD7EA', backgroundColor: icon === item ? '#EEE9F8' : '#F5F2FA', borderRadius: 12, paddingHorizontal: 12, paddingVertical: 9 }}>
            <SymbolView name={iconSymbols[item as keyof typeof iconSymbols]} size={22} tintColor={icon === item ? color : palette.muted} />
          </Pressable>)}
        </View>
        <Text style={s.strong}>Color</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
          {goalColors.map(item => <Pressable key={item} accessibilityRole="button" accessibilityLabel={`Choose color ${item}`} accessibilityState={{ selected: color === item }} onPress={() => setColor(item)}
            style={{ width: 34, height: 34, borderRadius: 17, backgroundColor: item, borderWidth: color === item ? 3 : 1, borderColor: color === item ? palette.ink : palette.line }} />)}
        </View>
      </>}
      {mode !== 'new' && mode !== 'edit' && <GoalField label="Contribution" placeholder="e.g., 500" value={amount} onChange={value => { setAmount(value); setErrors(old => ({ ...old, amount: '' })); }} error={errors.amount} numeric />}
      {mutation.error && <Text accessibilityRole="alert" style={{ color: '#A02D26' }}>{mutation.error.message}</Text>}
      <Button label="Save" disabled={mutation.isPending} onPress={save} />
      <Button label="Cancel" onPress={() => { setMode(null); setErrors({}); }} />
    </Card>}
  </Screen>;
}

function GoalField({ label, placeholder, value, onChange, error, numeric = false }: {
  label: string; placeholder: string; value: string; onChange: (value: string) => void; error?: string; numeric?: boolean;
}) {
  return <View style={{ gap: 6 }}>
    <Text style={s.strong}>{label}</Text>
    <TextInput accessibilityLabel={label} value={value} onChangeText={onChange} keyboardType={numeric ? 'decimal-pad' : 'default'}
      placeholder={placeholder} placeholderTextColor="#9B93A8"
      style={[fieldStyle, error ? { borderColor: '#D88982' } : null]} />
    {!!error && <Text accessibilityRole="alert" style={{ color: '#A02D26', fontSize: 13 }}>{error}</Text>}
  </View>;
}
