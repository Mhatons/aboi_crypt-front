"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { TrendingUp, TrendingDown, DollarSign, PieChart, Target, Activity } from "lucide-react"

interface PortfolioOverviewProps {
  portfolio: {
    totalValue: number
    totalInvested: number
    totalPnL: number
    totalPnLPercentage: number
    dayChange: number
    dayChangePercentage: number
    holdings: Array<{
      symbol: string
      name: string
      allocation: number
      pnlPercentage: number
    }>
  }
}

export function PortfolioOverview({ portfolio }: PortfolioOverviewProps) {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 2,
    }).format(amount)
  }

  const formatPercentage = (percentage: number) => {
    return `${percentage >= 0 ? "+" : ""}${percentage.toFixed(2)}%`
  }

  const bestPerformer = portfolio.holdings.reduce((best, current) =>
    current.pnlPercentage > best.pnlPercentage ? current : best,
  )

  const largestHolding = portfolio.holdings.reduce((largest, current) =>
    current.allocation > largest.allocation ? current : largest,
  )

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      {/* Total Portfolio Value */}
      <Card className="bg-white/5 border-white/10 backdrop-blur-sm">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-gray-300">Total Portfolio Value</CardTitle>
          <DollarSign className="h-4 w-4 text-green-400" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-white">{formatCurrency(portfolio.totalValue)}</div>
          <div className="flex items-center space-x-2 mt-2">
            {portfolio.dayChangePercentage >= 0 ? (
              <TrendingUp className="h-4 w-4 text-green-400" />
            ) : (
              <TrendingDown className="h-4 w-4 text-red-400" />
            )}
            <span
              className={`text-sm font-medium ${
                portfolio.dayChangePercentage >= 0 ? "text-green-400" : "text-red-400"
              }`}
            >
              {formatPercentage(portfolio.dayChangePercentage)} today
            </span>
          </div>
          <p className="text-xs text-gray-400 mt-1">
            {portfolio.dayChangePercentage >= 0 ? "+" : ""}
            {formatCurrency(portfolio.dayChange)} today
          </p>
        </CardContent>
      </Card>

      {/* Total P&L */}
      <Card className="bg-white/5 border-white/10 backdrop-blur-sm">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-gray-300">Total P&L</CardTitle>
          <Activity className="h-4 w-4 text-purple-400" />
        </CardHeader>
        <CardContent>
          <div className={`text-2xl font-bold ${portfolio.totalPnL >= 0 ? "text-green-400" : "text-red-400"}`}>
            {portfolio.totalPnL >= 0 ? "+" : ""}
            {formatCurrency(portfolio.totalPnL)}
          </div>
          <div className="flex items-center space-x-2 mt-2">
            <Badge
              className={
                portfolio.totalPnLPercentage >= 0
                  ? "bg-green-500/20 text-green-400 border-green-500/30"
                  : "bg-red-500/20 text-red-400 border-red-500/30"
              }
            >
              {formatPercentage(portfolio.totalPnLPercentage)}
            </Badge>
          </div>
          <p className="text-xs text-gray-400 mt-1">Since inception</p>
        </CardContent>
      </Card>

      {/* Best Performer */}
      <Card className="bg-white/5 border-white/10 backdrop-blur-sm">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-gray-300">Best Performer</CardTitle>
          <Target className="h-4 w-4 text-yellow-400" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-white">{bestPerformer.symbol}</div>
          <div className="flex items-center space-x-2 mt-2">
            <TrendingUp className="h-4 w-4 text-green-400" />
            <span className="text-sm font-medium text-green-400">{formatPercentage(bestPerformer.pnlPercentage)}</span>
          </div>
          <p className="text-xs text-gray-400 mt-1">{bestPerformer.name}</p>
        </CardContent>
      </Card>

      {/* Largest Holding */}
      <Card className="bg-white/5 border-white/10 backdrop-blur-sm">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-gray-300">Largest Holding</CardTitle>
          <PieChart className="h-4 w-4 text-blue-400" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-white">{largestHolding.symbol}</div>
          <div className="flex items-center space-x-2 mt-2">
            <Badge className="bg-blue-500/20 text-blue-400 border-blue-500/30">
              {largestHolding.allocation.toFixed(1)}%
            </Badge>
          </div>
          <p className="text-xs text-gray-400 mt-1">of portfolio</p>
        </CardContent>
      </Card>
    </div>
  )
}
