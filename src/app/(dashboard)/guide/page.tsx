"use client";

import { T } from "@/components/locale-provider";
import Link from "next/link";
import { BookOpen, ChartNoAxesCombined, Receipt, Target, CreditCard, History, Sparkles, Settings, ArrowUpRight } from "lucide-react";

const sections = [
  { title: "Explore your overview", icon: ChartNoAxesCombined, href: "/dashboard", action: "Open overview",
    text: "Review recorded income, expenses and net balance for a selected month. Use the monthly trend and category charts to spot changes." },
  { title: "Record spending", icon: Receipt, href: "/expenses", action: "Open expenses",
    text: "Choose Add Expense, enter a title and amount, then select a category. Choose Fixed for a regular bill or Variable for other spending. Record each payment when it happens. Use the pencil to edit a record or the trash icon to delete it." },
  { title: "Add income and plan ahead", icon: Settings, href: "/dashboard", action: "Go to dashboard",
    text: "Use Add Money on the dashboard to record one-off earnings. Set your expected salary and planning balance separately. Planning values do not change your recorded balance." },
  { title: "Set savings goals", icon: Target, href: "/goals", action: "Open goals",
    text: "Create a goal with a target and monthly contribution plan. Record contributions as you set money aside to track your progress." },
  { title: "Track debts", icon: CreditCard, href: "/debts", action: "Open debts",
    text: "Add a debt with its remaining amount and payment plan. Record payments to keep the outstanding balance up to date." },
  { title: "Review past activity", icon: History, href: "/history", action: "Open history",
    text: "Explore previous monthly cycles and export your recorded data when you need a copy." },
  { title: "Ask Flowlary AI", icon: Sparkles, href: "/dashboard", action: "Open AI tools",
    text: "Review AI insights or ask a question about your recorded finances on the dashboard. Press Enter to send and Ctrl + Enter for a new line. You have five chat requests per day. Amounts are shown in MAD." },
];

export default function GuidePage() {
  return (
    <div className="space-y-8">
      <header className="rounded-[1.5rem] border border-line bg-paper p-5 sm:p-8 dark:border-[#304239] dark:bg-[#202D27]">
        <div className="mb-4 flex size-12 items-center justify-center rounded-2xl bg-evergreen/10 text-evergreen dark:bg-[#A8C96D]/10 dark:text-[#C7DE78]">
          <BookOpen aria-hidden="true" className="size-6" />
        </div>
        <p className="text-xs font-bold uppercase tracking-widest text-evergreen dark:text-[#C7DE78]"><T>Getting started</T></p>
        <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl dark:text-[#F1F5EF]"><T>Your Flowlary guide</T></h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-ink/70 dark:text-[#B8C6BB]"><T>A practical walkthrough for recording money, planning your goals and understanding your monthly activity.</T></p>
      </header>
      <div className="grid gap-4 md:grid-cols-2">
        {sections.map(({ title, icon: Icon, href, action, text }, index) => (
          <article key={title} className="flex flex-col rounded-2xl border border-line bg-white p-5 shadow-sm dark:border-[#304239] dark:bg-[#18231F]">
            <div className="flex items-center justify-between">
              <span className="flex size-10 items-center justify-center rounded-xl bg-evergreen/10 text-evergreen dark:bg-[#A8C96D]/10 dark:text-[#C7DE78]"><Icon aria-hidden="true" className="size-5" /></span>
              <span className="font-mono text-xs text-ink/50 dark:text-[#AEBBB1]">{String(index + 1).padStart(2, "0")}</span>
            </div>
            <h2 className="mt-4 text-lg font-semibold text-ink dark:text-[#F1F5EF]"><T>{title}</T></h2>
            <p className="mt-2 flex-1 text-sm leading-6 text-ink/70 dark:text-[#B8C6BB]"><T>{text}</T></p>
            <Link href={href} className="mt-4 inline-flex w-fit items-center gap-1.5 text-sm font-semibold text-evergreen hover:underline dark:text-[#C7DE78]"><T>{action}</T><ArrowUpRight aria-hidden="true" className="size-4" /></Link>
          </article>
        ))}
      </div>
    </div>
  );
}
