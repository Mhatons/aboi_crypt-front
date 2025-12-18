"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ArrowUpRight, ArrowDownLeft, RefreshCw, TrendingUp } from "lucide-react"
import Link from "next/link"

interface QuickActionCardsProps {
  balance?: {
    total: number
    available: number
    inTrade: number
  }
}

const defaultBalance = {
  total: 125450.75,
  available: 102200.5,
  inTrade: 23250.25,
}

export function QuickActionCards({ balance = defaultBalance }: QuickActionCardsProps) {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount)
  }

  const quickActions = [
    {
      title: "Buy Crypto",
      description: "Purchase cryptocurrencies",
      icon: ArrowUpRight,
      color: "from-green-500 to-emerald-600",
      href: "/trade?action=buy",
      amount: formatCurrency(balance.available * 0.1), // Suggest 10% of available
    },
    {
      title: "Sell Crypto",
      description: "Sell your holdings",
      icon: ArrowDownLeft,
      color: "from-red-500 to-rose-600",
      href: "/trade?action=sell",
      amount: formatCurrency(balance.inTrade * 0.2), // Suggest 20% of in-trade
    },
    {
      title: "Deposit Funds",
      description: "Add money to your account",
      icon: RefreshCw,
      color: "from-blue-500 to-cyan-600",
      href: "/deposit",
      amount: "Min $100",
    },
    {
      title: "Portfolio",
      description: "View your investments",
      icon: TrendingUp,
      color: "from-purple-500 to-violet-600",
      href: "/portfolio",
      amount: formatCurrency(balance.total),
    },
  ]

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      {quickActions.map((action, index) => (
        <Card
          key={index}
          className="bg-white/5 border-white/10 backdrop-blur-md hover:bg-white/10 transition-all duration-200 group"
        >
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div className={`w-10 h-10 rounded-lg bg-gradient-to-r ${action.color} flex items-center justify-center`}>
                <action.icon className="h-5 w-5 text-white" />
              </div>
              <div className="text-right">
                <div className="text-sm font-medium text-white">{action.amount}</div>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <CardTitle className="text-white text-lg group-hover:text-purple-300 transition-colors">
                {action.title}
              </CardTitle>
              <p className="text-sm text-gray-400">{action.description}</p>
              <Link href={action.href}>
                <Button
                  className="w-full mt-3 bg-white/10 hover:bg-white/20 text-gray-200 border-white/20"
                  variant="outline"
                >
                  Get Started
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
