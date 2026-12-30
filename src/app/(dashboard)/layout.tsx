"use client";

import { ReactNode } from "react";
import { Sidebar } from "@/components/layout/Sidebar";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-[calc(100vh-65px)] bg-paper text-ink transition-colors duration-300 dark:bg-[#111B17] dark:text-[#E8EFE8]">
      <div className="mx-auto flex w-full max-w-[1600px] items-start gap-6 px-3 py-3 sm:px-6 sm:py-6 lg:px-8 lg:py-8">
        {/* Desktop Sidebar */}
        <aside aria-label="App navigation" className="sticky top-[88px] hidden h-fit max-h-[calc(100vh-104px)] w-64 shrink-0 overflow-y-auto rounded-2xl border border-line bg-white p-4 shadow-sm lg:block dark:border-[#304239] dark:bg-[#18231F] custom-scrollbar xl:w-72 xl:p-5">
          <Sidebar />
        </aside>

        <main className="min-w-0 flex-1 rounded-2xl border border-line bg-white p-3 shadow-sm dark:border-[#304239] dark:bg-[#17221D] sm:p-5 lg:p-7">
          {children}
        </main>
      </div>
    </div>
  );
}
