import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { Pressable, StyleSheet, View } from 'react-native';
import { useState } from 'react';
import { Button, Card, Header, QueryState, Screen, Text, s } from '@/components/finance-ui';
import { currentMonth, money, monthLabel, palette as p } from '@/lib/flowlary';
import { useSnapshot } from '@/lib/queries';
import { useMobileLocale } from '@/lib/locale';

function shiftMonth(month: string, offset: number) {
  const date = new Date(month + '-01T12:00:00Z');
  date.setUTCMonth(date.getUTCMonth() + offset);
  return date.toISOString().slice(0, 7);
}

export default function Overview() {
  const { t } = useMobileLocale();
  const [selectedMonth, setSelectedMonth] = useState(currentMonth);
  const query = useSnapshot(selectedMonth);
  const data = query.data;
  const categories = Object.entries(data?.expenseByCategory ?? {}).sort((a, b) => b[1] - a[1]);
  return (
    <Screen>
      <Header title="Your overview" subtitle={t('Review by month')} />
      <View style={styles.monthPicker}>
        <Pressable accessibilityRole="button" accessibilityLabel={t('Previous month')} onPress={() => setSelectedMonth(month => shiftMonth(month, -1))} style={styles.monthArrow}>
          <SymbolView name={{ android: 'chevron_left', ios: 'chevron.left', web: 'chevron_left' }} size={21} tintColor={p.green} />
        </Pressable>
        <Text accessibilityLiveRegion="polite" style={styles.monthText}>{monthLabel(selectedMonth)}</Text>
        <Pressable accessibilityRole="button" accessibilityLabel={t('Next month')} disabled={selectedMonth >= currentMonth()} onPress={() => setSelectedMonth(month => shiftMonth(month, 1))} style={[styles.monthArrow, selectedMonth >= currentMonth() && styles.monthArrowDisabled]}>
          <SymbolView name={{ android: 'chevron_right', ios: 'chevron.right', web: 'chevron_right' }} size={21} tintColor={selectedMonth >= currentMonth() ? p.muted : p.green} />
        </Pressable>
      </View>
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
          <View style={styles.insightRow}>
            <View style={styles.insight}><Text style={styles.heroLabel}>Monthly net</Text><Text style={styles.insightValue}>{money(data.availableBalance ?? data.netBalance)}</Text></View>
            <View style={styles.insight}><Text style={styles.heroLabel}>Saved from income</Text><Text style={styles.insightValue}>{Math.round((data.savingsRate ?? 0) * 100)}%</Text></View>
          </View>
        </View>
        <Button label="+  Add expense" onPress={() => router.push('/add-expense')} />
        <Button label="+  Record income" onPress={() => router.push('/add-income')} />
        <Pressable accessibilityRole="button" onPress={() => router.push('/salary')} style={s.card}>
          <View style={s.row}><Text style={[s.strong, { flex: 1 }]}>{'Salary setup'}</Text><SymbolView name={{ android: 'chevron_right', ios: 'chevron.right', web: 'chevron_right' }} size={20} tintColor={p.muted} /></View>
        </Pressable>
        <Card>
          <View style={s.row}><Text style={[s.heading, { flex: 1 }]}>{'Spending breakdown'}</Text><Text style={[s.muted, { textAlign: 'right' }]}>{money(data.totalExpenses)} {'total'}</Text></View>
          {categories.length === 0 && <Text style={s.muted}>No spending recorded this month.</Text>}
          {categories.map(([name, amount]) => {
            const fraction = data.totalExpenses > 0 ? Math.min(1, Math.max(0, amount / data.totalExpenses)) : 0;
            return <View key={name} style={styles.category}>
              <View style={s.row}><Text numberOfLines={2} style={[s.text, { flex: 1 }]}>{name}</Text><Text style={[s.strong, { flexShrink: 0 }]}>{money(amount)}</Text></View>
              <View style={styles.track}><View style={[styles.fill, { width: (fraction * 100) + '%' as `${number}%` }]} /></View>
            </View>;
          })}
        </Card>
      </>}
        <Pressable accessibilityRole="button" onPress={() => router.push('/activity')} style={s.card}>
          <View style={s.row}><Text style={[s.strong, { flex: 1 }]}>{'View activity'}</Text><SymbolView name={{ android: 'chevron_right', ios: 'chevron.right', web: 'chevron_right' }} size={20} tintColor={p.muted} /></View>
        </Pressable>
        <Card>
          <View style={s.row}>
            <View style={styles.aiIcon}><SymbolView name={{ android: 'auto_awesome', ios: 'sparkles', web: 'auto_awesome' }} size={22} tintColor={p.green} /></View>
            <View style={{ flex: 1, gap: 3 }}><Text style={s.heading}>Ask Flowlary</Text><Text style={s.muted}>Explore your recorded finances.</Text></View>
          </View>
          <Button label="AI insights and chat" onPress={() => router.push('/copilot')} />
        </Card>
    </Screen>
  );
}
const styles = StyleSheet.create({
  aiIcon: { width: 44, height: 44, borderRadius: 14, backgroundColor: '#E0EACB', alignItems: 'center', justifyContent: 'center' },
  monthPicker: { minHeight: 52, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 4 },
  monthArrow: { width: 42, height: 42, alignItems: 'center', justifyContent: 'center', borderRadius: 13, borderWidth: 1, borderColor: p.line, backgroundColor: p.white },
  monthArrowDisabled: { opacity: 0.45 },
  monthText: { flex: 1, textAlign: 'center', color: p.ink, fontSize: 17, fontWeight: '700' },
  hero: { backgroundColor: p.deep, borderRadius: 26, padding: 23, gap: 7 },
  heroLabel: { color: '#D1E1CF', fontSize: 14 },
  balance: { color: p.white, fontSize: 40, fontWeight: '700', letterSpacing: -1.5 },
  heroNote: { color: '#D1E1CF', fontSize: 13 },
  heroRule: { height: 1, backgroundColor: '#46715A', marginVertical: 12 },
  metric: { flex: 1, gap: 5 },
  metricValue: { color: p.white, fontSize: 19, fontWeight: '700' },
  insightRow: { flexDirection: 'row', gap: 10, marginTop: 8 },
  insight: { flex: 1, backgroundColor: '#24583F', borderRadius: 16, padding: 12, gap: 5 },
  insightValue: { color: p.white, fontSize: 16, fontWeight: '700' },
  category: { gap: 8, marginTop: 4 },
  track: { height: 8, borderRadius: 8, backgroundColor: '#E8EDDF', overflow: 'hidden' },
  fill: { height: 8, borderRadius: 8, backgroundColor: p.green },
});
