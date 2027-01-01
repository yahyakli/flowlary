"use client";

import { T, useLocale } from "@/components/locale-provider";
import { parseAmount } from "@/lib/utils/amount";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { incomeSchema, IncomeSchema } from "@/lib/validations/income.schema";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CalendarDays, Coins, Tag, Plus, TrendingUp } from "lucide-react";
import { toast } from "@/lib/i18n/notifications";

export function AddIncomeDialog({ onSaved }: { onSaved?: () => void }) {
  const { t: tr } = useLocale();
  const [open, setOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [month, setMonth] = useState(() => new Date().toISOString().slice(0, 7));

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<z.input<typeof incomeSchema>, unknown, IncomeSchema>({
    resolver: zodResolver(incomeSchema),
    defaultValues: {
      source: "",
      amount: 0,
      notes: "",
    },
  });

  const onSubmit = async (data: IncomeSchema) => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/income", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...data,
          date: month === new Date().toISOString().slice(0, 7)
            ? new Date().toISOString()
            : month + "-01T12:00:00.000Z",
        }),
      });

      if (res.ok) {
        toast.success("Income recorded! Your balance has been updated.");
        onSaved?.();
        reset();
        setMonth(new Date().toISOString().slice(0, 7));
        setOpen(false);
      } else {
        toast.error("Failed to record income");
      }
    } catch {
      toast.error("Something went wrong");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="h-11 w-full rounded-xl bg-evergreen px-4 font-semibold text-white hover:bg-ink dark:bg-[#C7DE78] dark:text-[#17291E] dark:hover:bg-[#B8D465]">
          <Plus className="size-4" /><T>Add income</T>
        </Button>
      </DialogTrigger>
      <DialogContent 
        className="flex max-h-[90dvh] flex-col gap-0 overflow-hidden rounded-[1.75rem] border border-line bg-white p-0 shadow-2xl dark:border-[#304239] dark:bg-[#18231F] sm:max-w-[480px]"
      >
        <div className="border-b border-line bg-paper/70 p-5 pe-14 dark:border-[#304239] dark:bg-[#202D27] sm:p-6 sm:pe-14">
          <div className="flex items-start gap-3">
            <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-evergreen text-white dark:bg-[#C7DE78] dark:text-[#17291E]">
              <TrendingUp className="size-6" />
            </div>
            <DialogHeader className="gap-1">
              <DialogTitle className="text-2xl font-bold tracking-tight"><T>Add income</T></DialogTitle>
              <p className="text-sm leading-5 text-muted-foreground"><T>Choose when to record your income.</T></p>
            </DialogHeader>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="min-h-0 space-y-5 overflow-y-auto overscroll-contain p-5 sm:p-6">
          <div className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="income-month" className="flex items-center gap-2 font-semibold text-ink dark:text-[#E8EFE8]"><CalendarDays className="size-4 text-evergreen dark:text-[#C7DE78]" /><T>Income month</T></Label>
              <Input id="income-month" type="month" required value={month} onChange={e => setMonth(e.target.value)}
                className="h-12 rounded-xl" />
              <p className="text-xs text-muted-foreground"><T>Other months are recorded on the first day of the selected month.</T></p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="source" className="flex items-center gap-2 text-sm font-semibold text-ink dark:text-[#E8EFE8]">
                <Tag className="size-3.5" /><T> Income Source
              </T></Label>
              <Input
                id="source"
                placeholder={tr("e.g., Freelance Project, Gift")}
                className="h-12 rounded-xl border-line bg-paper/50 px-4 focus-visible:ring-evergreen/30 dark:bg-[#202D27]"
                {...register("source")}
              />
              {errors.source && (
                <p className="text-[10px] font-bold text-rose-500"><T>{errors.source.message}</T></p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="amount" className="flex items-center gap-2 text-sm font-semibold text-ink dark:text-[#E8EFE8]">
                <Coins className="size-3.5" /><T> Amount (MAD)
              </T></Label>
              <div className="rounded-2xl border border-evergreen/20 bg-paper/60 p-1 dark:border-[#3B5145] dark:bg-[#202D27]">
                <Input
                  id="amount"
                  type="number"
                  step="0.01"
                  placeholder="0.00"
                  className="h-14 rounded-xl border-0 bg-transparent px-3 text-2xl font-bold tracking-tight shadow-none focus-visible:ring-evergreen/30 dark:bg-transparent"
                  {...register("amount", { setValueAs: parseAmount })}
                />
              </div>
              {errors.amount && (
                <p className="text-[10px] font-bold text-rose-500"><T>{errors.amount.message}</T></p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="notes" className="flex items-center gap-2 text-sm font-semibold text-ink dark:text-[#E8EFE8]">
                <Tag className="size-3.5" /><T> Notes
              </T></Label>
              <Input
                id="notes"
                placeholder={tr("Optional details")}
                className="h-12 rounded-xl border-line bg-paper/50 px-4 focus-visible:ring-evergreen/30 dark:bg-[#202D27]"
                {...register("notes")}
              />
              {errors.notes && (
                <p className="text-[10px] font-bold text-rose-500"><T>{errors.notes.message}</T></p>
              )}
            </div>
          </div>

          <div className="border-t border-line pt-4 dark:border-[#304239]">
            <Button
              type="submit"
              disabled={isLoading}
              className="h-12 w-full rounded-xl bg-evergreen text-base font-semibold text-white hover:bg-ink dark:bg-[#C7DE78] dark:text-[#17291E] dark:hover:bg-[#B8D465]"
            >
              {isLoading ? (
                <div className="flex items-center gap-2">
                  <div className="size-4 animate-spin rounded-full border-2 border-slate-400 border-t-white" /><T>
                  Recording...
                </T></div>
              ) : (
                <T>Record income</T>
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
