"use client"

import { LanguageSwitch } from "./LanguageSwitch";
import { T } from "@/components/locale-provider";
import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import {
  LayoutDashboard,
  Receipt,
  Target,
  History,
  Settings,
  CreditCard,
  BookOpen
} from "lucide-react"

const navItems = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/expenses", label: "Expenses", icon: Receipt },
  { href: "/goals", label: "Goals", icon: Target },
  { href: "/debts", label: "Debts", icon: CreditCard },
  { href: "/history", label: "History", icon: History },
  { href: "/settings", label: "Settings", icon: Settings },
  { href: "/guide", label: "User guide", icon: BookOpen },
]

interface SidebarProps {
  publicMenu?: boolean
  onItemClick?: () => void;
}

export function Sidebar({ onItemClick, publicMenu = false }: SidebarProps) {
  const pathname = usePathname()

  return (
    <nav className="space-y-1">
      <div className="mb-6 rounded-xl border border-line bg-paper p-4 dark:border-[#304239] dark:bg-[#202D27]">
        <p className="font-semibold text-ink dark:text-[#F1F5EF]"><T>Your money plan</T></p>
        <p className="mt-2 text-xs leading-5 text-ink/65 dark:text-[#AEBBB1]"><T>Plan ahead, then record changes when you choose.</T></p>
      </div>

      {(publicMenu ? [
        { href: "/", label: "Home", icon: LayoutDashboard },
        { href: "/login", label: "Sign in", icon: CreditCard },
        { href: "/register", label: "Get started", icon: BookOpen },
      ] : navItems).map((item) => {
        const Icon = item.icon
        const isActive = pathname === item.href

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onItemClick}
            className={cn(
              "group flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-colors duration-200",
              isActive
                ? "bg-evergreen text-white shadow-sm dark:bg-[#A8C96D] dark:text-[#142018]"
                : "text-ink/75 hover:bg-paper hover:text-ink dark:text-[#B8C6BB] dark:hover:bg-[#23332B] dark:hover:text-[#F1F5EF]"
            )}
          >
            <Icon className={cn(
              "size-5 transition-transform duration-200 group-hover:scale-110",
              isActive ? "text-white dark:text-[#142018]" : "text-ink/55 group-hover:text-ink dark:text-[#8FA095] dark:group-hover:text-[#D3DED4]"
            )} />
            <T>{item.label}</T>
            {isActive && <div className="ms-auto size-2 rounded-full bg-white/80 dark:bg-[#142018]/60" />}
          </Link>
        )
      })}
      <LanguageSwitch />
    </nav>
  )
}
