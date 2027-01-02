"use client";

import { MoneyText } from "@/components/money-text";
import { T, useLocale } from "@/components/locale-provider";
import { formatDateTime } from "@/lib/utils/dateTime";
import { useExpenseStore } from "@/store/useExpenseStore";
import { formatCurrency } from "@/lib/mock-data";
import { AddExpenseDialog } from "@/components/expenses/AddExpenseDialog";
import {
  Home,
  ShoppingCart,
  Banknote,
  Car,
  Tv,
  Utensils,
  Wifi,
  Pill,
  ArrowUpRight,
  ArrowDownRight,
  CreditCard,
  Briefcase,
  GraduationCap,
  HeartPulse,
  Shield,
  Gamepad2,
  Package,
  Trash2,
  Pencil,
  FileText,
} from "lucide-react";

interface Transaction {
  id?: string;
  _id?: any;
  title: string;
  category: string;
  amount: number;
  date?: string;
  createdAt?: Date | string;
  type: string;
  icon?: string;
  month?: number;
  year?: number;
  isRecurring?: boolean;
  tags?: string[];
  note?: string;
  dueDay?: number;
}

interface RecentTransactionsProps {
  transactions: Transaction[];
  showDelete?: boolean;
  onViewAll?: () => void;
  hideGainIndicators?: boolean;
  noContainer?: boolean;
}

const iconMap: Record<string, React.ElementType> = {
  // Mock icons
  Home,
  ShoppingCart,
  Banknote,
  Car,
  Tv,
  Utensils,
  Wifi,
  Pill,
  
  // Category mapping icons
  housing: Home,
  food: Utensils,
  transportation: Car,
  utilities: Wifi,
  healthcare: HeartPulse,
  insurance: Shield,
  entertainment: Gamepad2,
  education: GraduationCap,
  subscriptions: Tv,
  personal: Briefcase,
  debt: CreditCard,
  miscellaneous: Package,
  savings: TargetIcon, // Placeholder for target
  income: Banknote,
};

// Fallback for TargetIcon if not found
function TargetIcon(props: any) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="10" />
      <circle cx="12" cy="12" r="6" />
      <circle cx="12" cy="12" r="2" />
    </svg>
  );
}

export function RecentTransactions({ 
  transactions, 
  showDelete = true,
  onViewAll,
  hideGainIndicators = false,
  noContainer = false
}: RecentTransactionsProps) {
  const { t: tr, locale } = useLocale();
  const deleteExpense = useExpenseStore((state) => state.deleteExpense);

  const transactionsList = (
    <div className="space-y-3">
      {transactions.length === 0 && (
        <p className="py-8 text-center text-sm text-slate-500"><T>No transactions found.</T></p>
      )}
      {transactions.map((transaction) => {
        const id = transaction.id || transaction._id?.toString();
        const Icon = iconMap[transaction.icon || ""] || iconMap[transaction.category.toLowerCase()] || ShoppingCart;
        const isIncome = !hideGainIndicators && transaction.amount > 0;
        
        const dateStr = formatDateTime(transaction.date ?? transaction.createdAt, locale);

        const categoryColors: Record<string, string> = {
          income: "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400",
          housing: "bg-cyan-100 text-cyan-700 dark:bg-cyan-500/10 dark:text-cyan-400",
          food: "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400",
          transportation: "bg-violet-100 text-violet-700 dark:bg-violet-500/10 dark:text-violet-400",
          subscriptions: "bg-pink-100 text-pink-700 dark:bg-pink-500/10 dark:text-pink-400",
          utilities: "bg-amber-100 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400",
          healthcare: "bg-blue-100 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400",
        };

        return (
          <div
            key={id}
            className="group flex min-w-0 items-center gap-2 rounded-2xl border border-slate-200 p-2.5 transition-all hover:border-slate-300 hover:bg-slate-50 sm:gap-4 sm:p-3 dark:border-slate-700 dark:hover:border-slate-600 dark:hover:bg-slate-950/50"
          >
            <div
              className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${
                categoryColors[transaction.category.toLowerCase()] || "bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-400"
              }`}
            >
              <Icon className="size-5" />
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate font-medium text-slate-900 dark:text-slate-50">
                {transaction.title}
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-400 capitalize">
                {dateStr} · {tr(transaction.category.replace('_', ' '))}
              </p>
              {transaction.note && transaction.note.trim() !== '' && (
                <p className="mt-0.5 flex items-center gap-1 truncate text-[11px] italic text-slate-400 dark:text-slate-500">
                  <FileText className="size-3 shrink-0" />
                  {transaction.note}
                </p>
              )}
            </div>

            <div className="flex shrink-0 flex-col items-end gap-1 sm:flex-row sm:items-center sm:gap-4">
              <div className="flex items-center gap-1 sm:gap-2">
                {!hideGainIndicators && isIncome && (
                  <ArrowUpRight className="size-4 text-emerald-500" />
                )}
                {!hideGainIndicators && !isIncome && (
                  <ArrowDownRight className="size-4 text-slate-500 dark:text-slate-400" />
                )}
                <span
                  className={`whitespace-nowrap text-xs font-semibold sm:text-sm ${
                    !hideGainIndicators && isIncome
                      ? "text-emerald-500"
                      : "text-slate-900 dark:text-slate-50"
                  }`}
                >
                  <T>{!hideGainIndicators && isIncome ? "+" : ""}</T>
                  <span className="tabular-nums"><MoneyText value={formatCurrency(Math.abs(transaction.amount))} /></span>
                </span>
              </div>
              
              {showDelete && id && (
                <div className="flex items-center gap-0.5">
                  <AddExpenseDialog 
                    expense={transaction as any} 
                    trigger={
                      <button aria-label={`Edit ${transaction.title}`} className="flex size-11 items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 hover:text-emerald-500 transition-colors dark:hover:bg-slate-800">
                        <Pencil className="size-4" />
                      </button>
                    }
                  />
                  <button
                    onClick={() => {
                      import("@/lib/i18n/notifications").then(({ toast }) => {
                        toast.warning("Delete this expense?", {
                          description: "This action cannot be undone.",
                          action: {
                            label: "Delete",
                            onClick: () => deleteExpense(id),
                          },
                        });
                      });
                    }}
                    aria-label={`Delete ${transaction.title}`}
                    className="flex size-11 items-center justify-center rounded-xl text-slate-500 hover:bg-rose-50 hover:text-rose-500 transition-colors dark:hover:bg-rose-950/30"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );

  if (noContainer) return transactionsList;

  return (
    <div className="rounded-[1.5rem] border border-slate-300 bg-white p-4 shadow-sm transition-all sm:p-6 hover:shadow-md dark:border-slate-700 dark:bg-slate-900/50">
      <div className="mb-5 flex items-center justify-between sm:mb-6">
        <div>
          <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-50"><T>Recent Transactions</T></h3>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400"><T>
            Latest activity
          </T></p>
        </div>
        {onViewAll && (
          <button 
            onClick={onViewAll}
            className="text-sm font-semibold text-emerald-600 hover:text-emerald-700 dark:text-emerald-400 dark:hover:text-emerald-300"
          ><T>
            View All
          </T></button>
        )}
      </div>
      {transactionsList}
    </div>
  );
}
