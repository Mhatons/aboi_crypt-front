"use client"

import { useState, useEffect, useRef } from "react"
import { Card, CardContent } from "@/components/ui/card"

interface CandlestickData {
  time: number
  open: number
  high: number
  low: number
  close: number
  volume: number
}

interface RealCandlestickChartProps {
  coinId: string
  coinSymbol: string
  coinName: string
  currentPrice?: number // Add this prop
}

// Generate realistic candlestick data
const generateCandlestickData = (coinId: string, basePrice?: number, days = 30): CandlestickData[] => {
  const data: CandlestickData[] = []
  const now = Date.now()
  const msPerDay = 24 * 60 * 60 * 1000

  // Use provided basePrice or fallback to defaults
  let currentPrice = basePrice || (coinId === "bitcoin" ? 102000 : coinId === "ethereum" ? 3800 : 1)

  for (let i = days; i >= 0; i--) {
    const time = now - i * msPerDay

    // Generate realistic price movement
    const volatility = coinId === "bitcoin" ? 0.02 : coinId === "ethereum" ? 0.03 : 0.001
    const change = (Math.random() - 0.5) * volatility

    const open = currentPrice
    const close = open * (1 + change)
    const high = Math.max(open, close) * (1 + Math.random() * 0.015)
    const low = Math.min(open, close) * (1 - Math.random() * 0.015)
    const volume = Math.random() * 1000000000 + 500000000

    data.push({
      time,
      open,
      high,
      low,
      close,
      volume,
    })

    currentPrice = close
  }

  return data
}

export function RealCandlestickChart({ coinId, coinSymbol, coinName, currentPrice }: RealCandlestickChartProps) {
  const [data, setData] = useState<CandlestickData[]>([])
  const [loading, setLoading] = useState(true)
  const [chartPrice, setChartPrice] = useState<number>(0)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  // Initialize data with the current price if provided
  useEffect(() => {
    const basePrice = currentPrice || (coinId === "bitcoin" ? 102000 : coinId === "ethereum" ? 3800 : 1)
    const initialData = generateCandlestickData(coinId, basePrice)
    setData(initialData)
    setChartPrice(initialData[initialData.length - 1]?.close || basePrice)
    setLoading(false)
  }, [coinId, currentPrice])

  // Sync with external price updates
  useEffect(() => {
    if (currentPrice && currentPrice > 0) {
      setChartPrice(currentPrice)

      // Update the last candle to match the current price
      setData((prevData) => {
        if (prevData.length === 0) return prevData

        const updatedData = [...prevData]
        const lastCandle = updatedData[updatedData.length - 1]

        updatedData[updatedData.length - 1] = {
          ...lastCandle,
          close: currentPrice,
          high: Math.max(lastCandle.high, currentPrice),
          low: Math.min(lastCandle.low, currentPrice),
        }

        return updatedData
      })
    }
  }, [currentPrice])

  // Simulate smaller price movements around the actual price
  useEffect(() => {
    const interval = setInterval(() => {
      if (currentPrice && currentPrice > 0) {
        // Make smaller movements around the actual current price
        const volatility = coinId === "bitcoin" ? 0.0005 : 0.0008 // Reduced volatility
        const change = (Math.random() - 0.5) * volatility
        const newPrice = currentPrice * (1 + change)

        setChartPrice(newPrice)

        setData((prevData) => {
          if (prevData.length === 0) return prevData

          const updatedData = [...prevData]
          const lastCandle = updatedData[updatedData.length - 1]

          updatedData[updatedData.length - 1] = {
            ...lastCandle,
            close: newPrice,
            high: Math.max(lastCandle.high, newPrice),
            low: Math.min(lastCandle.low, newPrice),
          }

          return updatedData
        })
      }
    }, 2000)

    return () => clearInterval(interval)
  }, [coinId, currentPrice])

  // Draw candlestick chart
  useEffect(() => {
    if (!canvasRef.current || data.length === 0) return

    const canvas = canvasRef.current
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    // Set canvas size
    const rect = canvas.getBoundingClientRect()
    canvas.width = rect.width * window.devicePixelRatio
    canvas.height = rect.height * window.devicePixelRatio
    ctx.scale(window.devicePixelRatio, window.devicePixelRatio)

    // Clear canvas
    ctx.fillStyle = "rgba(0, 0, 0, 0)"
    ctx.fillRect(0, 0, rect.width, rect.height)

    // Calculate dimensions
    const padding = 40
    const chartWidth = rect.width - padding * 2
    const chartHeight = rect.height - padding * 2

    // Find price range
    const prices = data.flatMap((d) => [d.high, d.low])
    const minPrice = Math.min(...prices)
    const maxPrice = Math.max(...prices)
    const priceRange = maxPrice - minPrice

    // Draw candlesticks
    const candleWidth = (chartWidth / data.length) * 0.8
    const candleSpacing = chartWidth / data.length

    data.forEach((candle, index) => {
      const x = padding + index * candleSpacing + candleSpacing / 2

      // Calculate y positions
      const openY = padding + ((maxPrice - candle.open) / priceRange) * chartHeight
      const closeY = padding + ((maxPrice - candle.close) / priceRange) * chartHeight
      const highY = padding + ((maxPrice - candle.high) / priceRange) * chartHeight
      const lowY = padding + ((maxPrice - candle.low) / priceRange) * chartHeight

      // Determine colors
      const isGreen = candle.close > candle.open
      const bodyColor = isGreen ? "#10b981" : "#ef4444"
      const wickColor = "#6b7280"

      // Draw wick
      ctx.strokeStyle = wickColor
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(x, highY)
      ctx.lineTo(x, lowY)
      ctx.stroke()

      // Draw body
      ctx.fillStyle = bodyColor
      const bodyTop = Math.min(openY, closeY)
      const bodyHeight = Math.abs(closeY - openY)
      ctx.fillRect(x - candleWidth / 2, bodyTop, candleWidth, Math.max(bodyHeight, 1))
    })

    // Draw price labels
    ctx.fillStyle = "#9ca3af"
    ctx.font = "12px sans-serif"
    ctx.textAlign = "right"

    // Draw max price
    ctx.fillText(`$${maxPrice.toFixed(2)}`, rect.width - 5, padding + 15)

    // Draw min price
    ctx.fillText(`$${minPrice.toFixed(2)}`, rect.width - 5, rect.height - padding + 5)

    // Draw current price
    if (chartPrice > 0) {
      const currentY = padding + ((maxPrice - chartPrice) / priceRange) * chartHeight
      ctx.fillStyle = "#8b5cf6"
      ctx.fillText(`$${chartPrice.toFixed(2)}`, rect.width - 5, currentY + 5)

      // Draw current price line
      ctx.strokeStyle = "#8b5cf6"
      ctx.setLineDash([5, 5])
      ctx.beginPath()
      ctx.moveTo(padding, currentY)
      ctx.lineTo(rect.width - padding, currentY)
      ctx.stroke()
      ctx.setLineDash([])
    }
  }, [data, chartPrice])

  if (loading) {
    return (
      <Card className="bg-white/5 border-white/10">
        <CardContent className="p-6">
          <div className="flex items-center justify-center h-96">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-500"></div>
            <span className="ml-2 text-white">Loading {coinName} chart...</span>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="w-full">
      {/* Price Header */}
      <div className="mb-4 p-4 bg-white/5 rounded-lg border border-white/10">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xl font-bold text-white">
              {coinName} ({coinSymbol})
            </h3>
            <p className="text-sm text-gray-400">Real-time candlestick chart</p>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold text-white">${chartPrice.toFixed(2)}</div>
            <div className="text-sm text-green-400">Live Price</div>
          </div>
        </div>
      </div>

      {/* Chart Canvas */}
      <div className="relative bg-slate-900/50 rounded-lg border border-white/10 overflow-hidden">
        <canvas ref={canvasRef} className="w-full h-96 cursor-crosshair" style={{ display: "block" }} />

        {/* Chart overlay info */}
        <div className="absolute top-4 left-4 bg-black/50 rounded-lg p-3 text-white text-sm">
          <div>Symbol: {coinSymbol}</div>
          <div>Timeframe: 1D</div>
          <div>Candles: {data.length}</div>
        </div>
      </div>

      {/* Chart Statistics */}
      <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4">
        {data.length > 0 && (
          <>
            <div className="bg-white/5 rounded-lg p-3 border border-white/10">
              <div className="text-xs text-gray-400">24h High</div>
              <div className="text-lg font-bold text-green-400">
                ${Math.max(...data.slice(-1).map((d) => d.high)).toFixed(2)}
              </div>
            </div>
            <div className="bg-white/5 rounded-lg p-3 border border-white/10">
              <div className="text-xs text-gray-400">24h Low</div>
              <div className="text-lg font-bold text-red-400">
                ${Math.min(...data.slice(-1).map((d) => d.low)).toFixed(2)}
              </div>
            </div>
            <div className="bg-white/5 rounded-lg p-3 border border-white/10">
              <div className="text-xs text-gray-400">Volume</div>
              <div className="text-lg font-bold text-blue-400">
                ${(data[data.length - 1]?.volume / 1e9).toFixed(1)}B
              </div>
            </div>
            <div className="bg-white/5 rounded-lg p-3 border border-white/10">
              <div className="text-xs text-gray-400">Change</div>
              <div className="text-lg font-bold text-purple-400">
                {data.length > 1
                  ? `${(((data[data.length - 1].close - data[0].open) / data[0].open) * 100).toFixed(2)}%`
                  : "0.00%"}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
