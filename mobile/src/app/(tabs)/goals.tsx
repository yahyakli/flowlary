import { Text, View } from 'react-native';
import { Card, Header, QueryState, Screen, s } from '@/components/finance-ui';
import { money, palette } from '@/lib/flowlary';
import { useGoals } from '@/lib/queries';

export default function Goals() {
  const query = useGoals();
  return <Screen>
    <Header title="Savings goals" subtitle="Track progress toward your targets." />
    <QueryState loading={query.isLoading} error={query.error} retry={() => void query.refetch()} />
    {query.data?.length === 0 && <Card><Text style={s.muted}>No savings goals yet.</Text></Card>}
    {query.data?.map(goal => {
      const progress = goal.targetAmount > 0 ? Math.min(1, Math.max(0, goal.currentSaved / goal.targetAmount)) : 0;
      return <Card key={goal._id}>
        <Text style={s.heading}>{goal.name}</Text>
        <Text style={s.muted}>{money(goal.currentSaved)} of {money(goal.targetAmount)}</Text>
        <View style={{ height: 10, borderRadius: 10, overflow: 'hidden', backgroundColor: palette.line }}>
          <View style={{ height: 10, backgroundColor: palette.green, width: (progress * 100) + '%' as `${number}%` }} />
        </View>
        <Text style={s.strong}>{Math.round(progress * 100)}% complete</Text>
      </Card>;
    })}
  </Screen>;
}
