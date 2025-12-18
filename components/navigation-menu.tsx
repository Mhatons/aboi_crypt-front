"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

const navigation = [
  { name: "Dashboard", href: "/dashboard" },
  { name: "Trade", href: "/trade" },
  { name: "Portfolio", href: "/portfolio" },
  { name: "Deposit", href: "/deposit" },
  { name: "Withdraw", href: "/withdraw" },
  { name: "Wallet Connect", href: "/wallet-connect" },
]

export function NavigationMenu() {
  const pathname = usePathname()

  return (
    <nav className="flex space-x-8">
      {navigation.map((item) => (
        <Link
          key={item.name}
          href={item.href}
          className={cn(
            "text-sm font-medium transition-colors hover:text-purple-300",
            pathname === item.href ? "text-purple-400 border-b-2 border-purple-400 pb-1" : "text-gray-300",
          )}
        >
          {item.name}
        </Link>
      ))}
      {/* <Link href="/profile">
        <Button variant="ghost" className="w-full justify-start">
          Profile
        </Button>
      </Link> */}
    </nav>
  )
}
