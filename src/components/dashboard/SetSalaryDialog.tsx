"use client";

import { T, useLocale } from "@/components/locale-provider";
import { parseAmount } from "@/lib/utils/amount";
import { payDayExplanation } from "@/lib/i18n/translate";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { salarySchema, SalarySchema } from "@/lib/validations/salary.schema";
import { useSalaryStore } from "@/store/useSalaryStore";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Wallet, Landmark, Calendar, Coins, Info, ArrowRight } from "lucide-react";

export function SetSalaryDialog() {
  const { locale } = useLocale();
  const [open, setOpen] = useState(false);
  const { salary, payDay, initialBalance, isLoading, updateSalary, fetchSalary } = useSalaryStore();

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm<SalarySchema>({
    resolver: zodResolver(salarySchema),
    defaultValues: {
      amount: salary,
      payDay: payDay,
      initialBalance: initialBalance,
      frequency: "monthly",
    },
  });

  const watchedPayDay = watch("payDay");

  useEffect(() => {
    if (open) {
      fetchSalary();
    }
  }, [open, fetchSalary]);

  useEffect(() => {
    reset({
      amount: salary,
      payDay: payDay,
      initialBalance: initialBalance,
      frequency: "monthly",
    });
  }, [salary, payDay, initialBalance, reset]);

  const onSubmit = async (data: SalarySchema) => {
    if (await updateSalary(data)) setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button className="group flex w-full items-center gap-3 rounded-2xl border border-line bg-white px-4 py-3 text-start transition-colors hover:border-evergreen/40 hover:bg-paper/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-evergreen dark:border-[#304239] dark:bg-[#18231F] dark:hover:bg-[#202D27] dark:focus-visible:ring-[#C7DE78]">
          <div className="flex size-10 items-center justify-center rounded-xl bg-evergreen/10 text-evergreen dark:bg-[#C7DE78]/10 dark:text-[#C7DE78]">
            <Landmark className="size-5" />
          </div>
          <div className="text-start">
            <p className="text-xs font-medium text-ink/60 dark:text-[#AEBBB1]"><T>Monthly plan</T></p>
            <p className="text-sm font-semibold text-ink dark:text-[#F1F5EF]"><T>Set salary</T></p>
          </div>
        </button>
      </DialogTrigger>
      <DialogContent
        className="flex max-h-[90dvh] flex-col gap-0 overflow-hidden overscroll-contain rounded-[1.75rem] border border-line bg-white p-0 shadow-2xl dark:border-[#304239] dark:bg-[#18231F] sm:max-w-[520px]"
      >
        <div className="border-b border-line bg-paper/70 p-5 pe-14 dark:border-[#304239] dark:bg-[#202D27] sm:p-6 sm:pe-14">
          <DialogHeader className="flex-row items-start gap-3">
            <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-evergreen text-white dark:bg-[#C7DE78] dark:text-[#17291E]"><Landmark className="size-6" /></div>
            <div className="space-y-1">
            <DialogTitle className="text-2xl font-semibold tracking-tight text-ink dark:text-[#F1F5EF]"><T>
              Financial Foundation
            </T></DialogTitle>
            <p className="text-sm leading-5 text-muted-foreground"><T>
              Save your expected pay and planning balance. These values do not change recorded money.
            </T></p>
            </div>
          </DialogHeader>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="min-h-0 flex-1 space-y-5 overflow-y-auto overscroll-contain p-5 sm:p-6">
          <div className="space-y-5">
            {/* Monthly Salary */}
            <div className="space-y-2">
              <Label htmlFor="amount" className="flex items-center gap-2 font-semibold text-ink dark:text-[#E8EFE8]">
                <Wallet className="size-4 text-evergreen dark:text-[#C7DE78]" /><T> Monthly Net Salary (MAD)
              </T></Label>
              <div className="relative group">
                <Input
                  id="amount"
                  type="number"
                  step="0.01"
                  placeholder="0.00"
                  className="h-14 rounded-xl border-line bg-paper/50 px-4 text-xl font-semibold focus-visible:ring-evergreen/30 dark:border-[#3B5145] dark:bg-[#202D27]"
                  {...register("amount", { setValueAs: parseAmount })}
                />
                <div className="absolute end-12 top-1/2 -translate-y-1/2 text-xs font-semibold text-ink/50"><T>
                  MAD
                </T></div>
              </div>
              {errors.amount && (
                <p className="text-[10px] font-bold text-rose-500"><T>{errors.amount.message}</T></p>
              )}
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              {/* Current Balance */}
              <div className="space-y-2">
                <Label htmlFor="initialBalance" className="flex items-center gap-2 font-semibold text-ink dark:text-[#E8EFE8]">
                  <Coins className="size-3.5" /><T> Planning Balance
                </T></Label>
                <Input
                  id="initialBalance"
                  type="number"
                  step="0.01"
                  placeholder="0.00"
                  className="h-12 rounded-xl border-line bg-paper/50 px-4 font-medium dark:border-[#3B5145] dark:bg-[#202D27]"
                  {...register("initialBalance", { setValueAs: parseAmount })}
                />
              </div>

              {/* Pay Day */}
              <div className="space-y-2">
                <Label htmlFor="payDay" className="flex items-center gap-2 font-semibold text-ink dark:text-[#E8EFE8]">
                  <Calendar className="size-3.5" /><T> Pay Day (1-31)
                </T></Label>
                <Input
                  id="payDay"
                  type="number"
                  min="1"
                  max="31"
                  className="h-12 rounded-xl border-line bg-paper/50 px-4 font-medium dark:border-[#3B5145] dark:bg-[#202D27]"
                  {...register("payDay", { valueAsNumber: true })}
                />
              </div>
            </div>

            {/* Pay Day Explanation Box */}
            <div className="rounded-2xl border border-line bg-paper/70 p-4 dark:border-[#304239] dark:bg-[#202D27]">
              <div className="flex gap-3">
                <Info className="mt-0.5 size-4 shrink-0 text-evergreen dark:text-[#C7DE78]" />
                <div className="space-y-1">
                  <p className="text-xs font-semibold text-ink dark:text-[#E8EFE8]"><T>About Typical Pay Day</T></p>
                  <p className="text-xs leading-5 text-ink/65 dark:text-[#AEBBB1]">
                    {payDayExplanation(watchedPayDay || payDay, locale)}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <DialogFooter className="border-t border-line pt-4 dark:border-[#304239]">
            <Button
              type="submit"
              disabled={isLoading}
              className="h-12 w-full rounded-xl bg-evergreen text-base font-semibold text-white hover:bg-ink dark:bg-[#C7DE78] dark:text-[#17291E] dark:hover:bg-[#B8D465] disabled:opacity-50"
            >
              {isLoading ? (
                <div className="flex items-center gap-2">
                  <div className="size-4 animate-spin rounded-full border-2 border-white/30 border-t-white" /><T>
                  Updating...
                </T></div>
              ) : (
                <div className="flex items-center gap-2"><T>
                  Securely Save Details
                  </T><ArrowRight className="size-4" />
                </div>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

