import { useQuery } from '@tanstack/react-query';
import { Text } from 'react-native';
import { Card, Header, QueryState, Screen, s } from '@/components/finance-ui';
import { api, currentMonth, money, monthLabel, preview } from '@/lib/flowlary';
type Point = { month: string; totalIncome: number; totalExpenses: number; netBalance: number };
export default function History() {
  const query = useQuery({ queryKey: ['trend'], queryFn: () => api<Point[]>('/api/dashboard/trend?months=6'),
    initialData: preview ? [{ month: currentMonth(), totalIncome: 4200, totalExpenses: 1850, netBalance: 2350 }] : undefined, enabled: !preview });
  return <Screen><Header title="Monthly history" subtitle="Recorded income and spending over six months." />
    <QueryState loading={query.isLoading} error={query.error} retry={() => void query.refetch()} />
    {[...(query.data ?? [])].reverse().map(row => <Card key={row.month}><Text style={s.heading}>{monthLabel(row.month)}</Text>
      <Text style={s.text}>Income · {money(row.totalIncome)}</Text>
      <Text style={s.text}>Expenses · {money(row.totalExpenses)}</Text>
      <Text style={s.strong}>Net flow · {money(row.netBalance)}</Text>
    </Card>)}
  </Screen>;
}
