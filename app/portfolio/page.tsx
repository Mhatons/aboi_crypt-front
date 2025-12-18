"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { DashboardHeader } from "@/components/dashboard-header"
import { PortfolioOverview } from "@/components/portfolio-overview"
import { PortfolioChart } from "@/components/portfolio-chart"
import { HoldingsTable } from "@/components/holdings-table"
import { PortfolioAnalytics } from "@/components/portfolio-analytics"
import { TransactionHistory } from "@/components/transaction-history"
import { TrendingUp, Wallet, PieChart, BarChart3, RefreshCw, Download, Settings } from "lucide-react"
import { useRealTimeCrypto } from "@/hooks/use-real-time-crypto"
import Link from "next/link"

// Mock portfolio data
const portfolioData = {
  totalValue: 125450.75,
  totalInvested: 98750.0,
  totalPnL: 26700.75,
  totalPnLPercentage: 27.04,
  dayChange: 2847.32,
  dayChangePercentage: 2.32,
  holdings: [
    {
      id: "bitcoin",
      symbol: "BTC",
      name: "Bitcoin",
      amount: 1.25,
      avgBuyPrice: 78500.0,
      currentPrice: 102847.32,
      value: 128559.15,
      pnl: 30559.15,
      pnlPercentage: 31.17,
      allocation: 51.2,
      dayChange: 1.8,
    },
    {
      id: "ethereum",
      symbol: "ETH",
      name: "Ethereum",
      amount: 15.5,
      avgBuyPrice: 2200.0,
      currentPrice: 3842.67,
      value: 59561.39,
      pnl: 25461.39,
      pnlPercentage: 74.59,
      allocation: 23.7,
      dayChange: 2.1,
    },
    {
      id: "cardano",
      symbol: "ADA",
      name: "Cardano",
      amount: 25000,
      avgBuyPrice: 0.45,
      currentPrice: 0.89,
      value: 22250.0,
      pnl: 10750.0,
      pnlPercentage: 95.56,
      allocation: 8.9,
      dayChange: -0.8,
    },
    {
      id: "solana",
      symbol: "SOL",
      name: "Solana",
      amount: 85,
      avgBuyPrice: 95.0,
      currentPrice: 198.5,
      value: 16872.5,
      pnl: 8797.5,
      pnlPercentage: 109.06,
      allocation: 6.7,
      dayChange: 3.2,
    },
    {
      id: "chainlink",
      symbol: "LINK",
      name: "Chainlink",
      amount: 750,
      avgBuyPrice: 12.5,
      currentPrice: 23.45,
      value: 17587.5,
      pnl: 8212.5,
      pnlPercentage: 87.73,
      allocation: 7.0,
      dayChange: 1.5,
    },
    {
      id: "polygon",
      symbol: "MATIC",
      name: "Polygon",
      amount: 5000,
      avgBuyPrice: 0.85,
      currentPrice: 1.12,
      value: 5600.0,
      pnl: 1350.0,
      pnlPercentage: 31.76,
      allocation: 2.2,
      dayChange: -1.2,
    },
  ],
}

export default function PortfolioPage() {
  const { cryptoData, loading, refreshData } = useRealTimeCrypto()
  const [timeframe, setTimeframe] = useState("1D")
  const [sortBy, setSortBy] = useState("value")
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc")

  // Update portfolio with real-time prices
  const [portfolio, setPortfolio] = useState(portfolioData)

  useEffect(() => {
    if (cryptoData.length > 0) {
      const updatedHoldings = portfolio.holdings.map((holding) => {
        const cryptoPrice = cryptoData.find((crypto) => crypto.id === holding.id)
        if (cryptoPrice) {
          const newValue = holding.amount * cryptoPrice.current_price
          const newPnL = newValue - holding.amount * holding.avgBuyPrice
          const newPnLPercentage = (newPnL / (holding.amount * holding.avgBuyPrice)) * 100

          return {
            ...holding,
            currentPrice: cryptoPrice.current_price,
            value: newValue,
            pnl: newPnL,
            pnlPercentage: newPnLPercentage,
            dayChange: cryptoPrice.price_change_percentage_24h,
          }
        }
        return holding
      })

      // Recalculate totals
      const totalValue = updatedHoldings.reduce((sum, holding) => sum + holding.value, 0)
      const totalPnL = updatedHoldings.reduce((sum, holding) => sum + holding.pnl, 0)
      const totalPnLPercentage = (totalPnL / portfolio.totalInvested) * 100

      // Update allocations
      const holdingsWithAllocation = updatedHoldings.map((holding) => ({
        ...holding,
        allocation: (holding.value / totalValue) * 100,
      }))

      setPortfolio({
        ...portfolio,
        totalValue,
        totalPnL,
        totalPnLPercentage,
        holdings: holdingsWithAllocation,
      })
    }
  }, [cryptoData])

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

  const exportPortfolio = () => {
    const csvContent = [
      ["Asset", "Symbol", "Amount", "Current Price", "Value", "Avg Buy Price", "P&L", "P&L %", "Allocation %"].join(
        ",",
      ),
      ...portfolio.holdings.map((holding) =>
        [
          holding.name,
          holding.symbol,
          holding.amount,
          holding.currentPrice,
          holding.value,
          holding.avgBuyPrice,
          holding.pnl,
          holding.pnlPercentage,
          holding.allocation,
        ].join(","),
      ),
    ].join("\n")

    const blob = new Blob([csvContent], { type: "text/csv" })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `portfolio-${new Date().toISOString().split("T")[0]}.csv`
    a.click()
    window.URL.revokeObjectURL(url)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      <DashboardHeader />

      <main className="container mx-auto px-4 py-6">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-purple-500/20 rounded-lg">
                  <PieChart className="h-6 w-6 text-purple-400" />
                </div>
                <div>
                  <h1 className="text-3xl font-bold text-white">Portfolio</h1>
                  <p className="text-gray-400">Track your cryptocurrency investments</p>
                </div>
              </div>

              <div className="flex items-center space-x-3">
                <Button
                  variant="outline"
                  onClick={exportPortfolio}
                  className="border-white/20 text-white hover:bg-white/10 bg-transparent"
                >
                  <Download className="mr-2 h-4 w-4" />
                  Export
                </Button>
                <Button
                  variant="outline"
                  onClick={refreshData}
                  disabled={loading}
                  className="border-white/20 text-white hover:bg-white/10 bg-transparent"
                >
                  <RefreshCw className={`mr-2 h-4 w-4 ${loading ? "animate-spin" : ""}`} />
                  Refresh
                </Button>
                <Link href="/settings">
                  <Button variant="outline" className="border-white/20 text-white hover:bg-white/10 bg-transparent">
                    <Settings className="mr-2 h-4 w-4" />
                    Settings
                  </Button>
                </Link>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <Link href="/dashboard">
                <Button variant="outline" className="border-purple-500/50 text-purple-300 hover:bg-purple-500/20 hover:text-purple-200 hover:border-purple-400/70 bg-purple-500/10">
                  ← Back to Dashboard
                </Button>
              </Link>
            </div>
          </div>

          {/* Portfolio Overview */}
          <PortfolioOverview portfolio={portfolio} />

          {/* Main Content */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
            {/* Portfolio Chart */}
            <div className="lg:col-span-2">
              <Card className="bg-white/5 border-white/10 backdrop-blur-sm">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-white">Portfolio Performance</CardTitle>
                      <CardDescription className="text-gray-300">Track your portfolio value over time</CardDescription>
                    </div>
                    <div className="flex space-x-2">
                      {["1D", "1W", "1M", "3M", "1Y", "ALL"].map((period) => (
                        <Button
                          key={period}
                          variant={timeframe === period ? "default" : "outline"}
                          size="sm"
                          onClick={() => setTimeframe(period)}
                          className={
                            timeframe === period
                              ? "bg-purple-600 hover:bg-purple-700 text-white"
                              : "border-white/20 text-white hover:bg-white/10"
                          }
                        >
                          {period}
                        </Button>
                      ))}
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <PortfolioChart portfolio={portfolio} timeframe={timeframe} />
                </CardContent>
              </Card>
            </div>

            {/* Portfolio Analytics */}
            <div className="space-y-6">
              <PortfolioAnalytics portfolio={portfolio} />
            </div>
          </div>

          {/* Holdings and Transactions */}
          <Tabs defaultValue="holdings" className="space-y-6">
            <TabsList className="bg-white/5 border-white/10">
              <TabsTrigger value="holdings" className="text-white data-[state=active]:bg-purple-500">
                <Wallet className="mr-2 h-4 w-4" />
                Holdings
              </TabsTrigger>
              <TabsTrigger value="transactions" className="text-white data-[state=active]:bg-purple-500">
                <BarChart3 className="mr-2 h-4 w-4" />
                Transactions
              </TabsTrigger>
              <TabsTrigger value="analytics" className="text-white data-[state=active]:bg-purple-500">
                <TrendingUp className="mr-2 h-4 w-4" />
                Analytics
              </TabsTrigger>
            </TabsList>

            <TabsContent value="holdings">
              <HoldingsTable
                holdings={portfolio.holdings}
                sortBy={sortBy}
                sortOrder={sortOrder}
                onSort={(field, order) => {
                  setSortBy(field)
                  setSortOrder(order)
                }}
              />
            </TabsContent>

            <TabsContent value="transactions">
              <TransactionHistory />
            </TabsContent>

            <TabsContent value="analytics">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card className="bg-white/5 border-white/10 backdrop-blur-sm">
                  <CardHeader>
                    <CardTitle className="text-white">Risk Analysis</CardTitle>
                    <CardDescription className="text-gray-300">
                      Portfolio risk metrics and diversification
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex justify-between items-center">
                        <span className="text-gray-400">Portfolio Beta</span>
                        <span className="text-white font-medium">1.24</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-gray-400">Sharpe Ratio</span>
                        <span className="text-white font-medium">2.18</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-gray-400">Max Drawdown</span>
                        <span className="text-red-400 font-medium">-18.5%</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-gray-400">Volatility (30d)</span>
                        <span className="text-yellow-400 font-medium">24.8%</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-gray-400">Diversification Score</span>
                        <Badge className="bg-green-500/20 text-green-400 border-green-500/30">Good (7.2/10)</Badge>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-white/5 border-white/10 backdrop-blur-sm">
                  <CardHeader>
                    <CardTitle className="text-white">Performance Metrics</CardTitle>
                    <CardDescription className="text-gray-300">Key performance indicators</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex justify-between items-center">
                        <span className="text-gray-400">Total Return</span>
                        <span className="text-green-400 font-medium">
                          {formatPercentage(portfolio.totalPnLPercentage)}
                        </span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-gray-400">Annualized Return</span>
                        <span className="text-green-400 font-medium">+45.2%</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-gray-400">Best Performer</span>
                        <span className="text-purple-400 font-medium">SOL (+109%)</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-gray-400">Worst Performer</span>
                        <span className="text-orange-400 font-medium">BTC (+31%)</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-gray-400">Win Rate</span>
                        <span className="text-blue-400 font-medium">83.3%</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </main>
    </div>
  )
}
