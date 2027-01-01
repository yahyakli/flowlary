import { router } from 'expo-router';
import { Text, View } from 'react-native';
import { Button, Card, Header, QueryState, Screen, s } from '@/components/finance-ui';
import { money } from '@/lib/flowlary';
import { useExpenses } from '@/lib/queries';

export default function Activity() {
  const query = useExpenses();
  return <Screen>
    <Header title="Activity" subtitle="Your recorded expenses." />
    <Button label="+  Add expense" onPress={() => router.push('/add-expense')} />
    <Button label="+  Record income" onPress={() => router.push('/add-income')} />
    <Button label="Manage income" onPress={() => router.push('/manage-income')} />
    <QueryState loading={query.isLoading} error={query.error} retry={() => void query.refetch()} />
    {query.data?.length === 0 && <Card><Text style={s.muted}>No expenses yet.</Text></Card>}
    {query.data?.map(item => <Card key={item._id}>
      <View style={s.row}><Text style={[s.strong, { flex: 1 }]}>{item.description}</Text><Text style={s.strong}>{money(item.amount)}</Text></View>
      <Text style={s.muted}>{item.category} · {new Date(item.date).toLocaleDateString('en-US', { timeZone: 'UTC' })}</Text>
    </Card>)}
  </Screen>;
}
