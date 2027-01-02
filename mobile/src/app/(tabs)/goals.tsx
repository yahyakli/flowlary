import { Alert, View } from 'react-native';
import { router, type Href } from 'expo-router';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Button, Card, Header, QueryState, Screen, Text, s } from '@/components/finance-ui';
import { api, dateLabel, money, palette, preview, type Goal } from '@/lib/flowlary';
import { useGoals } from '@/lib/queries';
import { useMobileLocale } from '@/lib/locale';

export default function Goals() {
  const query = useGoals();
  const client = useQueryClient();
  const { t } = useMobileLocale();
  const deletion = useMutation({
    mutationFn: async (id: string) => { if (!preview) await api('/api/goals/' + id, { method: 'DELETE' }); return id; },
    onSuccess: async id => {
      if (preview) client.setQueryData<Goal[]>(['goals'], old => old?.filter(g => g._id !== id));
      else await client.invalidateQueries();
    },
  });
  function remove(goal: Goal) {
    Alert.alert(t('Delete goal?'), goal.name, [{ text: t('Cancel'), style: 'cancel' },
      { text: t('Delete'), style: 'destructive', onPress: () => deletion.mutate(goal._id) }]);
  }
  return <Screen>
    <Header title="Savings goals" subtitle="Track progress toward your targets." />
    <Button label="+  New goal" onPress={() => router.push('/goal-setup' as Href)} />
    <QueryState loading={query.isLoading} error={query.error} retry={() => void query.refetch()} />
    {deletion.error && <Text accessibilityRole="alert" style={{ color: '#A02D26' }}>{deletion.error.message}</Text>}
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
        <Button label="Edit goal" onPress={() => router.push({ pathname: '/goal-setup', params: { id: goal._id } } as unknown as Href)} />
        <Button label="Delete goal" disabled={deletion.isPending} onPress={() => remove(goal)} />
        {progress < 1 && <Button label="Add contribution" variant="secondary" onPress={() => router.push({ pathname: '/goal-setup', params: { id: goal._id, action: 'contribute' } } as unknown as Href)} />}
      </Card>;
    })}
  </Screen>;
}
