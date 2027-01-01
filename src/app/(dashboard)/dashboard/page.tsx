"use client";

import { MoneyText } from "@/components/money-text";
import { T, useLocale } from "@/components/locale-provider";
import { localeTags, type Locale } from "@/lib/i18n/locale";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import dynamic from "next/dynamic";
import { AddIncomeDialog } from "@/components/dashboard/AddIncomeDialog";
import { ManageIncomeDialog } from "@/components/dashboard/ManageIncomeDialog";
import { SetSalaryDialog } from "@/components/dashboard/SetSalaryDialog";
import { Skeleton } from "@/components/ui/skeleton";
import { formatCurrency } from "@/lib/utils/currency";

const ChartLoading = () => <Skeleton className="h-[280px] rounded-3xl" />;
const CategoryBreakdownChart = dynamic(() => import("@/components/dashboard/DashboardCharts").then(m => m.CategoryBreakdownChart), { ssr: false, loading: ChartLoading });
const MonthlyTrendChart = dynamic(() => import("@/components/dashboard/DashboardCharts").then(m => m.MonthlyTrendChart), { ssr: false, loading: ChartLoading });
const AIChatPanel = dynamic(() => import("@/components/dashboard/AIChatPanel").then(m => m.AIChatPanel), { ssr: false, loading: () => <Skeleton className="h-64 rounded-3xl" /> });
const BudgetStatus = dynamic(() => import("@/components/dashboard/BudgetStatus").then(m => m.BudgetStatus), { ssr: false, loading: () => <Skeleton className="h-24 rounded-3xl" /> });

function ViewportSection({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    if (!ref.current || typeof IntersectionObserver === "undefined") { setVisible(true); return; }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setVisible(true); observer.disconnect(); }
    }, { rootMargin: "400px" });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  return <div ref={ref}>{visible ? children : <div className="h-16" aria-hidden="true" />}</div>;
}

interface DashboardSummary {
  month: string;
  totalIncome: number;
  totalExpenses: number;
  netBalance: number;
  openingBalance?: number;
  availableBalance?: number;
  expenseByCategory: Record<string, number>;
  savingsRate: number;
}

interface TrendPoint {
  month: string;
  totalIncome: number;
  totalExpenses: number;
  netBalance: number;
}

interface MonthlyPlan {
  expectedIncome: number;
  debtPayments: number;
  goalContributions: number;
}

function monthOptions(locale: Locale = "en") {
  const now = new Date();
  const options: string[] = [];
  for (let i = 0; i < 12; i += 1) {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - i, 1));
    const value = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
    const label = d.toLocaleDateString(localeTags[locale], { timeZone: "UTC", month: "short", year: "numeric" });
    options.push(`${value}:${label}`);
  }
  return options;
}

function DashboardPage() {
  const { locale } = useLocale();
  const [revision, setRevision] = useState(0);
  const [selectedMonth, setSelectedMonth] = useState(() => {
    const now = new Date();
    return `${now.getUTCFullYear()}-${String(now.getUTCMonth() + 1).padStart(2, "0")}`;
  });
  const [loadedSummary, setSummary] = useState<DashboardSummary | null>(null);
  const summary = loadedSummary?.month === selectedMonth ? loadedSummary : null;
  const [trend, setTrend] = useState<TrendPoint[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [planError, setPlanError] = useState(false);
  const [trendError, setTrendError] = useState(false);
  const [monthlyPlan, setMonthlyPlan] = useState<MonthlyPlan>({
    expectedIncome: 0,
    debtPayments: 0,
    goalContributions: 0,
  });

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);
    void fetch(`/api/dashboard?month=${selectedMonth}`, { signal: controller.signal })
      .then(response => { if (!response.ok) throw new Error("Unable to load dashboard data."); return response.json(); })
      .then(data => { if (!controller.signal.aborted) setSummary(data); })
      .catch(() => { if (!controller.signal.aborted) setError("Unable to load dashboard data."); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [selectedMonth, revision]);

  useEffect(() => {
    const controller = new AbortController();
    setPlanError(false);
    setTrendError(false);
    const get = async (url: string) => {
      const response = await fetch(url, { signal: controller.signal });
      if (!response.ok) throw new Error("Unable to load dashboard data.");
      return response.json();
    };
    void get("/api/dashboard/trend?months=6").then(data => {
      if (!controller.signal.aborted) setTrend(data);
    }).catch(() => { if (!controller.signal.aborted) setTrendError(true); });
    void get("/api/dashboard/plan")
      .then((data: MonthlyPlan) => {
        if (controller.signal.aborted) return;
        setMonthlyPlan(data);
      }).catch(() => { if (!controller.signal.aborted) setPlanError(true); });
    return () => controller.abort();
  }, [revision]);

  const categoryData = useMemo(() => {
    if (!summary?.expenseByCategory) return [];

    return Object.entries(summary.expenseByCategory)
      .map(([name, value]) => ({
        name: name.charAt(0).toUpperCase() + name.slice(1),
        value,
        color: ["#f97316", "#8b5cf6", "#14b8a6", "#0ea5e9", "#64748b"][Math.abs(name.length) % 5],
      }))
      .sort((a, b) => b.value - a.value);
  }, [summary]);

  const monthOptionsList = useMemo(() => monthOptions(locale), [locale]);

  const stats = [
    {
      label: "Total Income",
      value: summary ? formatCurrency(summary.totalIncome) : "—",
      hint: "Income captured for the selected month",
    },
    {
      label: "Total Expenses",
      value: summary ? formatCurrency(summary.totalExpenses) : "—",
      hint: "Spending for the selected month",
    },
    {
      label: "Available Balance",
      value: summary ? formatCurrency(summary.availableBalance ?? summary.netBalance) : "—",
      hint: "Includes balance from previous months",
    },
    {
      label: "Savings Rate",
      value: summary ? `${Math.round(summary.savingsRate * 100)}%` : "—",
      hint: "Share of income retained",
    },
  ];

  if (loading && !loadedSummary) {
    return (
      <section className="space-y-8">
        <div className="rounded-[2rem] border border-slate-200 bg-white p-4 shadow-sm sm:p-6 dark:border-slate-800 dark:bg-slate-900/50">
          <Skeleton className="h-8 w-48" />
          <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {[1, 2, 3, 4].map((item) => (
              <Skeleton key={item} className="h-24 rounded-2xl" />
            ))}
          </div>
        </div>
        <div className="grid gap-6 lg:grid-cols-2">
          <Skeleton className="h-[320px] rounded-[2rem]" />
          <Skeleton className="h-[320px] rounded-[2rem]" />
        </div>
      </section>
    );
  }

  return (
    <section className="space-y-8">
      <div className="rounded-[1.75rem] border border-line bg-white p-4 shadow-sm sm:p-6 lg:p-7 dark:border-[#304239] dark:bg-[#18231F]">
        <div className="flex flex-col gap-5 border-b border-line pb-5 dark:border-[#304239] sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-evergreen dark:text-[#C7DE78]"><T>Finance snapshot</T></p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight text-ink dark:text-[#F1F5EF]"><T>Dashboard overview</T></h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-ink/65 dark:text-[#AEBBB1]"><T>
              Income and expenses you recorded for the selected month. Your plan never changes these totals automatically.
            </T></p>
          </div>
          <label className="flex shrink-0 flex-col gap-2 text-xs font-semibold text-ink/65 dark:text-[#B8C6BB] sm:min-w-40"><T>
            Select month
            </T><select
              value={selectedMonth}
              onChange={(event) => setSelectedMonth(event.target.value)}
              className="h-11 rounded-xl border border-line bg-paper px-3 text-sm font-semibold text-ink shadow-none outline-none focus-visible:ring-2 focus-visible:ring-evergreen dark:border-[#3B5045] dark:bg-[#202D27] dark:text-[#F1F5EF] dark:focus-visible:ring-[#A8C96D]"
            >
              {monthOptionsList.map((entry) => {
                const [value, label] = entry.split(":");
                return (
                  <option key={value} value={value}>
                    <T>{label}</T>
                  </option>
                );
              })}
            </select>
          </label>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3 min-[390px]:grid-cols-2 sm:gap-4 xl:grid-cols-4">
          {stats.map((stat) => (
            <div key={stat.label} className="flex min-w-0 flex-col rounded-2xl border border-line bg-paper/70 p-4 dark:border-[#304239] dark:bg-[#202D27]">
              <p className="text-xs font-semibold text-ink/60 dark:text-[#AEBBB1]"><T>{stat.label}</T></p>
              <p className="mt-3 whitespace-nowrap text-[clamp(1.1rem,1.8vw,1.55rem)] font-semibold leading-tight tracking-tight tabular-nums text-ink dark:text-[#F1F5EF]"><MoneyText value={stat.value} /></p>
              <p className="mt-2 text-xs leading-5 text-ink/55 dark:text-[#9BAAA0]"><T>{stat.hint}</T></p>
            </div>
          ))}
        </div>

        <div className="mt-4 flex flex-col gap-3 rounded-2xl border border-line bg-white p-3 dark:border-[#304239] dark:bg-[#17221D] sm:flex-row sm:items-center sm:justify-between sm:px-4">
          <div className="px-1">
            <p className="text-sm font-semibold text-ink dark:text-[#F1F5EF]"><T>Record income</T></p>
            <p className="mt-1 text-xs leading-5 text-ink/60 dark:text-[#AEBBB1]"><T>Add it yourself when the money arrives.</T></p>
          </div>
          <div className="grid w-full grid-cols-2 gap-2 sm:w-auto sm:min-w-72">
            <AddIncomeDialog onSaved={() => setRevision(value => value + 1)} />
            <ManageIncomeDialog onChanged={() => setRevision(value => value + 1)} />
          </div>
        </div>
      </div>

      {error ? (
        <div className="rounded-[2rem] border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800 sm:p-6 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-300">
          {error} <button type="button" className="ms-2 underline" onClick={() => setRevision(v => v + 1)}><T>Try again</T></button>
        </div>
      ) : null}

      <div className="grid gap-6 xl:grid-cols-2">
        <div className="rounded-[2rem] border border-slate-200 bg-white p-4 shadow-sm sm:p-6 dark:border-slate-800 dark:bg-slate-900/50">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-50"><T>Category breakdown</T></h2>
              <p className="mt-1 text-sm text-slate-500"><T>Spending distribution for </T>{selectedMonth}</p>
            </div>
          </div>
          <div className="mt-4">
            {categoryData.length > 0 ? (
              <CategoryBreakdownChart data={categoryData} />
            ) : (
              <div className="flex h-[280px] items-center justify-center rounded-3xl border border-dashed border-slate-300 bg-slate-50/60 text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-900/40"><T>
                No spending categories recorded for this month yet.
              </T></div>
            )}
          </div>
        </div>

        <div className="rounded-[2rem] border border-slate-200 bg-white p-4 shadow-sm sm:p-6 dark:border-slate-800 dark:bg-slate-900/50">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-50"><T>Last 6 months</T></h2>
              <p className="mt-1 text-sm text-slate-500"><T>Income and expenses over time</T></p>
            </div>
          </div>
          <div className="mt-4">
            {trendError ? (
              <button type="button" className="text-sm underline" onClick={() => setRevision(v => v + 1)}><T>Try again</T></button>
            ) : trend.length > 0 ? (
              <MonthlyTrendChart data={trend} />
            ) : (
              <div className="flex h-[280px] items-center justify-center rounded-3xl border border-dashed border-slate-300 bg-slate-50/60 text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-900/40"><T>
                No historical snapshot data available yet.
              </T></div>
            )}
          </div>
        </div>
      </div>

      <ViewportSection><AIChatPanel /></ViewportSection>

      <section className="rounded-[2rem] border border-cyan-200 bg-cyan-50/70 p-5 dark:border-cyan-900/60 dark:bg-cyan-950/20 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-50"><T>Monthly plan</T></h2>
            <p className="mt-1 max-w-2xl text-sm text-slate-600 dark:text-slate-400"><T>
              Estimates only. Flowlary will not add salary, pay bills, or contribute to goals automatically.
              Record each real transaction yourself.
            </T></p>
          </div>
          <SetSalaryDialog />
        </div>
        {planError ? <button type="button" className="mt-4 text-sm underline" onClick={() => setRevision(v => v + 1)}><T>Try again</T></button> : <div className="mt-5 grid grid-cols-1 gap-3 min-[390px]:grid-cols-2 sm:gap-4 xl:grid-cols-4">
          {[
            { label: "Expected salary", value: monthlyPlan.expectedIncome },
            { label: "Planned debt payments", value: monthlyPlan.debtPayments },
            { label: "Planned goal contributions", value: monthlyPlan.goalContributions },
            {
              label: "Plan before bills and daily spending",
              value: monthlyPlan.expectedIncome - monthlyPlan.debtPayments - monthlyPlan.goalContributions,
            },
          ].map((item) => (
            <div key={item.label} className="rounded-2xl border border-line bg-white/80 p-4 dark:border-[#304239] dark:bg-[#202D27]">
              <p className="min-h-10 text-xs font-medium leading-5 text-slate-500"><T>{item.label}</T></p>
              <p className="finance-value mt-2 text-slate-900 dark:text-slate-50"><MoneyText value={formatCurrency(item.value)} /></p>
            </div>
          ))}
        </div>}
      </section>

      {selectedMonth ? <ViewportSection><BudgetStatus key={`${selectedMonth}-${revision}`} month={selectedMonth} /></ViewportSection> : null}
    </section>
  );
}

export default DashboardPage;
