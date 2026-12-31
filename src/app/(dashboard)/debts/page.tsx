"use client";

import { MoneyText } from "@/components/money-text";
import { T, useLocale } from "@/components/locale-provider";
import { monthsRemaining } from "@/lib/i18n/translate";
import { useEffect, useMemo, useState } from "react";
import {
  Plus,
  CreditCard,
  AlertCircle,
  TrendingDown,
  Calendar,
  Pencil,
  Trash2,
  Landmark,
  Percent,
  HandCoins,
  ArrowRight,
} from "lucide-react";
import { useDebtStore } from "@/store/useDebtStore";
import { AddDebtDialog } from "@/components/debts/AddDebtDialog";
import { DebtsSkeleton } from "@/components/debts/DebtsSkeleton";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "@/lib/i18n/notifications";
import { formatCurrency as formatCurrencyMock } from "@/lib/mock-data";
import { applyOptimisticDebtPayment } from "@/lib/utils/optimistic";

function DebtStatsSkeleton() {
  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6 dark:border-white/10 dark:bg-slate-900/50">
      <Skeleton className="mb-4 size-12 rounded-2xl" />
      <Skeleton className="h-4 w-24" />
      <Skeleton className="mt-2 h-9 w-32" />
    </div>
  );
}

export default function DebtsPage() {
  const { locale } = useLocale();
  const { debts, fetchDebts, deleteDebt, isLoading } = useDebtStore();
  const [pendingId, setPendingId] = useState<string | null>(null);

  useEffect(() => {
    fetchDebts();
  }, [fetchDebts]);

  const stats = useMemo(() => {
    const totalDebt = debts.reduce((acc, d) => acc + d.currentBalance, 0);
    const totalMonthly = debts.reduce((acc, d) => acc + d.monthlyPayment, 0);
    const avgInterest = debts.length
      ? debts.reduce((acc, d) => acc + d.interestRate, 0) / debts.length
      : 0;
    const activeDebts = debts.filter((d) => !d.isCompleted).length;

    return { totalDebt, totalMonthly, avgInterest, activeDebts };
  }, [debts]);

  const highestAprDebt = useMemo(() =>
    debts
      .filter((debt) => !debt.isCompleted)
      .reduce<(typeof debts)[number] | null>(
        (highest, debt) => !highest || debt.interestRate > highest.interestRate ? debt : highest,
        null,
      ),
  [debts]);

  if (isLoading && debts.length === 0) {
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

        <div className="grid gap-4 min-[380px]:grid-cols-2 sm:gap-5 lg:grid-cols-3">
          <DebtStatsSkeleton />
          <DebtStatsSkeleton />
          <DebtStatsSkeleton />
        </div>

        <div className="grid gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-6">
            <Skeleton className="h-6 w-32" />
            <DebtsSkeleton />
          </div>
          <div className="space-y-6">
            <Skeleton className="h-64 w-full rounded-[2rem]" />
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="space-y-6 sm:space-y-8">
      {/* Hero Section */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-5 shadow-xl sm:rounded-[2rem] sm:p-8 lg:p-10">
        <div className="absolute -left-20 -top-20 h-64 w-64 rounded-full bg-rose-500/20 blur-[100px]" />
        <div className="absolute -right-20 -bottom-20 h-64 w-64 rounded-full bg-orange-600/20 blur-[100px]" />

        <div className="relative flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 rounded-full bg-rose-400/10 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.2em] text-rose-400 ring-1 ring-rose-400/20">
              <span className="size-2 rounded-full bg-rose-400 animate-pulse" /><T>
              Debt Clearance
            </T></div>
            <h2 className="text-3xl font-black tracking-tight text-white sm:text-4xl lg:text-5xl"><T>
              Manage Debts
            </T></h2>
            <p className="max-w-xl text-base text-slate-300 sm:text-lg"><T>
              Track your repayments and work towards financial freedom.
            </T></p>
          </div>

          <div className="flex flex-wrap gap-3">
            <AddDebtDialog />
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 gap-3 min-[380px]:grid-cols-2 sm:gap-5 lg:grid-cols-3">
        <div className="rounded-2xl border border-line bg-white p-4 shadow-sm dark:border-[#304239] dark:bg-[#18231F]">
          <div className="mb-4 flex size-12 items-center justify-center rounded-2xl bg-rose-100 text-rose-600 dark:bg-rose-500/10 dark:text-rose-400">
            <CreditCard className="size-6" />
          </div>
          <p className="text-sm font-medium text-slate-600 dark:text-slate-400"><T>Total Outstanding</T></p>
          <h3 className="finance-value mt-2 text-slate-900 dark:text-slate-50">
            <MoneyText value={formatCurrencyMock(stats.totalDebt)} />
          </h3>
        </div>

        <div className="rounded-2xl border border-line bg-white p-4 shadow-sm dark:border-[#304239] dark:bg-[#18231F]">
          <div className="mb-4 flex size-12 items-center justify-center rounded-2xl bg-orange-100 text-orange-600 dark:bg-orange-500/10 dark:text-orange-400">
            <TrendingDown className="size-6" />
          </div>
          <p className="text-sm font-medium text-slate-600 dark:text-slate-400"><T>Monthly Commitment</T></p>
          <h3 className="finance-value mt-2 text-slate-900 dark:text-slate-50">
            <MoneyText value={formatCurrencyMock(stats.totalMonthly)} />
          </h3>
        </div>

        <div className="rounded-2xl border border-line bg-white p-4 shadow-sm dark:border-[#304239] dark:bg-[#18231F]">
          <div className="mb-4 flex size-12 items-center justify-center rounded-2xl bg-blue-100 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400">
            <AlertCircle className="size-6" />
          </div>
          <p className="text-sm font-medium text-slate-600 dark:text-slate-400"><T>Avg. Interest Rate</T></p>
          <h3 className="finance-value mt-2 text-slate-900 dark:text-slate-50">
            {stats.avgInterest.toFixed(2)}%
          </h3>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <h3 className="text-xl font-bold text-slate-900 dark:text-slate-50"><T>Active Debts</T></h3>

          {debts.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-[1.5rem] border border-dashed border-slate-300 p-8 text-center sm:p-12 dark:border-slate-700">
              <div className="flex size-16 items-center justify-center rounded-2xl bg-slate-50 text-slate-400 dark:bg-slate-950">
                <CreditCard className="size-8" />
              </div>
              <p className="mt-4 text-sm font-medium text-slate-500"><T>No active debts found. That&apos;s great news!</T></p>
            </div>
          ) : (
            <div className="space-y-4">
              {debts.map((debt) => {
                const id = debt._id ? (debt._id as any).toString() : Math.random().toString();
                const paidOff = Math.max(0, debt.originalAmount - debt.currentBalance);
                const progress = debt.originalAmount > 0 ? (paidOff / debt.originalAmount) * 100 : 0;
                const monthsLeft = debt.monthlyPayment > 0
                  ? Math.ceil(Math.max(0, debt.currentBalance) / debt.monthlyPayment)
                  : Infinity;

                return (
                  <div
                    key={id}
                    className="group rounded-[1.5rem] border border-slate-200 bg-white p-4 shadow-sm transition-all sm:p-6 hover:shadow-md dark:border-slate-800 dark:bg-slate-900/40"
                  >
                    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                      <div className="min-w-0">
                        <h4 className="break-words text-lg font-bold text-slate-900 dark:text-slate-50">{debt.title}</h4>
                        <div className="mt-1 flex flex-wrap items-center gap-3 text-sm text-slate-600 dark:text-slate-400">
                          <span className="inline-flex items-center gap-1.5">
                            <Landmark className="size-3.5" />
                            {debt.lender}
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <Percent className="size-3.5" />
                            {debt.interestRate}<T>% APR
                          </T></span>
                          {debt.dueDay && (
                            <span className="inline-flex items-center gap-1.5">
                              <Calendar className="size-3.5" /><T>
                              Due: </T>{debt.dueDay}<T>th
                            </T></span>
                          )}
                        </div>
                      </div>
                      <div className="text-start sm:text-end">
                        <p className="finance-value finance-value-compact text-slate-900 dark:text-slate-50">
                          <MoneyText value={formatCurrencyMock(debt.currentBalance)} />
                        </p>
                        <p className="text-xs text-slate-600 dark:text-slate-400"><T>
                          of </T><MoneyText value={formatCurrencyMock(debt.originalAmount)} />
                        </p>
                      </div>
                    </div>

                    <div className="mb-6">
                      <div className="mb-2 flex items-center justify-between text-xs">
                        <span className="font-medium text-slate-700 dark:text-slate-300">
                          {Math.min(100, Math.max(0, progress)).toFixed(0)}<T>% Paid Off
                        </T></span>
                        <span className="text-slate-500">
                          <MoneyText value={formatCurrencyMock(paidOff)} /><T> paid
                        </T></span>
                      </div>
                      <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-rose-500 to-orange-500 transition-all duration-500"
                          style={{ width: `${Math.min(progress, 100)}%` }}
                        />
                      </div>
                    </div>

                    <div className="flex flex-col gap-3 rounded-xl bg-slate-50 p-3 dark:bg-slate-950/50 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex items-center gap-2">
                        <Calendar className="size-4 text-slate-400" />
                        <span className="min-w-0 text-xs font-medium text-slate-700 sm:text-sm dark:text-slate-300">
                          <MoneyText value={formatCurrencyMock(debt.monthlyPayment)} /><T>/mo
                          </T>{monthsLeft !== Infinity && (
                            <span className="ms-1.5 text-slate-500">
                              · {monthsRemaining(monthsLeft, locale)}</span>
                          )}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled={pendingId === id}
                          onClick={async () => {
                            const amount = Math.min(debt.currentBalance, debt.monthlyPayment || 0);
                            if (!amount) return;
                            const previous = debt.currentBalance;
                            setPendingId(id);
                            useDebtStore.setState((state) => ({
                              debts: applyOptimisticDebtPayment(state.debts, id, amount),
                            }));
                            try {
                              const response = await fetch(`/api/debts/${id}/pay`, {
                                method: "POST",
                                headers: { "Content-Type": "application/json" },
                                body: JSON.stringify({ amount }),
                              });
                              if (!response.ok) {
                                throw new Error("Unable to record payment");
                              }
                              toast.success("Payment recorded");
                            } catch (error) {
                              useDebtStore.setState((state) => ({
                                debts: state.debts.map((entry) =>
                                  (entry._id as any)?.toString?.() === id ? { ...entry, currentBalance: previous, remainingAmount: previous, isCompleted: previous <= 0 } : entry
                                ),
                              }));
                              toast.error("Payment failed, changes rolled back.");
                            } finally {
                              setPendingId(null);
                            }
                          }}
                          className="inline-flex items-center gap-2 rounded-full bg-rose-600 px-3 py-2 text-sm font-semibold text-white transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-70"
                        >
                          <HandCoins className="size-4" />
                          <T>{pendingId === id ? "Saving..." : "Pay"}</T>
                        </button>
                        <div className="flex items-center gap-1 opacity-100 transition-opacity sm:opacity-0 sm:group-hover:opacity-100">
                          <AddDebtDialog
                            debt={debt}
                            trigger={
                              <button aria-label={`Edit ${debt.title}`} className="flex size-9 items-center justify-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-500 transition-colors dark:hover:bg-rose-950/30">
                                <Pencil className="size-4" />
                              </button>
                            }
                          />
                          <button
                            onClick={() => {
                              toast.warning("Delete this debt?", {
                                description: "This action cannot be undone.",
                                action: {
                                  label: "Delete",
                                  onClick: () => deleteDebt(id),
                                },
                              });
                            }}
                            aria-label={`Delete ${debt.title}`}
                            className="flex size-9 items-center justify-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-500 transition-colors dark:hover:bg-rose-950/30"
                          >
                            <Trash2 className="size-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Sidebar - Summary */}
        <div className="space-y-6">
          <div className="rounded-[2rem] border border-slate-300 bg-white p-4 shadow-sm sm:p-6 dark:border-white/10 dark:bg-slate-900/50">
            <h3 className="text-lg font-bold text-slate-900 dark:text-slate-50"><T>Debt Summary</T></h3>
            <div className="mt-4 space-y-4">
              <div className="rounded-2xl bg-slate-50 p-4 dark:bg-slate-950/50">
                <p className="text-sm font-semibold text-slate-900 dark:text-slate-50"><T>Active Debts</T></p>
                <p className="finance-value mt-1 text-rose-500">{stats.activeDebts}</p>
              </div>
              <div className="rounded-2xl bg-slate-50 p-4 dark:bg-slate-950/50">
                <p className="text-sm font-semibold text-slate-900 dark:text-slate-50"><T>Total Paid So Far</T></p>
                <p className="finance-value mt-1 text-emerald-700 dark:text-emerald-400">
                  <MoneyText value={formatCurrencyMock(
                    debts.reduce((acc, d) => acc + (d.totalAmount - d.remainingAmount), 0)
                  )} />
                </p>
              </div>
              <div className="rounded-2xl bg-slate-50 p-4 dark:bg-slate-950/50">
                <p className="text-sm font-semibold text-slate-900 dark:text-slate-50"><T>Estimated Payoff</T></p>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                  <T>{stats.totalMonthly > 0
                    ? `~${Math.ceil(stats.totalDebt / stats.totalMonthly)} months at current rate`
                    : "Add monthly payments to estimate"}</T>
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-[1.5rem] border border-slate-300 bg-white p-4 shadow-sm sm:p-6 dark:border-slate-700 dark:bg-slate-900/50">
            <h4 className="font-bold text-slate-900 dark:text-slate-50"><T>Your highest APR debt</T></h4>
            {highestAprDebt ? (
              <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-400">
                <span className="font-semibold text-slate-900 dark:text-slate-100">{highestAprDebt.title}</span><T> has the highest listed interest rate at </T>{highestAprDebt.interestRate}<T>% APR, with </T><MoneyText value={formatCurrencyMock(highestAprDebt.currentBalance)} /><T> remaining and a listed monthly payment of </T><MoneyText value={formatCurrencyMock(highestAprDebt.monthlyPayment)} />.
              </p>
            ) : (
              <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-400"><T>
                No active debts are recorded. If you add one, its balance, APR, and payment will appear here.
              </T></p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
