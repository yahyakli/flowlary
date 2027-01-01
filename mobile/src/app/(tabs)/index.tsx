import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Button, Card, Header, QueryState, Screen, s } from '@/components/finance-ui';
import { money, monthLabel, palette as p } from '@/lib/flowlary';
import { useSnapshot } from '@/lib/queries';

export default function Overview() {
  const query = useSnapshot();
  const data = query.data;
  const categories = Object.entries(data?.expenseByCategory ?? {}).sort((a, b) => b[1] - a[1]);
  return (
    <Screen>
      <Header title="Your overview" subtitle={data ? monthLabel(data.month) : 'Monthly summary'} />
      <QueryState loading={query.isLoading} error={query.error} retry={() => void query.refetch()} />
      {data && <>
        <View style={styles.hero}>
          <Text style={styles.heroLabel}>Available balance</Text>
          <Text style={styles.balance} adjustsFontSizeToFit numberOfLines={1}>{money(data.availableBalance ?? data.netBalance)}</Text>
          <Text style={styles.heroNote}>Includes {money(data.openingBalance ?? 0)} carried from earlier months</Text>
          <View style={styles.heroRule} />
          <View style={s.row}>
            <View style={styles.metric}><Text style={styles.heroLabel}>Income</Text><Text style={styles.metricValue}>{money(data.totalIncome)}</Text></View>
            <View style={styles.metric}><Text style={styles.heroLabel}>Expenses</Text><Text style={styles.metricValue}>{money(data.totalExpenses)}</Text></View>
          </View>
        </View>
        <Button label="+  Add expense" onPress={() => router.push('/add-expense')} />
        <Button label="+  Record income" onPress={() => router.push('/add-income')} />
        <Pressable accessibilityRole="button" onPress={() => router.push('/salary')} style={s.card}>
          <View style={s.row}><Text style={s.strong}>Salary setup</Text><Text style={s.strong}>→</Text></View>
        </Pressable>
        <Card>
          <Text style={s.heading}>Spending breakdown</Text>
          {categories.length === 0 && <Text style={s.muted}>No spending recorded this month.</Text>}
          {categories.map(([name, amount]) => {
            const fraction = data.totalExpenses > 0 ? Math.min(1, Math.max(0, amount / data.totalExpenses)) : 0;
            return <View key={name} style={styles.category}>
              <View style={s.row}><Text style={s.text}>{name}</Text><Text style={s.strong}>{money(amount)}</Text></View>
              <View style={styles.track}><View style={[styles.fill, { width: (fraction * 100) + '%' as `${number}%` }]} /></View>
            </View>;
          })}
        </Card>
        <Pressable accessibilityRole="button" onPress={() => router.push('/activity')} style={s.card}>
          <View style={s.row}><Text style={s.strong}>View activity</Text><Text style={s.strong}>→</Text></View>
        </Pressable>
      </>}
    </Screen>
  );
}
const styles = StyleSheet.create({
  hero: { backgroundColor: p.deep, borderRadius: 26, padding: 23, gap: 7 },
  heroLabel: { color: '#D1E1CF', fontSize: 14 },
  balance: { color: p.white, fontSize: 40, fontWeight: '700', letterSpacing: -1.5 },
  heroNote: { color: '#D1E1CF', fontSize: 13 },
  heroRule: { height: 1, backgroundColor: '#46715A', marginVertical: 12 },
  metric: { flex: 1, gap: 5 },
  metricValue: { color: p.white, fontSize: 19, fontWeight: '700' },
  category: { gap: 8, marginTop: 4 },
  track: { height: 8, borderRadius: 8, backgroundColor: '#E8EDDF', overflow: 'hidden' },
  fill: { height: 8, borderRadius: 8, backgroundColor: p.green },
});
