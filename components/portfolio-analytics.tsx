"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { PieChart, BarChart3, TrendingUp, TrendingDown } from "lucide-react"

interface PortfolioAnalyticsProps {
  portfolio: {
    holdings: Array<{
      symbol: string
      name: string
      allocation: number
      pnl: number
      pnlPercentage: number
      value: number
    }>
  }
}

export function PortfolioAnalytics({ portfolio }: PortfolioAnalyticsProps) {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount)
  }

  const formatPercentage = (percentage: number) => {
    return `${percentage >= 0 ? "+" : ""}${percentage.toFixed(2)}%`
  }

  // Colors for the pie chart
  const colors = [
    "#8B5CF6", // Purple
    "#06B6D4", // Cyan
    "#10B981", // Emerald
    "#F59E0B", // Amber
    "#EF4444", // Red
    "#8B5CF6", // Purple (repeat)
  ]

  // Calculate pie chart data
  const pieRadius = 80
  const pieCenter = 100
  let cumulativePercentage = 0

  const pieSlices = portfolio.holdings.map((holding, index) => {
    const startAngle = (cumulativePercentage / 100) * 2 * Math.PI - Math.PI / 2
    const endAngle = ((cumulativePercentage + holding.allocation) / 100) * 2 * Math.PI - Math.PI / 2

    const x1 = pieCenter + pieRadius * Math.cos(startAngle)
    const y1 = pieCenter + pieRadius * Math.sin(startAngle)
    const x2 = pieCenter + pieRadius * Math.cos(endAngle)
    const y2 = pieCenter + pieRadius * Math.sin(endAngle)

    const largeArcFlag = holding.allocation > 50 ? 1 : 0

    const pathData = [
      `M ${pieCenter} ${pieCenter}`,
      `L ${x1} ${y1}`,
      `A ${pieRadius} ${pieRadius} 0 ${largeArcFlag} 1 ${x2} ${y2}`,
      "Z",
    ].join(" ")

    cumulativePercentage += holding.allocation

    return {
      ...holding,
      pathData,
      color: colors[index % colors.length],
      startAngle,
      endAngle,
    }
  })

  return (
    <div className="space-y-6">
      {/* Asset Allocation */}
      <Card className="bg-white/5 border-white/10 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="text-white flex items-center">
            <PieChart className="mr-2 h-5 w-5" />
            Asset Allocation
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center mb-4">
            <svg width="200" height="200" viewBox="0 0 200 200">
              {pieSlices.map((slice, index) => (
                <g key={slice.symbol}>
                  <path
                    d={slice.pathData}
                    fill={slice.color}
                    className="hover:opacity-80 transition-opacity cursor-pointer"
                  >
                    <title>{`${slice.symbol}: ${slice.allocation.toFixed(1)}%`}</title>
                  </path>
                </g>
              ))}
            </svg>
          </div>
          <div className="space-y-2">
            {portfolio.holdings.map((holding, index) => (
              <div key={holding.symbol} className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: colors[index % colors.length] }} />
                  <span className="text-white font-medium">{holding.symbol}</span>
                  <span className="text-gray-400 text-sm">{holding.name}</span>
                </div>
                <div className="text-right">
                  <div className="text-white font-medium">{holding.allocation.toFixed(1)}%</div>
                  <div className="text-gray-400 text-sm">{formatCurrency(holding.value)}</div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Performance Chart */}
      <Card className="bg-white/5 border-white/10 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="text-white flex items-center">
            <BarChart3 className="mr-2 h-5 w-5" />
            Performance Overview
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {portfolio.holdings.map((holding, index) => {
              const maxPnL = Math.max(...portfolio.holdings.map((h) => Math.abs(h.pnl)))
              const barWidth = (Math.abs(holding.pnl) / maxPnL) * 100

              return (
                <div key={holding.symbol} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <span className="text-white font-medium w-12">{holding.symbol}</span>
                      <Badge
                        className={
                          holding.pnlPercentage >= 0
                            ? "bg-green-500/20 text-green-400 border-green-500/30"
                            : "bg-red-500/20 text-red-400 border-red-500/30"
                        }
                      >
                        {formatPercentage(holding.pnlPercentage)}
                      </Badge>
                    </div>
                    <div className="flex items-center space-x-2">
                      {holding.pnl >= 0 ? (
                        <TrendingUp className="h-4 w-4 text-green-400" />
                      ) : (
                        <TrendingDown className="h-4 w-4 text-red-400" />
                      )}
                      <span className={`font-medium ${holding.pnl >= 0 ? "text-green-400" : "text-red-400"}`}>
                        {holding.pnl >= 0 ? "+" : ""}
                        {formatCurrency(holding.pnl)}
                      </span>
                    </div>
                  </div>
                  <div className="w-full bg-white/10 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full ${holding.pnl >= 0 ? "bg-green-500" : "bg-red-500"}`}
                      style={{ width: `${barWidth}%` }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>

      {/* Portfolio Stats */}
      <Card className="bg-white/5 border-white/10 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="text-white">Portfolio Statistics</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-gray-400 text-sm">Total Assets</p>
              <p className="text-white font-semibold">{portfolio.holdings.length}</p>
            </div>
            <div>
              <p className="text-gray-400 text-sm">Largest Holding</p>
              <p className="text-white font-semibold">
                {
                  portfolio.holdings.reduce((max, holding) => (holding.allocation > max.allocation ? holding : max))
                    .symbol
                }{" "}
                (
                {portfolio.holdings
                  .reduce((max, holding) => (holding.allocation > max.allocation ? holding : max))
                  .allocation.toFixed(1)}
                %)
              </p>
            </div>
            <div>
              <p className="text-gray-400 text-sm">Best Performer</p>
              <p className="text-green-400 font-semibold">
                {
                  portfolio.holdings.reduce((max, holding) =>
                    holding.pnlPercentage > max.pnlPercentage ? holding : max,
                  ).symbol
                }{" "}
                (
                {formatPercentage(
                  portfolio.holdings.reduce((max, holding) =>
                    holding.pnlPercentage > max.pnlPercentage ? holding : max,
                  ).pnlPercentage,
                )}
                )
              </p>
            </div>
            <div>
              <p className="text-gray-400 text-sm">Diversification</p>
              <Badge className="bg-green-500/20 text-green-400 border-green-500/30">Good</Badge>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
