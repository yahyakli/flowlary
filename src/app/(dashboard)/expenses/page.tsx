"use client";

import { MoneyText } from "@/components/money-text";
import { T, useLocale } from "@/components/locale-provider";
import { formatMonthName } from "@/lib/utils/dateTime";
import { useState, useEffect, useMemo } from "react";
import { RecentTransactions } from "@/components/dashboard/RecentTransactions";
import { AllTransactionsModal } from "@/components/expenses/AllTransactionsModal";
import { BudgetDonut } from "@/components/dashboard/BudgetDonut";
import { useExpenseStore } from "@/store/useExpenseStore";
import { AddExpenseDialog } from "@/components/expenses/AddExpenseDialog";
import { formatCurrency } from "@/lib/mock-data";
import { Search, Filter, Receipt, Wallet, ArrowDownRight } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

function StatsCardSkeleton() {
  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6 dark:border-white/10 dark:bg-slate-900/50">
      <Skeleton className="mb-4 size-12 rounded-2xl" />
      <Skeleton className="h-4 w-24" />
      <Skeleton className="mt-2 h-9 w-32" />
    </div>
  );
}

function TransactionsSkeleton() {
  return (
    <div className="rounded-[1.5rem] border border-slate-300 bg-white p-4 shadow-sm sm:p-6 dark:border-slate-700 dark:bg-slate-900/50">
      <div className="mb-6 flex items-center justify-between">
        <div className="space-y-2">
          <Skeleton className="h-6 w-40" />
          <Skeleton className="h-4 w-24" />
        </div>
        <Skeleton className="h-5 w-16" />
      </div>
      <div className="space-y-3">
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="flex items-center gap-4 rounded-2xl border border-slate-200 p-3 dark:border-slate-700">
            <Skeleton className="size-10 shrink-0 rounded-xl" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-1/3" />
              <Skeleton className="h-3 w-1/4" />
            </div>
            <Skeleton className="h-5 w-20" />
          </div>
        ))}
      </div>
    </div>
  );
}

function BudgetDonutSkeleton() {
  return (
    <div className="flex flex-col items-center rounded-[1.5rem] border border-slate-300 bg-white p-4 shadow-sm sm:p-6 dark:border-slate-700 dark:bg-slate-900/50">
      <div className="mb-6 w-full space-y-2">
        <Skeleton className="h-6 w-40" />
        <Skeleton className="h-3 w-48" />
      </div>
      <div className="relative flex h-64 w-full items-center justify-center">
        <Skeleton className="size-48 rounded-full border-[15px] border-slate-100 dark:border-slate-800" />
        <div className="absolute flex flex-col items-center gap-1">
          <Skeleton className="h-3 w-8" />
          <Skeleton className="h-5 w-16" />
        </div>
      </div>
      <div className="mt-6 w-full space-y-3 rounded-2xl bg-slate-50 p-4 dark:bg-slate-950/40">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="flex items-center gap-2">
            <Skeleton className="size-2.5 rounded-full" />
            <Skeleton className="h-3 flex-1" />
            <Skeleton className="h-3 w-8" />
          </div>
        ))}
      </div>
    </div>
  );
}

export default function ExpensesPage() {
  const { t: tr, locale } = useLocale();
  const { expenses, fetchExpenses, isLoading } = useExpenseStore();
  const [searchTerm, setSearchTerm] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    fetchExpenses();
  }, [fetchExpenses]);

  const now = useMemo(() => new Date(), []);
  const currentMonth = now.getUTCMonth() + 1;
  const currentYear = now.getUTCFullYear();

  const filteredExpenses = useMemo(() => {
    const normalizedSearch = searchTerm.toLowerCase();

    return expenses.filter((t) => {
      const title = t.title?.toLowerCase() ?? "";
      const category = t.category?.toLowerCase() ?? "";

      return title.includes(normalizedSearch) || category.includes(normalizedSearch);
    });
  }, [expenses, searchTerm]);

  // Filter expenses for current month stats
  const currentMonthExpenses = useMemo(() => {
    return expenses.filter(e => e.month === currentMonth && e.year === currentYear);
  }, [expenses, currentMonth, currentYear]);

  const totalExpenses = useMemo(() => 
    currentMonthExpenses.reduce((acc, t) => acc + t.amount, 0),
  [currentMonthExpenses]);

  const fixedExpenses = useMemo(() => 
    currentMonthExpenses
      .filter((t) => t.type === "fixed")
      .reduce((acc, t) => acc + t.amount, 0),
  [currentMonthExpenses]);

  const variableExpenses = useMemo(() => 
    currentMonthExpenses
      .filter((t) => t.type === "variable")
      .reduce((acc, t) => acc + t.amount, 0),
  [currentMonthExpenses]);

  const categoryBreakdown = useMemo(() => {
    const breakdown: Record<string, { amount: number; color: string }> = {};
    const colors = [
      '#06b6d4', '#10b981', '#8b5cf6', '#f59e0b', 
      '#ec4899', '#f97316', '#3b82f6', '#64748b'
    ];
    
    currentMonthExpenses.forEach((ex) => {
      const cat = ex.category;
      if (!breakdown[cat]) {
        breakdown[cat] = { 
          amount: 0, 
          color: colors[Object.keys(breakdown).length % colors.length] 
        };
      }
      breakdown[cat].amount += ex.amount;
    });

    return Object.entries(breakdown).map(([category, data]) => ({
      category,
      amount: data.amount,
      color: data.color
    }));
  }, [currentMonthExpenses]);

  const largestCategory = useMemo(() =>
    categoryBreakdown.reduce<(typeof categoryBreakdown)[number] | null>(
      (largest, category) => !largest || category.amount > largest.amount ? category : largest,
      null,
    ),
  [categoryBreakdown]);

  if (isLoading && expenses.length === 0) {
    return (
      <section className="space-y-6 sm:space-y-8">
        {/* Hero Skeleton */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-5 shadow-xl sm:rounded-[2rem] sm:p-8 lg:p-10">
          <div className="relative flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <div className="space-y-4">
              <Skeleton className="h-6 w-40 rounded-full bg-white/10" />
              <Skeleton className="h-12 w-64 bg-white/10" />
              <Skeleton className="h-6 w-56 sm:w-96 bg-white/10" />
            </div>
            <Skeleton className="h-12 w-40 rounded-2xl bg-white/10" />
          </div>
        </div>

        {/* Stats Skeletons */}
        <div className="grid gap-4 min-[380px]:grid-cols-2 sm:gap-5 lg:grid-cols-3">
          <StatsCardSkeleton />
          <StatsCardSkeleton />
          <StatsCardSkeleton />
        </div>

        <div className="grid gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-6">
            <TransactionsSkeleton />
          </div>
          <div className="space-y-8">
            <BudgetDonutSkeleton />
            <Skeleton className="h-32 w-full rounded-[1.5rem]" />
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="space-y-6 sm:space-y-8">
      {/* Hero Section */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-5 shadow-xl sm:rounded-[2rem] sm:p-8 lg:p-10">
        <div className="absolute -left-20 -top-20 h-64 w-64 rounded-full bg-emerald-500/20 blur-[100px]" />
        <div className="absolute -right-20 -bottom-20 h-64 w-64 rounded-full bg-cyan-600/20 blur-[100px]" />

        <div className="relative flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 rounded-full bg-emerald-400/10 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.2em] text-emerald-400 ring-1 ring-emerald-400/20">
              <span className="size-2 rounded-full bg-emerald-400 animate-pulse" /><T>
              Expense Management
            </T></div>
            <h2 className="text-3xl font-black tracking-tight text-white sm:text-4xl lg:text-5xl"><T>
              Track Spending
            </T></h2>
            <p className="max-w-xl text-base text-slate-300 sm:text-lg"><T>
              Analyze your outflows and optimize your salary distribution.
            </T></p>
          </div>

          <div className="flex flex-wrap gap-3">
            <AddExpenseDialog />
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 gap-3 min-[380px]:grid-cols-2 sm:gap-5 lg:grid-cols-3">
        <div className="rounded-2xl border border-line bg-white p-4 shadow-sm dark:border-[#304239] dark:bg-[#18231F]">
          <div className="mb-4 flex size-12 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400">
            <Receipt className="size-6" />
          </div>
          <p className="min-h-10 text-sm font-medium leading-5 text-slate-600 dark:text-slate-400"><T>Total Expenses</T> · {formatMonthName(now, locale)}</p>
          <h3 className="finance-value mt-2 text-slate-900 dark:text-slate-50">
            <MoneyText value={formatCurrency(totalExpenses)} />
          </h3>
        </div>

        <div className="rounded-2xl border border-line bg-white p-4 shadow-sm dark:border-[#304239] dark:bg-[#18231F]">
          <div className="mb-4 flex size-12 items-center justify-center rounded-2xl bg-cyan-100 text-cyan-600 dark:bg-cyan-500/10 dark:text-cyan-400">
            <Wallet className="size-6" />
          </div>
          <p className="min-h-10 text-sm font-medium leading-5 text-slate-600 dark:text-slate-400"><T>Fixed Commitments</T> · {formatMonthName(now, locale)}</p>
          <h3 className="finance-value mt-2 text-slate-900 dark:text-slate-50">
            <MoneyText value={formatCurrency(fixedExpenses)} />
          </h3>
        </div>

        <div className="rounded-2xl border border-line bg-white p-4 shadow-sm dark:border-[#304239] dark:bg-[#18231F]">
          <div className="mb-4 flex size-12 items-center justify-center rounded-2xl bg-violet-100 text-violet-600 dark:bg-violet-500/10 dark:text-violet-400">
            <ArrowDownRight className="size-6" />
          </div>
          <p className="min-h-10 text-sm font-medium leading-5 text-slate-600 dark:text-slate-400"><T>Variable Spending</T> · {formatMonthName(now, locale)}</p>
          <h3 className="finance-value mt-2 text-slate-900 dark:text-slate-50">
            <MoneyText value={formatCurrency(variableExpenses)} />
          </h3>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Main Content - 2/3 width */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <h3 className="text-xl font-bold text-slate-900 dark:text-slate-50"><T>All Transactions</T></h3>
            
            <div className="flex items-center gap-2">
              <div className="relative flex-1 sm:w-64">
                <Search className="absolute start-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder={tr("Search expenses...")}
                  className="w-full rounded-xl border border-slate-200 bg-white py-2 ps-10 pe-4 text-sm outline-none transition-all focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-800 dark:bg-slate-950"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
          </div>

          <RecentTransactions
            transactions={filteredExpenses.slice(0, 20).map((transaction) => ({
              ...transaction,
              title: transaction.title ?? "Untitled expense",
              category: transaction.category ?? "miscellaneous",
              type: transaction.type ?? "variable",
              date: transaction.date ? new Date(transaction.date).toISOString() : undefined,
            }))}
            hideGainIndicators={true}
            onViewAll={() => setIsModalOpen(true)}
          />

          <AllTransactionsModal 
            isOpen={isModalOpen} 
            onClose={() => setIsModalOpen(false)} 
          />
        </div>

        {/* Sidebar - 1/3 width */}
        <div className="space-y-8">
          <BudgetDonut data={categoryBreakdown} />

          <div className="rounded-[1.5rem] border border-slate-300 bg-white p-4 shadow-sm sm:p-6 dark:border-slate-700 dark:bg-slate-900/50">
            <h4 className="font-bold text-slate-900 dark:text-slate-50"><T>This month&apos;s spending</T></h4>
            {largestCategory ? (
              <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-400">
                <span className="font-semibold text-slate-900 dark:text-slate-100">{largestCategory.category}</span><T> is your largest recorded category at </T><MoneyText value={formatCurrency(largestCategory.amount)} /><T>{totalExpenses > 0 ? ` (${Math.round((largestCategory.amount / totalExpenses) * 100)}% of this month’s expenses).` : "."}</T>
              </p>
            ) : (
                <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-400">
                  <T>No expenses are recorded for this month yet.</T>
                </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
