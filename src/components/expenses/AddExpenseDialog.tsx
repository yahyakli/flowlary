"use client";

import { T, useLocale } from "@/components/locale-provider";
import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { expenseSchema, ExpenseSchema } from "@/lib/validations/expense.schema";
import { useExpenseStore } from "@/store/useExpenseStore";
import { ExpenseCategory } from "@/lib/db/types/Expense";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Plus,
  AlignLeft,
  CircleDollarSign,
  LayoutGrid,
  Calendar,
  FileText,
  ArrowRight,
  X,
  Search,
  Clock3,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { parseAmount } from "@/lib/utils/amount";
import { IExpense } from "@/lib/db/types";
import { buildCategorySuggestions, getCategoryLabel } from "@/lib/utils/expenseCategories";

type ExpenseFormValues = ExpenseSchema & {
  type?: "variable" | "fixed";
  dueDay?: number;
  isRecurring?: boolean;
};

/* ─── Field label ─────────────────────────────────────────────── */
function FieldLabel({
  icon,
  children,
  optional,
}: {
  icon: React.ReactNode;
  children: React.ReactNode;
  optional?: boolean;
}) {
  return (
    <div className="flex items-center gap-1.5">
      <span className="text-muted-foreground/70">{icon}</span>
      <span className="font-mono text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
        {children}
      </span>
      {optional && (
        <span className="text-[10px] font-normal normal-case tracking-normal text-muted-foreground/50"><T>
          optional
        </T></span>
      )}
    </div>
  );
}

/* ─── Main component ──────────────────────────────────────────── */
interface AddExpenseDialogProps {
  expense?: IExpense;
  trigger?: React.ReactNode;
}

export function AddExpenseDialog({ expense, trigger }: AddExpenseDialogProps) {
  const { t: tr } = useLocale();
  const [open, setOpen] = useState(false);
  const [categoryInput, setCategoryInput] = useState("");
  const [recentCategories, setRecentCategories] = useState<ExpenseCategory[]>([]);
  const addExpense = useExpenseStore((state) => state.addExpense);
  const updateExpense = useExpenseStore((state) => state.updateExpense);
  const isLoading = useExpenseStore((state) => state.isLoading);

  const isEditMode = !!expense;

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<ExpenseFormValues>({
    resolver: zodResolver(expenseSchema) as any,
    defaultValues: {
      description: "",
      amount: 0,
      category: undefined,
      notes: "",
      date: new Date(),
      type: "variable",
      isRecurring: false,
    },
  });

  // Reset form when expense prop changes OR when modal opens
  useEffect(() => {
    if (open) {
      if (expense) {
        setCategoryInput(tr(getCategoryLabel(expense.category)));
        reset({
          description: expense.description ?? expense.title ?? "",
          amount: expense.amount,
          category: expense.category as ExpenseCategory,
          notes: expense.notes ?? expense.note ?? "",
          date: expense.date ?? new Date(),
          type: expense.type,
          isRecurring: expense.isRecurring,
          dueDay: expense.dueDay,
        });
      } else {
        setCategoryInput("");
        reset({
          description: "",
          amount: 0,
          category: undefined,
          notes: "",
          date: new Date(),
          type: "variable",
          isRecurring: false,
        });
      }
    }
  }, [expense, open, reset, tr]);

  const type = watch("type");
  const dueDay = watch("dueDay");
  const categorySuggestions = buildCategorySuggestions(recentCategories, "").filter(category => {
    const query = categoryInput.trim().toLocaleLowerCase();
    return !query || tr(getCategoryLabel(category)).toLocaleLowerCase().includes(query)
      || getCategoryLabel(category).toLocaleLowerCase().includes(query);
  });


  const onSubmit = async (data: ExpenseFormValues) => {
    const nextCategory = data.category;
    setRecentCategories((current) => {
      const next = [nextCategory, ...current.filter((item) => item !== nextCategory)].slice(0, 5);
      return next;
    });

    const payload = {
      date: data.date ?? new Date(),
      category: data.category,
      description: data.description,
      amount: data.amount,
      notes: data.notes,
      type: data.type ?? "variable",
      dueDay: data.type === "fixed" ? data.dueDay : undefined,
    };

    const saved = isEditMode && expense?._id
      ? await updateExpense(expense._id.toString(), payload)
      : await addExpense(payload);
    if (saved) setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <button className="group inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-400 px-5 py-2.5 text-sm font-bold text-white shadow-xl shadow-slate-950/10 transition-all hover:-translate-y-0.5 hover:bg-slate-900 active:translate-y-0 dark:bg-emerald-500 dark:text-slate-950 dark:hover:bg-emerald-400">
            <Plus className="size-5 transition-transform group-hover:rotate-90" /><T>
            Add Expense
          </T></button>
        )}
      </DialogTrigger>

      <DialogContent 
        showCloseButton={false}
        className="flex max-h-[90dvh] flex-col gap-0 overflow-hidden overscroll-contain rounded-[1.5rem] border-none bg-white p-0 shadow-2xl dark:bg-slate-950 sm:max-w-[420px]"
      >
        <DialogClose asChild>
          <button 
            type="button"
            className="absolute end-3 top-3 z-50 flex size-10 items-center justify-center rounded-full bg-slate-100/50 text-slate-500 backdrop-blur-md transition-all hover:bg-slate-200 hover:text-slate-900 active:scale-90 dark:bg-slate-800/50 dark:text-slate-400 dark:hover:bg-slate-700 dark:hover:text-white"
            aria-label={tr("Close dialog")}
          >
            <X className="size-4" />
          </button>
        </DialogClose>

        {/* Animated accent strip */}
        <div className="relative h-1 w-full bg-slate-100 dark:bg-slate-900">
          <div 
            className={cn(
              "absolute inset-y-0 start-0 transition-all duration-500",
              type === "variable" ? "w-1/2 bg-emerald-500" : "left-1/2 w-1/2 bg-cyan-500"
            )} 
          />
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-5 pt-5 sm:px-6 sm:pb-6 sm:pt-6">
          <DialogHeader className="mb-6 flex-row items-center justify-between space-y-0 pe-8">
            <div className="space-y-0.5">
              <p className="font-mono text-[9px] font-black uppercase tracking-[0.2em] text-emerald-600 dark:text-emerald-400">
                <T>{isEditMode ? "Modify Entry" : "Transaction Entry"}</T>
              </p>
              <DialogTitle className="text-xl font-black leading-tight tracking-tight text-slate-900 dark:text-white">
                <T>{isEditMode ? "Update Expense" : "Record Expense"}</T>
              </DialogTitle>
            </div>
          </DialogHeader>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">

            {/* ── Type Selector (Premium Toggle Style) ── */}
            <div className="relative grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-900">
              {(["variable", "fixed"] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => {
                    setValue("type", t, { shouldValidate: true, shouldDirty: true });
                    if (t === "variable") {
                      setValue("dueDay", undefined, { shouldValidate: true });
                      setValue("isRecurring", false);
                    } else {
                      setValue("isRecurring", true);
                    }
                  }}
                  className={cn(
                    "relative flex items-center justify-center gap-2 rounded-lg py-2 text-xs font-bold transition-all duration-300",
                    type === t
                      ? "bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-white"
                      : "text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
                  )}
                >
                  <div
                    className={cn(
                      "size-1.5 rounded-full transition-all duration-500",
                      type === t ? "scale-100 opacity-100" : "scale-0 opacity-0",
                      t === "variable" ? "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" : "bg-cyan-500 shadow-[0_0_8px_rgba(6,182,212,0.5)]"
                    )}
                  />
                  <span className="capitalize">{tr(t === "fixed" ? "Fixed Spending" : "Variable Spending")}</span>
                </button>
              ))}
            </div>

            {type === "fixed" ? (
              <p className="text-xs text-slate-500 dark:text-slate-400"><T>
                Fixed means this is a regular bill. Flowlary will not add it again; record each payment yourself.
              </T></p>
            ) : null}

            <div className="grid gap-4">
              {/* ── Title Input ── */}
              <div className="space-y-2">
                <Label>
                  <FieldLabel icon={<AlignLeft className="size-3" />}><T>Title</T></FieldLabel>
                </Label>
                <div className="group relative">
                  <Input
                    placeholder={tr("What did you spend on?")}
                    className="h-11 rounded-xl border-slate-200 bg-slate-50/50 px-4 text-sm font-medium transition-all focus:border-slate-900/20 focus:bg-white focus:ring-4 focus:ring-slate-900/5 dark:border-slate-800 dark:bg-slate-900/50 dark:focus:border-emerald-500/30 dark:focus:bg-slate-900 dark:focus:ring-emerald-500/5"
                    {...register("description")}
                  />
                  <div className="absolute end-4 top-1/2 -translate-y-1/2 opacity-0 transition-opacity group-focus-within:opacity-100">
                    <div className="size-1.5 rounded-full bg-emerald-500" />
                  </div>
                </div>
                {errors.description && (
                  <p className="px-1 text-[10px] font-bold text-rose-500"><T>{errors.description.message}</T></p>
                )}
              </div>

              {/* ── Amount + Category Row ── */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>
                    <FieldLabel icon={<CircleDollarSign className="size-3" />}><T>Amount</T></FieldLabel>
                  </Label>
                  <div className="group relative">
                    <span className="pointer-events-none absolute start-4 top-1/2 -translate-y-1/2 text-[9px] font-black text-slate-400"><T>
                      MAD
                    </T></span>
                    <Input
                      type="number"
                      step="0.01"
                      placeholder="0.00"
                      className="h-11 rounded-xl border-slate-200 bg-slate-50/50 ps-11 pe-4 text-sm font-black transition-all focus:border-slate-900/20 focus:bg-white focus:ring-4 focus:ring-slate-900/5 dark:border-slate-800 dark:bg-slate-900/50 dark:focus:border-emerald-500/30 dark:focus:bg-slate-900 dark:focus:ring-emerald-500/5"
                      {...register("amount", { setValueAs: parseAmount })}
                    />
                  </div>
                  {errors.amount && (
                    <p className="px-1 text-[10px] font-bold text-rose-500"><T>{errors.amount.message}</T></p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label>
                    <FieldLabel icon={<LayoutGrid className="size-3" />}><T>Category</T></FieldLabel>
                  </Label>
                  <div className="space-y-2">
                    <div className="group relative">
                      <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
                      <Input
                        value={categoryInput}
                        onChange={(event) => {
                          const value = event.target.value;
                          setCategoryInput(value);
                          setValue("category", undefined as unknown as ExpenseCategory, { shouldDirty: true });
                          if (value.trim()) {
                            const match = buildCategorySuggestions(recentCategories, "").find(category =>
                              [getCategoryLabel(category), tr(getCategoryLabel(category))]
                                .some(label => label.toLocaleLowerCase() === value.trim().toLocaleLowerCase()));
                            if (match) {
                              setValue("category", match, { shouldValidate: true, shouldDirty: true });
                            }
                          }
                        }}
                        placeholder={tr("Search categories")}
                        className="h-11 rounded-xl border-slate-200 bg-slate-50/50 ps-9 pe-4 text-sm font-medium transition-all focus:border-slate-900/20 focus:bg-white focus:ring-4 focus:ring-slate-900/5 dark:border-slate-800 dark:bg-slate-900/50 dark:focus:border-emerald-500/30 dark:focus:bg-slate-900 dark:focus:ring-emerald-500/5"
                      />
                    </div>
                    <div className="rounded-xl border border-slate-200 bg-white p-2 shadow-sm dark:border-slate-800 dark:bg-slate-950">
                      {categorySuggestions.length > 0 ? (
                        <div className="flex max-h-40 flex-col overflow-auto">
                          {categorySuggestions.map((category) => {
                            const isRecent = recentCategories.includes(category);
                            return (
                              <button
                                key={category}
                                type="button"
                                onClick={() => {
                                  setValue("category", category, { shouldValidate: true, shouldDirty: true });
                                  setCategoryInput(tr(getCategoryLabel(category)));
                                }}
                                className="flex items-center justify-between rounded-lg px-3 py-2 text-start text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-900"
                              >
                                <span>{tr(getCategoryLabel(category))}</span>
                                {isRecent ? <Clock3 className="size-3.5 text-slate-400" /> : null}
                              </button>
                            );
                          })}
                        </div>
                      ) : (
                        <p className="px-3 py-2 text-sm text-slate-500"><T>No matching category</T></p>
                      )}
                    </div>
                    {errors.category && <p className="px-1 text-[10px] font-bold text-rose-500"><T>Select a category.</T></p>}
                  </div>
                </div>
              </div>

              {/* ── Billing Day (Fixed Only) ── */}
              {type === "fixed" && (
                <div className="space-y-2 animate-in fade-in slide-in-from-top-2 duration-400">
                  <Label>
                    <FieldLabel icon={<Calendar className="size-3" />}><T>Billing Day</T></FieldLabel>
                  </Label>
                  <div className="group relative">
                    <Input
                      type="number"
                      min="1"
                      max="31"
                      placeholder="15"
                      className="h-11 rounded-xl border-slate-200 bg-slate-50/50 px-4 pe-24 text-sm font-bold transition-all focus:border-cyan-500/30 focus:bg-white focus:ring-4 focus:ring-cyan-500/5 dark:border-slate-800 dark:bg-slate-900/50 dark:focus:border-cyan-500/30 dark:focus:bg-slate-900 dark:focus:ring-cyan-500/5"
                      {...register("dueDay", { valueAsNumber: true })}
                    />
                    <div className="absolute end-3 top-1/2 -translate-y-1/2 rounded-full bg-slate-200/50 px-2 py-0.5 text-[9px] font-black uppercase tracking-wider text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                      <T>{dueDay && dueDay >= 1 && dueDay <= 31
                        ? `Day ${dueDay}`
                        : "Monthly"}</T>
                    </div>
                  </div>
                  {errors.dueDay && (
                    <p className="px-1 text-[10px] font-bold text-rose-500"><T>{errors.dueDay.message}</T></p>
                  )}
                </div>
              )}

              {/* ── Notes ── */}
              <div className="space-y-2">
                <Label>
                  <FieldLabel icon={<FileText className="size-3" />} optional><T>
                    Notes
                  </T></FieldLabel>
                </Label>
                <Textarea
                  placeholder={tr("Anything else?")}
                  rows={2}
                  className="min-h-[80px] resize-none rounded-xl border-slate-200 bg-slate-50/50 px-4 py-3 text-sm font-medium transition-all focus:border-slate-900/20 focus:bg-white focus:ring-4 focus:ring-slate-900/5 dark:border-slate-800 dark:bg-slate-900/50 dark:focus:border-emerald-500/30 dark:focus:bg-slate-900 dark:focus:ring-emerald-500/5"
                  {...register("notes")}
                />
              </div>
            </div>

            {/* ── Submit Button ── */}
            <div className="flex items-center gap-3">
              <Button
                type="submit"
                disabled={isLoading}
                className="group relative h-12 min-h-12 flex-1 overflow-hidden rounded-xl bg-slate-950 px-4 py-3 text-sm font-black text-white shadow-2xl transition-all hover:bg-slate-900 active:scale-[0.99] disabled:opacity-50 sm:px-6 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-100"
              >
                {isLoading ? (
                  <div className="flex items-center gap-2">
                    <div className="size-4 animate-spin rounded-full border-2 border-white/30 border-t-white dark:border-slate-950/30 dark:border-t-slate-950" />
                    <span><T>Processing...</T></span>
                  </div>
                ) : (
                  <div className="flex w-full items-center justify-between">
                    <span><T>{isEditMode ? "Save" : "Record"}</T></span>
                    <div className="flex size-7 items-center justify-center rounded-lg bg-white/10 transition-transform group-hover:translate-x-1 dark:bg-slate-950/5">
                      <ArrowRight className="size-4" />
                    </div>
                  </div>
                )}
              </Button>
            </div>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  );
}
