"use client"

import { useState, useEffect } from "react"
import { ComposedChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"

interface CandlestickChartProps {
  crypto: {
    symbol: string
    name: string
    price: number
    change: number
  }
}

// Generate mock candlestick data
const generateCandlestickData = (basePrice: number) => {
  const data = []
  let currentPrice = basePrice

  for (let i = 0; i < 50; i++) {
    const volatility = 0.02 // 2% volatility
    const change = (Math.random() - 0.5) * volatility * currentPrice

    const open = currentPrice
    const close = currentPrice + change
    const high = Math.max(open, close) + Math.random() * 0.01 * currentPrice
    const low = Math.min(open, close) - Math.random() * 0.01 * currentPrice

    data.push({
      time: new Date(Date.now() - (49 - i) * 60000).toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
      }),
      open,
      high,
      low,
      close,
      volume: Math.random() * 1000000,
    })

    currentPrice = close
  }

  return data
}

const CandlestickBar = (props: any) => {
  const { payload, x, y, width, height } = props
  if (!payload) return null

  const { open, high, low, close } = payload
  const isGreen = close > open
  const color = isGreen ? "#10b981" : "#ef4444"

  const bodyHeight = Math.abs(close - open)
  const bodyY = Math.min(open, close)

  return (
    <g>
      {/* Wick */}
      <line x1={x + width / 2} y1={high} x2={x + width / 2} y2={low} stroke={color} strokeWidth={1} />
      {/* Body */}
      <rect x={x + width * 0.2} y={bodyY} width={width * 0.6} height={bodyHeight || 1} fill={color} stroke={color} />
    </g>
  )
}

export function CandlestickChart({ crypto }: CandlestickChartProps) {
  const [data, setData] = useState<any[]>([])

  useEffect(() => {
    setData(generateCandlestickData(crypto.price))
  }, [crypto])

  return (
    <div className="h-96 w-full chart-container rounded-lg p-4">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
          <XAxis dataKey="time" stroke="#9ca3af" fontSize={12} interval="preserveStartEnd" />
          <YAxis stroke="#9ca3af" fontSize={12} domain={["dataMin - 50", "dataMax + 50"]} />
          <Tooltip
            contentStyle={{
              backgroundColor: "#1f2937",
              border: "1px solid #374151",
              borderRadius: "8px",
              color: "#fff",
            }}
            formatter={(value: any, name: string) => [
              `$${Number(value).toFixed(2)}`,
              name.charAt(0).toUpperCase() + name.slice(1),
            ]}
          />
          <Bar dataKey="close" shape={<CandlestickBar />} />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  )
}
