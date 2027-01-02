import { T, useLocale } from "@/components/locale-provider";
import { MoneyText } from "@/components/money-text";
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, CartesianGrid, LineChart, Line, XAxis, YAxis, BarChart, Bar } from 'recharts'
import { formatCurrency } from '@/lib/utils/currency'

export function CategoryBreakdownChart({ data }: { data: Array<{ name: string; value: number; color: string }> }) {
  const { t } = useLocale();
  if (!data.length) {
    return (
      <div className="flex h-[280px] items-center justify-center rounded-3xl border border-dashed border-slate-300 bg-slate-50/60 text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-900/40"><T>
        No category data yet.
      </T></div>
    )
  }

  return (
    <div className="w-full space-y-4">
      <div className="h-[280px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie data={data.map(entry => ({ ...entry, name: t(entry.name) }))} dataKey="value" nameKey="name" innerRadius="35%" outerRadius="48%" paddingAngle={3}>
            {data.map((entry) => (
              <Cell key={entry.name} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip formatter={(value: any) => <MoneyText value={formatCurrency(Number(value ?? 0))} />} />
        </PieChart>
      </ResponsiveContainer>
      </div>
      <ul className="space-y-2" aria-label={t("Category breakdown")}>
        {data.map(entry => (
          <li key={entry.name} className="flex items-center gap-3 rounded-xl bg-slate-50 px-3 py-2 text-sm dark:bg-slate-800/60">
            <span className="size-3 shrink-0 rounded-full" style={{ backgroundColor: entry.color }} />
            <span className="min-w-0 flex-1 text-slate-700 dark:text-slate-200">{t(entry.name)}</span>
            <span className="shrink-0 font-semibold"><MoneyText value={formatCurrency(entry.value)} /></span>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function MonthlyTrendChart({ data }: { data: Array<{ month: string; totalIncome: number; totalExpenses: number; netBalance: number }> }) {
  const { t, locale } = useLocale();
  if (!data.length) {
    return (
      <div className="flex h-[280px] items-center justify-center rounded-3xl border border-dashed border-slate-300 bg-slate-50/60 text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-900/40"><T>
        No trend data yet.
      </T></div>
    )
  }

  return (
    <div className="h-[280px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
          <XAxis dataKey="month" tickLine={false} axisLine={false}
            tickFormatter={value => /^\d{4}-\d{2}$/.test(value)
              ? new Intl.DateTimeFormat(locale, { month: "short", timeZone: "UTC" }).format(new Date(value + "-15T12:00:00Z"))
              : value} />
          <YAxis width={42} tick={{ fontSize: 10 }} tickLine={false} axisLine={false} />
          <Tooltip formatter={(value: any) => <MoneyText value={formatCurrency(Number(value ?? 0))} />} />
          <Bar dataKey="totalIncome" name={t("Total Income")} fill="#f97316" radius={[8, 8, 0, 0]} />
          <Bar dataKey="totalExpenses" name={t("Total Expenses")} fill="#8b5cf6" radius={[8, 8, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
