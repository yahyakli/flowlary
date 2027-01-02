import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Button, Card, QueryState, Screen, Text, TextInput, s } from '@/components/finance-ui';
import { api, palette, parseNumberInput, preview, type Goal } from '@/lib/flowlary';

const colors = ['#4F46E5', '#0F766E', '#2563EB', '#DB2777', '#EA580C', '#16A34A'];
const icons = [
  { id: 'target', name: { android: 'target', ios: 'target', web: 'target' } },
  { id: 'home', name: { android: 'home', ios: 'house', web: 'home' } },
  { id: 'car', name: { android: 'directions_car', ios: 'car', web: 'directions_car' } },
  { id: 'plane', name: { android: 'flight', ios: 'airplane', web: 'flight' } },
  { id: 'laptop', name: { android: 'laptop', ios: 'laptopcomputer', web: 'laptop' } },
  { id: 'heart', name: { android: 'favorite', ios: 'heart', web: 'favorite' } },
] as const;

export default function GoalSetup() {
  const { id, action } = useLocalSearchParams<{ id?: string; action?: string }>();
  const client = useQueryClient();
  const goal = useQuery({ queryKey: ['goal-detail', id], enabled: !!id, queryFn: async () => {
    const item = preview ? client.getQueryData<Goal[]>(['goals'])?.find(g => g._id === id) : await api<Goal>('/api/goals/' + id);
    if (!item) throw new Error('Goal not found.');
    return item;
  }});
  if (id && !goal.data) return <Screen><QueryState loading={goal.isLoading} error={goal.error} retry={() => void goal.refetch()} /></Screen>;
  return <GoalForm key={id ?? 'new'} id={id} action={action} goal={goal.data} />;
}

function GoalForm({ id, action, goal }: { id?: string; action?: string; goal?: Goal }) {
  const client = useQueryClient();
  const [name, setName] = useState(goal?.name ?? '');
  const [target, setTarget] = useState(goal ? String(goal.targetAmount) : '');
  const [saved, setSaved] = useState(String(goal?.currentSaved ?? 0));
  const [monthly, setMonthly] = useState(String(goal?.monthlyContribution ?? ''));
  const [icon, setIcon] = useState(goal?.icon ?? 'target');
  const [color, setColor] = useState(goal?.color ?? colors[0]);
  const [error, setError] = useState('');
  const contributing = action === 'contribute';
  const remaining = parseNumberInput(target) - parseNumberInput(saved);
  const months = Math.ceil(remaining / parseNumberInput(monthly));
  const finish = new Date();
  if (Number.isFinite(months) && months > 0 && months <= 1200) finish.setMonth(finish.getMonth() + months);
  const mutation = useMutation({ mutationFn: async (value: number) => {
    const body = { name: name.trim(), targetAmount: parseNumberInput(target), currentSaved: parseNumberInput(saved),
      monthlyContribution: parseNumberInput(monthly), icon, color, deadline: remaining <= 0 ? new Date().toISOString() : finish.toISOString() };
    if (preview) {
      client.setQueryData<Goal[]>(['goals'], old => contributing ? old?.map(g => g._id === id ? { ...g, currentSaved: g.currentSaved + value } : g)
        : id ? old?.map(g => g._id === id ? { ...g, ...body } : g) : [...(old ?? []), { _id: 'demo-' + Date.now(), ...body }]);
      return;
    }
    await api(contributing ? '/api/goals/' + id + '/contribute' : id ? '/api/goals/' + id : '/api/goals', {
      method: contributing || !id ? 'POST' : 'PATCH', body: JSON.stringify(contributing ? { amount: value } : body),
    });
  }, onSuccess: async () => {
    if (!preview) await client.invalidateQueries();
    router.back();
  }});
  const [contribution, setContribution] = useState('');
  function save() {
    const value = parseNumberInput(contribution);
    if (contributing ? !Number.isFinite(value) || value <= 0 || value > remaining
      : !name.trim() || !Number.isFinite(parseNumberInput(target)) || parseNumberInput(target) <= 0 || !Number.isFinite(parseNumberInput(saved)) || parseNumberInput(saved) < 0 || !Number.isFinite(parseNumberInput(monthly)) || parseNumberInput(monthly) < 0 || (remaining > 0 && (months <= 0 || months > 1200))) {
      setError('Check the amount, goal name and deadline.'); return;
    }
    setError(''); mutation.mutate(value);
  }
  return <Screen><Card>
    <Text style={s.heading}>{contributing ? 'Contribution' : id ? 'Edit goal' : 'New goal'}</Text>
    {contributing ? <Field label="Contribution" value={contribution} change={setContribution} numeric /> : <>
      <Field label="Goal Title" value={name} change={setName} placeholder="e.g., New Laptop, Vacation..." />
      <Field label="Target (MAD)" value={target} change={setTarget} numeric />
      <Field label="Initial (MAD)" value={saved} change={setSaved} numeric />
      <Field label="Monthly Plan" value={monthly} change={setMonthly} numeric />
      <Text style={s.strong}>Estimated Finish</Text><Text style={s.muted}>{remaining <= 0 || (Number.isFinite(months) && months > 0 && months <= 1200) ? finish.toLocaleDateString(undefined, { month: 'long', year: 'numeric' }) : 'Set a monthly contribution'}</Text>
      <Text style={s.strong}>Icon</Text><View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {icons.map(item => <Pressable key={item.id} accessibilityRole="button" accessibilityLabel={item.id} accessibilityState={{ selected: icon === item.id }} onPress={() => setIcon(item.id)}
          style={{ padding: 12, borderRadius: 12, backgroundColor: icon === item.id ? '#E5E0F4' : '#F5F2FA' }}><SymbolView name={item.name} size={22} tintColor={icon === item.id ? color : palette.muted} /></Pressable>)}
      </View>
      <Text style={s.strong}>Color</Text><View style={{ flexDirection: 'row', gap: 10, flexWrap: 'wrap' }}>
        {colors.map(c => <Pressable key={c} accessibilityRole="button" accessibilityLabel={c} accessibilityState={{ selected: c === color }} onPress={() => setColor(c)} style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: c, borderWidth: c === color ? 3 : 0, borderColor: palette.ink }} />)}
      </View>
    </>}
    {(error || mutation.error) && <Text accessibilityRole="alert" style={{ color: '#A02D26' }}>{error || mutation.error?.message}</Text>}
    <Button label="Save" disabled={mutation.isPending} onPress={save} /><Button label="Cancel" onPress={() => router.back()} />
  </Card></Screen>;
}

function Field({ label, value, change, numeric = false, placeholder = '0.00' }: { label: string; value: string; change: (v: string) => void; numeric?: boolean; placeholder?: string }) {
  return <View style={{ gap: 6 }}><Text style={s.strong}>{label}</Text><TextInput accessibilityLabel={label} value={value} onChangeText={change} placeholder={placeholder}
    placeholderTextColor={palette.muted} keyboardType={numeric ? 'decimal-pad' : 'default'} style={{ backgroundColor: '#F5F2FA', borderColor: '#DDD7EA', borderWidth: 1, borderRadius: 12, padding: 13, color: palette.ink }} /></View>;
}
