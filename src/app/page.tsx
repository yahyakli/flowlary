import { T } from "@/components/locale-provider";
import { redirect } from "next/navigation";
import Link from "next/link";
import { ArrowDownToLine, ArrowUpRight, CalendarDays, Check, ClipboardList, HandCoins, LockKeyhole, Smartphone } from "lucide-react";
import { auth } from "@/lib/auth";

const features = [
  {
    icon: CalendarDays,
    title: "Plan around payday",
    description: "Keep expected pay, due dates, and targets together for the month ahead.",
  },
  {
    icon: ClipboardList,
    title: "Record what happened",
    description: "Add income, expenses, payments, and contributions when you choose to record them.",
  },
  {
    icon: HandCoins,
    title: "Keep the choice yours",
    description: "Plans never post transactions or move money. You decide what gets recorded.",
  },
];

export default async function Home() {
  const session = await auth();

  if (session?.user) {
    redirect("/dashboard");
  }

  return (
    <main className="relative overflow-hidden bg-paper text-ink transition-colors duration-300 dark:bg-[#111B17] dark:text-[#E8EFE8]">
      <section className="mx-auto grid min-h-[calc(100svh-72px)] w-full max-w-7xl items-center gap-10 px-4 py-12 sm:gap-14 sm:px-10 sm:py-16 lg:grid-cols-[1.08fr_0.92fr] lg:gap-20 lg:px-14 lg:py-24">
        <div className="max-w-2xl">
          <p className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-evergreen dark:text-[#C7DE78]">
            <span className="size-2 rounded-full bg-lime" /><T>
            Your money, on your terms
          </T></p>
          <h1 className="max-w-[13ch] font-display text-4xl leading-[1.02] tracking-[-0.045em] text-ink dark:text-[#F1F5EF] sm:text-6xl lg:text-7xl"><T>
            Plan for payday. Record it when it happens.
          </T></h1>
          <p className="mt-5 max-w-xl text-base leading-7 text-ink/70 dark:text-[#B2C0B6] sm:mt-7 sm:text-xl sm:leading-8"><T>
            Flowlary helps you see expected income, upcoming commitments, and the money you actually recorded. Nothing is paid or added automatically.
          </T></p>
          <div className="mt-7 flex flex-wrap items-center gap-3 sm:mt-9">
            <Link
              href="/register"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-evergreen px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-evergreen focus-visible:ring-offset-2 focus-visible:ring-offset-paper dark:bg-[#A8C96D] dark:text-[#142018] dark:hover:bg-[#BDD980] dark:focus-visible:ring-[#A8C96D] dark:focus-visible:ring-offset-[#111B17]"
            ><T>
              Start your plan </T><ArrowUpRight aria-hidden="true" className="size-4" />
            </Link>
            <Link
              href="/login"
              className="inline-flex min-h-12 items-center justify-center rounded-xl border border-line px-5 py-3 text-sm font-semibold text-ink transition-colors hover:border-evergreen hover:bg-white/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-evergreen focus-visible:ring-offset-2 focus-visible:ring-offset-paper dark:border-[#3B5045] dark:text-[#E8EFE8] dark:hover:border-[#A8C96D] dark:hover:bg-[#1C2A23] dark:focus-visible:ring-[#A8C96D] dark:focus-visible:ring-offset-[#111B17]"
            ><T>
              Sign in
            </T></Link>
          </div>
          <p className="mt-5 flex items-center gap-2 text-sm text-ink/60 dark:text-[#AEBBB1]">
            <LockKeyhole aria-hidden="true" className="size-4 text-evergreen dark:text-[#C7DE78]" /><T>
            Manual entry. No bank connection required.
          </T></p>
        </div>

        <div className="relative mx-auto w-full max-w-xl">
          <div aria-hidden="true" className="absolute -right-12 -top-12 size-40 rounded-full bg-lime/35 blur-3xl dark:bg-[#A8C96D]/10" />
          <div className="relative overflow-hidden rounded-[1.75rem] border border-line bg-white shadow-[0_24px_80px_-48px_rgba(23,42,37,0.35)] dark:border-[#304239] dark:bg-[#18231F] dark:shadow-[0_24px_80px_-48px_rgba(0,0,0,0.7)]">
            <div className="flex items-center justify-between border-b border-line px-5 py-4 dark:border-[#304239] sm:px-7">
              <div>
                <p className="text-sm font-semibold text-ink dark:text-[#F1F5EF]"><T>A plan you control</T></p>
                <p className="mt-1 text-xs text-ink/55 dark:text-[#9BAAA0]"><T>Planning stays separate from your ledger</T></p>
              </div>
              <span className="rounded-full bg-lime/30 px-3 py-1 text-xs font-semibold text-evergreen dark:bg-[#A8C96D]/15 dark:text-[#C7DE78]"><T>Manual</T></span>
            </div>
            <div className="grid gap-0 sm:grid-cols-2">
              <div className="p-5 sm:border-r sm:border-line dark:sm:border-[#304239] sm:p-7">
                <p className="text-xs font-semibold uppercase tracking-wide text-ink/50 dark:text-[#9BAAA0]"><T>Plan</T></p>
                <h2 className="mt-2 font-display text-2xl text-ink dark:text-[#F1F5EF]"><T>What you expect</T></h2>
                <ul className="mt-5 space-y-3 text-sm text-ink/75 dark:text-[#C2CEC4]">
                  {["Expected income", "Bills and due dates", "Savings targets"].map((item) => (
                    <li key={item} className="flex items-center gap-2.5">
                      <span className="flex size-5 items-center justify-center rounded-full bg-paper text-evergreen dark:bg-[#23332B] dark:text-[#C7DE78]">
                        <Check aria-hidden="true" className="size-3" />
                      </span>
                      <T>{item}</T>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="bg-paper/70 p-5 dark:bg-[#202D27] sm:p-7">
                <p className="text-xs font-semibold uppercase tracking-wide text-ink/50 dark:text-[#9BAAA0]"><T>Record</T></p>
                <h2 className="mt-2 font-display text-2xl text-ink dark:text-[#F1F5EF]"><T>What happened</T></h2>
                <ul className="mt-5 space-y-3 text-sm text-ink/75 dark:text-[#C2CEC4]">
                  {["Pay received", "Bill paid", "Goal contribution made"].map((item) => (
                    <li key={item} className="flex items-center gap-2.5">
                      <span className="size-2 rounded-full bg-evergreen dark:bg-[#A8C96D]" />
                      <T>{item}</T>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <div className="border-t border-line px-5 py-4 text-sm text-ink/65 dark:border-[#304239] dark:text-[#AEBBB1] sm:px-7"><T>
              Flowlary records a change only after you make it.
            </T></div>
          </div>
        </div>
      </section>

      <section id="android-app" className="border-y border-line bg-[#173F30] text-white dark:border-[#304239] dark:bg-[#152A20]">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-10 sm:py-12 lg:px-14">
          <div className="flex items-start gap-4">
            <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-white/10 text-[#C7E488]"><Smartphone aria-hidden="true" className="size-6" /></span>
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#C7E488]"><T>Flowlary for Android</T></p>
              <h2 className="mt-1 font-display text-2xl font-semibold sm:text-3xl"><T>Your money overview, on your phone.</T></h2>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-white/75"><T>Install the Android app to check your balance and record income and expenses wherever you are.</T></p>
            </div>
          </div>
          <a href="/downloads/flowlary-android.apk" download="flowlary-android.apk" className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#C7E488] px-5 py-3 text-sm font-bold text-[#193329] transition hover:bg-[#D8F09A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#173F30]">
            <ArrowDownToLine aria-hidden="true" className="size-4" /><T>Download Android app</T>
          </a>
        </div>
      </section>

      <section className="border-t border-line bg-white/60 dark:border-[#304239] dark:bg-[#151F1A]">
        <div className="mx-auto grid w-full max-w-7xl gap-x-12 gap-y-8 px-4 py-12 sm:gap-y-10 sm:px-10 sm:py-16 lg:grid-cols-[0.8fr_1.2fr] lg:px-14 lg:py-20">
          <div>
            <p className="text-sm font-semibold text-evergreen dark:text-[#C7DE78]"><T>A calmer way to manage money</T></p>
            <h2 className="mt-3 max-w-[15ch] font-display text-3xl leading-tight tracking-[-0.03em] text-ink dark:text-[#F1F5EF] sm:text-5xl"><T>
              Make a plan. Stay the one in charge.
            </T></h2>
          </div>
          <div className="grid gap-8 sm:grid-cols-3">
            {features.map(({ icon: Icon, title, description }) => (
              <article key={title} className="border-t-2 border-evergreen/20 pt-4 dark:border-[#A8C96D]/25">
                <Icon aria-hidden="true" className="size-5 text-evergreen dark:text-[#C7DE78]" />
                <h3 className="mt-4 text-base font-semibold text-ink dark:text-[#F1F5EF]"><T>{title}</T></h3>
                <p className="mt-2 text-sm leading-6 text-ink/65 dark:text-[#AEBBB1]"><T>{description}</T></p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
