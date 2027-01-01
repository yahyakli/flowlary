import { useQuery } from '@tanstack/react-query';
import { Card, Header, QueryState, Screen, Text, s } from '@/components/finance-ui';
import { api, currentMonth, money, monthLabel, preview } from '@/lib/flowlary';
import { useMobileLocale } from '@/lib/locale';
type Point = { month: string; totalIncome: number; totalExpenses: number; netBalance: number };
export default function History() {
  useMobileLocale();
  const query = useQuery({ queryKey: ['trend'], queryFn: () => api<Point[]>('/api/dashboard/trend?months=6'),
    initialData: preview ? [{ month: currentMonth(), totalIncome: 4200, totalExpenses: 1850, netBalance: 2350 }] : undefined, enabled: !preview });
  return <Screen><Header title="Monthly history" subtitle="Recorded income and spending over six months." />
    <QueryState loading={query.isLoading} error={query.error} retry={() => void query.refetch()} />
    {(query.data?.length ?? 0) > 0 && <Card><Text style={s.heading}>Six month totals</Text>
      <Text style={s.text}>Income · {money(query.data!.reduce((sum, row) => sum + row.totalIncome, 0))}</Text>
      <Text style={s.text}>Expenses · {money(query.data!.reduce((sum, row) => sum + row.totalExpenses, 0))}</Text>
      <Text style={s.strong}>Net flow · {money(query.data!.reduce((sum, row) => sum + row.netBalance, 0))}</Text>
      <Text style={s.muted}>Net flow compares this period’s income with expenses. Your carried available balance is shown in Overview.</Text>
    </Card>}
    {[...(query.data ?? [])].reverse().map(row => <Card key={row.month}><Text style={s.heading}>{monthLabel(row.month)}</Text>
      <Text style={s.text}>Income · {money(row.totalIncome)}</Text>
      <Text style={s.text}>Expenses · {money(row.totalExpenses)}</Text>
      <Text style={s.strong}>Net flow · {money(row.netBalance)}</Text>
      <Text style={s.muted}>{row.totalIncome > 0 ? `${Math.round((row.netBalance / row.totalIncome) * 100)}% of income remained after recorded spending` : 'No income was recorded for this month'}</Text>
    </Card>)}
  </Screen>;
}
