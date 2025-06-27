"use client"

import { useState, useEffect } from "react"
import { TrendingUp, TrendingDown } from "lucide-react"

interface PortfolioChartProps {
  portfolio: {
    totalValue: number
    totalPnL: number
    totalPnLPercentage: number
  }
  timeframe: string
}

interface ChartData {
  date: string
  value: number
  change: number
}

export function PortfolioChart({ portfolio, timeframe }: PortfolioChartProps) {
  const [chartData, setChartData] = useState<ChartData[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Generate realistic portfolio data based on timeframe
    const generateChartData = () => {
      const data: ChartData[] = []
      const currentValue = portfolio.totalValue
      const days =
        timeframe === "1D"
          ? 1
          : timeframe === "1W"
            ? 7
            : timeframe === "1M"
              ? 30
              : timeframe === "3M"
                ? 90
                : timeframe === "1Y"
                  ? 365
                  : 730

      // Start from a lower value to show growth
      const startValue = currentValue * (1 - portfolio.totalPnLPercentage / 100)

      for (let i = days; i >= 0; i--) {
        const date = new Date()
        date.setDate(date.getDate() - i)

        // Create realistic growth curve with some volatility
        const progress = (days - i) / days
        const baseGrowth = startValue + (currentValue - startValue) * progress
        const volatility = Math.sin(progress * Math.PI * 4) * (currentValue * 0.02) // 2% volatility
        const value = baseGrowth + volatility

        const prevValue = i === days ? startValue : data[data.length - 1]?.value || startValue
        const change = ((value - prevValue) / prevValue) * 100

        data.push({
          date: date.toISOString().split("T")[0],
          value: Math.max(0, value),
          change,
        })
      }

      return data
    }

    setLoading(true)
    // Simulate loading
    const timer = setTimeout(() => {
      setChartData(generateChartData())
      setLoading(false)
    }, 100)

    return () => clearTimeout(timer)
  }, [portfolio, timeframe])

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount)
  }

  if (loading || chartData.length === 0) {
    return (
      <div className="h-80 flex items-center justify-center">
        <div className="animate-pulse text-gray-400">Loading Portfolio Chart...</div>
      </div>
    )
  }

  const startValue = chartData[0]?.value || 0
  const endValue = chartData[chartData.length - 1]?.value || 0
  const totalChange = ((endValue - startValue) / startValue) * 100
  const maxValue = Math.max(...chartData.map((d) => d.value))
  const minValue = Math.min(...chartData.map((d) => d.value))

  // Create SVG path for the area chart
  const width = 800
  const height = 300
  const padding = 40

  const xScale = (index: number) => padding + (index / (chartData.length - 1)) * (width - 2 * padding)
  const yScale = (value: number) =>
    height - padding - ((value - minValue) / (maxValue - minValue)) * (height - 2 * padding)

  const pathData = chartData.map((d, i) => `${i === 0 ? "M" : "L"} ${xScale(i)} ${yScale(d.value)}`).join(" ")
  const areaData = `${pathData} L ${xScale(chartData.length - 1)} ${height - padding} L ${padding} ${height - padding} Z`

  return (
    <div className="space-y-4">
      {/* Chart Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div>
          <p className="text-sm text-gray-400">Period Start</p>
          <p className="text-lg font-semibold text-white">{formatCurrency(startValue)}</p>
        </div>
        <div>
          <p className="text-sm text-gray-400">Period End</p>
          <p className="text-lg font-semibold text-white">{formatCurrency(endValue)}</p>
        </div>
        <div>
          <p className="text-sm text-gray-400">Change</p>
          <div className="flex items-center space-x-2">
            {totalChange >= 0 ? (
              <TrendingUp className="h-4 w-4 text-green-400" />
            ) : (
              <TrendingDown className="h-4 w-4 text-red-400" />
            )}
            <span className={`text-lg font-semibold ${totalChange >= 0 ? "text-green-400" : "text-red-400"}`}>
              {totalChange >= 0 ? "+" : ""}
              {totalChange.toFixed(2)}%
            </span>
          </div>
        </div>
        <div>
          <p className="text-sm text-gray-400">Peak Value</p>
          <p className="text-lg font-semibold text-white">{formatCurrency(maxValue)}</p>
        </div>
      </div>

      {/* Chart */}
      <div className="relative">
        <svg width="100%" height="300" viewBox={`0 0 ${width} ${height}`} className="overflow-visible">
          <defs>
            <linearGradient id="portfolioGradient" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="rgb(168, 85, 247)" stopOpacity="0.4" />
              <stop offset="100%" stopColor="rgb(168, 85, 247)" stopOpacity="0.1" />
            </linearGradient>
          </defs>

          {/* Grid lines */}
          {[0, 0.25, 0.5, 0.75, 1].map((ratio) => (
            <line
              key={ratio}
              x1={padding}
              y1={padding + ratio * (height - 2 * padding)}
              x2={width - padding}
              y2={padding + ratio * (height - 2 * padding)}
              stroke="rgba(255, 255, 255, 0.1)"
              strokeWidth="1"
            />
          ))}

          {/* Area */}
          <path d={areaData} fill="url(#portfolioGradient)" />

          {/* Line */}
          <path d={pathData} fill="none" stroke="rgb(168, 85, 247)" strokeWidth="2" />

          {/* Data points */}
          {chartData.map((d, i) => (
            <circle
              key={i}
              cx={xScale(i)}
              cy={yScale(d.value)}
              r="3"
              fill="rgb(168, 85, 247)"
              className="hover:r-5 transition-all cursor-pointer"
            >
              <title>{`${d.date}: ${formatCurrency(d.value)}`}</title>
            </circle>
          ))}
        </svg>
      </div>
    </div>
  )
}
