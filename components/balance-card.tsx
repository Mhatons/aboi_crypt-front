"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Wallet, TrendingUp } from "lucide-react"

interface BalanceCardProps {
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

export function BalanceCard({ balance = defaultBalance }: BalanceCardProps) {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 2,
    }).format(amount)
  }

  const utilizationPercentage = ((balance.inTrade / balance.total) * 100).toFixed(1)

  return (
    <Card className="bg-white/5 border-white/10 backdrop-blur-md">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-gray-300">Portfolio Balance</CardTitle>
        <Wallet className="h-4 w-4 text-purple-400" />
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          <div>
            <div className="text-2xl font-bold text-white">{formatCurrency(balance.total)}</div>
            <div className="flex items-center text-xs text-green-400">
              <TrendingUp className="h-3 w-3 mr-1" />
              <span>+2.4% today</span>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-400">Available</span>
              <span className="text-white">{formatCurrency(balance.available)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-400">In Trade</span>
              <span className="text-purple-400">{formatCurrency(balance.inTrade)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-400">Utilization</span>
              <span className="text-blue-400">{utilizationPercentage}%</span>
            </div>
          </div>

          <div className="w-full bg-gray-700 rounded-full h-2">
            <div
              className="bg-gradient-to-r from-purple-500 to-pink-500 h-2 rounded-full transition-all duration-300"
              style={{ width: `${utilizationPercentage}%` }}
            />
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
