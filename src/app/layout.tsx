import type { Metadata } from "next";
import "@fontsource-variable/manrope";
import "@fontsource-variable/newsreader";
import "@fontsource/amiri/arabic-400.css";
import "./globals.css";
import { cn } from "@/lib/utils";
import { ThemeProviderWrapper } from "@/components/theme-provider";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Toaster } from "@/components/ui/sonner";
import { SessionProvider } from "next-auth/react";
import { ScrollToTop } from "@/components/layout/ScrollToTop";
import { LocaleProvider } from "@/components/locale-provider";

export const metadata: Metadata = {
  title: {
    default: "Flowlary | Plan your money, your way",
    template: "%s | Flowlary",
  },
  description: "Plan upcoming money and record changes when you choose. Your finances stay in your hands.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      suppressHydrationWarning
      lang="en"
      className={cn("h-full antialiased font-sans")}
    >
      <body suppressHydrationWarning className="min-h-full overflow-x-hidden bg-paper text-ink antialiased transition-colors duration-300 dark:bg-[#111B17] dark:text-[#E8EFE8]">
        <LocaleProvider><ThemeProviderWrapper>
          <SessionProvider>
            <div className="relative flex min-h-screen flex-col bg-paper text-ink transition-colors duration-300 dark:bg-[#111B17] dark:text-[#E8EFE8]">
              <Navbar />
              <main className="relative flex-1">{children}</main>
              <Footer />
              <ScrollToTop />
            </div>
          </SessionProvider>
        </ThemeProviderWrapper></LocaleProvider>
        <Toaster position="top-right" richColors />
      </body>
    </html>
  );
}
