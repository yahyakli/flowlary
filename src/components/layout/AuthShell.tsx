import type { ReactNode } from "react";
import Link from "next/link";
import Image from "next/image";
import { Check } from "lucide-react";

interface AuthShellProps {
  eyebrow: string;
  title: string;
  description: string;
  children: ReactNode;
  footer: ReactNode;
}

export function AuthShell({ eyebrow, title, description, children, footer }: AuthShellProps) {
  return (
    <main className="min-h-[calc(100svh-72px)] bg-paper px-4 py-8 text-ink dark:bg-[#111B17] dark:text-[#E8EFE8] sm:px-6 sm:py-12">
      <div className="mx-auto grid w-full max-w-6xl overflow-hidden rounded-[1.75rem] border border-line bg-white shadow-[0_24px_80px_-48px_rgba(23,42,37,0.35)] dark:border-[#304239] dark:bg-[#18231F] lg:min-h-[680px] lg:grid-cols-[0.92fr_1.08fr]">
        <section className="relative hidden overflow-hidden bg-evergreen p-10 text-white dark:bg-[#1E3D31] lg:flex lg:flex-col lg:justify-between lg:p-12">
          <div aria-hidden="true" className="absolute -right-28 -top-20 size-80 rounded-full border border-white/10" />
          <div aria-hidden="true" className="absolute -bottom-32 -left-24 size-96 rounded-full border border-white/10" />
          <Link href="/" className="relative inline-flex items-center gap-3 text-lg font-semibold text-white">
            <span className="flex size-9 items-center justify-center rounded-xl bg-white/10">
              <Image src="/logo.webp" alt="" width={20} height={20} />
            </span>
            Flowlary
          </Link>
          <div className="relative max-w-md">
            <p className="text-sm font-medium text-[#D4E5B1]">A plan you control</p>
            <h2 className="mt-4 font-display text-5xl leading-[1.02] tracking-[-0.035em]">
              Know what you expect. Record what happens.
            </h2>
            <ul className="mt-8 space-y-3 text-sm text-white/80">
              {["No automatic payments", "No automatic balance changes", "Your actions stay yours"].map((item) => (
                <li key={item} className="flex items-center gap-3">
                  <span className="flex size-5 items-center justify-center rounded-full bg-white/15">
                    <Check aria-hidden="true" className="size-3" />
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <p className="relative text-xs text-white/60">Plan ahead. Stay in charge.</p>
        </section>

        <section className="flex items-center justify-center p-5 sm:p-10 lg:p-14">
          <div className="w-full max-w-md">
            <Link href="/" className="mb-10 inline-flex items-center gap-2 text-sm font-semibold text-evergreen dark:text-[#C7DE78] lg:hidden">
              <span className="flex size-8 items-center justify-center rounded-lg bg-evergreen dark:bg-[#315942]">
                <Image src="/logo.webp" alt="" width={18} height={18} />
              </span>
              Flowlary
            </Link>
            <p className="text-sm font-semibold text-evergreen dark:text-[#C7DE78]">{eyebrow}</p>
            <h1 className="mt-3 font-display text-4xl leading-tight tracking-[-0.03em] text-ink dark:text-[#F1F5EF] sm:text-5xl">{title}</h1>
            <p className="mt-3 text-sm leading-6 text-ink/65 dark:text-[#B2C0B6]">{description}</p>
            <div className="mt-8">{children}</div>
            <div className="mt-6 text-sm text-ink/65 dark:text-[#B2C0B6]">{footer}</div>
          </div>
        </section>
      </div>
    </main>
  );
}
