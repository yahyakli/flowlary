"use client"

import { T, useLocale } from "@/components/locale-provider";
import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { ArrowDownToLine, LogOut, Menu, UserRoundPen } from "lucide-react"
import { ThemeToggle } from "@/components/ui/theme-toggle"
import { useSession, signOut } from "next-auth/react"
import { startGoogleSignIn } from "@/lib/google-auth"
import { toast } from "@/lib/i18n/notifications"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { Sidebar } from "./Sidebar"
import Image from "next/image"
import { Skeleton } from "@/components/ui/skeleton"

export function Navbar() {
  const { t: tr, locale } = useLocale();
  const pathname = usePathname()
  const { data: session, status } = useSession()
  const isAuthenticated = status === "authenticated"
  const isLoading = status === "loading"
  const [isOpen, setIsOpen] = useState(false)
  const isAppRoute = ["/dashboard", "/expenses", "/goals", "/debts", "/history", "/settings", "/guide"].some(
    (route) => pathname === route || pathname.startsWith(`${route}/`)
  )

  const getInitials = (name: string | null | undefined) => {
    if (!name) return "U"
    return name.split(" ").map(n => n[0]).join("").substring(0, 2).toUpperCase()
  }

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-white/95 shadow-sm backdrop-blur dark:border-[#304239] dark:bg-[#111B17]/95">
      <div className="mx-auto flex w-full max-w-[1600px] items-center justify-between gap-3 px-3 py-3 sm:gap-4 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-2 sm:gap-4">
          {(
            <Sheet open={isOpen} onOpenChange={setIsOpen}>
              <SheetTrigger asChild>
                <Button variant="outline" aria-label={tr("Open navigation menu")} className={`size-10 rounded-xl border-line bg-white p-0 text-ink shadow-none hover:bg-paper focus-visible:ring-evergreen dark:border-[#304239] dark:bg-[#18231F] dark:text-[#E8EFE8] dark:hover:bg-[#23332B] dark:focus-visible:ring-[#A8C96D] ${isAppRoute ? "lg:hidden" : ""}`}>
                  <Menu aria-hidden="true" className="size-4" />
                </Button>
              </SheetTrigger>
              <SheetContent side={locale === "ar" ? "right" : "left"} className="w-[min(20rem,90vw)] overflow-y-auto border-line bg-white p-5 sm:p-6 dark:border-[#304239] dark:bg-[#18231F]">
                <SheetHeader className="mb-8 items-start px-2">
                  <SheetTitle className="flex items-center gap-2 text-xl font-bold">
                    <Image src="/flowlary-mark.png" alt="" width={30} height={30} /><T>
                    Flowlary
                  </T></SheetTitle>
                </SheetHeader>
                <Sidebar publicMenu={!isAppRoute} onItemClick={() => setIsOpen(false)} />
              </SheetContent>
            </Sheet>
          )}
          
          <Link
            href={isAuthenticated ? "/dashboard" : "/"}
            className="inline-flex min-w-0 items-center gap-1.5 text-lg font-bold text-ink transition-colors sm:gap-2 sm:text-xl dark:text-slate-50"
          >
            <Image src="/flowlary-mark.png" alt="" width={34} height={34} className="size-8 shrink-0 sm:size-[34px]" />
            <span className="font-display text-lg font-semibold tracking-tight sm:text-xl"><T>Flowlary</T></span>
          </Link>
        </div>

        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <a href="/downloads/flowlary-android.apk" download="flowlary-android.apk" className="hidden min-h-10 items-center gap-2 rounded-xl border border-line px-3 text-sm font-semibold text-ink transition-colors hover:border-evergreen hover:bg-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-evergreen sm:inline-flex dark:border-[#3B5045] dark:text-[#E8EFE8] dark:hover:bg-[#1C2A23]">
            <ArrowDownToLine aria-hidden="true" className="size-4" /><T>Android app</T>
          </a>
          {isLoading ? (
            <div className="flex items-center gap-3">
              {/* Theme Toggle Skeleton - matching the shape and border of the real button */}
              <Skeleton className="size-10 rounded-full border border-slate-200/50 bg-slate-100/50 dark:border-slate-800 dark:bg-slate-900/50" />
              
              {/* Auth Button Skeleton - Pill shape like the dropdown */}
              <div className="flex h-10 items-center gap-2 rounded-full border border-slate-200 bg-slate-50/50 p-1 pe-3 dark:border-slate-800 dark:bg-slate-900/50">
                <Skeleton className="size-8 rounded-full bg-slate-200/60 dark:bg-slate-800" />
                <Skeleton className="h-4 w-12 rounded-lg bg-slate-200/60 dark:bg-slate-800" />
              </div>
            </div>
          ) : (
            <>
              <ThemeToggle />
              {isAuthenticated ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button aria-label={`Account menu${session?.user?.name ? ` for ${session.user.name}` : ""}`} className="flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 p-1 pe-2 transition-all hover:bg-slate-100 sm:pe-3 dark:border-slate-800 dark:bg-slate-900/90 dark:hover:bg-slate-800">
                      <Avatar className="size-8">
                        <AvatarImage src={session?.user?.image || ""} alt={session?.user?.name || ""} />
                        <AvatarFallback className="bg-cyan-500 text-xs text-white">
                          {getInitials(session?.user?.name)}
                        </AvatarFallback>
                      </Avatar>
                  <span className="hidden text-sm font-medium text-ink/75 sm:inline dark:text-[#D3DED4]">
                        {session?.user?.name?.split(" ")[0]}
                      </span>
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent 
                    align="end" 
                    className="w-48 rounded-2xl border bg-white border-slate-200 p-1.5 shadow-xl dark:border-slate-800 dark:bg-slate-900"
                  >
                    <DropdownMenuItem
                      onClick={() => void startGoogleSignIn(pathname || "/dashboard").catch(() => toast.error("Could not start Google sign-in. Please try again."))}
                      className="group flex cursor-pointer items-center rounded-xl px-3 py-2.5 text-ink transition-all hover:bg-paper dark:text-[#E8EFE8] dark:hover:bg-[#1C2A23]"
                    >
                      <UserRoundPen className="me-2 size-4" /><T>
                      Switch Google account
                    </T></DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => signOut({ redirectTo: "/" })}
                      className="group flex cursor-pointer items-center rounded-xl px-3 py-2.5 text-red-600 transition-all hover:bg-red-50 hover:text-red-700 dark:text-red-400 dark:hover:bg-red-950/40 dark:hover:text-red-300"
                    >
                      <LogOut className="me-2 size-4 transition-transform group-hover:-translate-x-0.5" /><T>
                      Sign out
                    </T></DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <>
                  <Link
                    href="/register"
                    className="hidden min-h-10 items-center rounded-xl bg-evergreen px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-evergreen focus-visible:ring-offset-2 sm:inline-flex"
                  ><T>
                    Get started
                  </T></Link>
                  <Link
                    href="/login"
                    className="rounded-xl border border-line bg-white px-3 py-2.5 text-sm font-semibold text-ink transition-colors hover:border-evergreen sm:px-5 dark:border-slate-800 dark:bg-slate-900/90 dark:text-slate-300 dark:hover:bg-slate-800"
                  ><T>
                    Sign in
                  </T></Link>
                </>
              )}
            </>
          )}
        </div>
      </div>
    </header>
  )
}
