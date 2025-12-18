"use client"

import { useState, useEffect } from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { TrendingUp, TrendingDown, RefreshCw } from "lucide-react"

interface CryptoPriceCardProps {
  coinId: string
  crypto?: {
    id: string
    symbol: string
    name: string
    current_price: number
    price_change_percentage_24h: number
    high_24h: number
    low_24h: number
    total_volume: number
    last_updated: string
  }
  isSelected?: boolean
  onClick?: () => void
  showRefresh?: boolean
  onRefresh?: () => void
}

// Default crypto data to prevent undefined errors
const getDefaultCryptoData = (coinId: string) => {
  const defaults = {
    bitcoin: {
      id: "bitcoin",
      symbol: "btc",
      name: "Bitcoin",
      current_price: 102847.32,
      price_change_percentage_24h: 2.4,
      high_24h: 104200.15,
      low_24h: 101200.88,
      total_volume: 28500000000,
      last_updated: new Date().toISOString(),
    },
    ethereum: {
      id: "ethereum",
      symbol: "eth",
      name: "Ethereum",
      current_price: 3842.67,
      price_change_percentage_24h: 1.8,
      high_24h: 3890.45,
      low_24h: 3780.12,
      total_volume: 15200000000,
      last_updated: new Date().toISOString(),
    },
  }

  return defaults[coinId as keyof typeof defaults] || defaults.bitcoin
}

const formatPrice = (price: number): string => {
  if (price >= 1000) {
    return price.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
  }
  return price.toFixed(4)
}

const formatVolume = (volume: number): string => {
  if (volume >= 1e9) {
    return `$${(volume / 1e9).toFixed(1)}B`
  }
  if (volume >= 1e6) {
    return `$${(volume / 1e6).toFixed(1)}M`
  }
  return `$${volume.toLocaleString()}`
}

export function CryptoPriceCard({
  coinId,
  crypto,
  isSelected = false,
  onClick,
  showRefresh = false,
  onRefresh,
}: CryptoPriceCardProps) {
  const [cryptoData, setCryptoData] = useState(() => crypto || getDefaultCryptoData(coinId))
  const [loading, setLoading] = useState(false)

  // Update crypto data when prop changes
  useEffect(() => {
    if (crypto) {
      setCryptoData(crypto)
    }
  }, [crypto])

  // Simulate live price updates
  useEffect(() => {
    const interval = setInterval(() => {
      setCryptoData((prev) => ({
        ...prev,
        current_price: prev.current_price * (1 + (Math.random() - 0.5) * 0.002),
        price_change_percentage_24h: prev.price_change_percentage_24h + (Math.random() - 0.5) * 0.1,
        last_updated: new Date().toISOString(),
      }))
    }, 30000) // Changed from 3000ms to 30000ms (30 seconds)

    return () => clearInterval(interval)
  }, [])

  const handleRefresh = async () => {
    if (onRefresh) {
      setLoading(true)
      try {
        await onRefresh()
      } finally {
        setLoading(false)
      }
    }
  }

  const isPositive = cryptoData.price_change_percentage_24h >= 0

  const getCryptoIcon = (symbol: string) => {
    switch (symbol.toLowerCase()) {
      case "btc":
        return "₿"
      case "eth":
        return "Ξ"
      case "usdt":
      case "usd":
        return "$"
      default:
        return symbol.charAt(0).toUpperCase()
    }
  }

  return (
    <Card
      className={`cursor-pointer transition-all duration-200 border ${
        isSelected
          ? "bg-purple-500/20 border-purple-500/50 shadow-lg"
          : "bg-white/5 border-white/10 hover:bg-white/10 hover:border-white/20"
      }`}
      onClick={onClick}
    >
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white font-bold">
              {getCryptoIcon(cryptoData.symbol)}
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <CardTitle className="text-white text-lg">{cryptoData.symbol.toUpperCase()}</CardTitle>
                <Badge
                  variant={isPositive ? "default" : "destructive"}
                  className={`text-xs ${
                    isPositive
                      ? "bg-green-500/20 text-green-400 border-green-500/30"
                      : "bg-red-500/20 text-red-400 border-red-500/30"
                  }`}
                >
                  {isPositive ? <TrendingUp className="w-3 h-3 mr-1" /> : <TrendingDown className="w-3 h-3 mr-1" />}
                  {isPositive ? "+" : ""}
                  {cryptoData.price_change_percentage_24h.toFixed(2)}%
                </Badge>
              </div>
              <p className="text-sm text-gray-400">{cryptoData.name}</p>
            </div>
          </div>

          {showRefresh && (
            <Button
              variant="ghost"
              size="sm"
              onClick={(e) => {
                e.stopPropagation()
                handleRefresh()
              }}
              disabled={loading}
              className="text-gray-400 hover:text-white"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
            </Button>
          )}
        </div>
      </CardHeader>

      <CardContent className="space-y-3">
        <div className="flex justify-between items-center">
          <span className="text-sm text-gray-400">Price</span>
          <span className="font-bold text-white text-lg">${formatPrice(cryptoData.current_price)}</span>
        </div>

        <div className="flex justify-between items-center">
          <span className="text-xs text-gray-500">24h High</span>
          <span className="text-xs text-green-400">${formatPrice(cryptoData.high_24h)}</span>
        </div>

        <div className="flex justify-between items-center">
          <span className="text-xs text-gray-500">24h Low</span>
          <span className="text-xs text-red-400">${formatPrice(cryptoData.low_24h)}</span>
        </div>

        <div className="flex justify-between items-center">
          <span className="text-xs text-gray-500">Volume</span>
          <span className="text-xs text-gray-300">{formatVolume(cryptoData.total_volume)}</span>
        </div>

        <div className="mt-3 pt-3 border-t border-white/10">
          <div className="text-xs text-gray-500 text-center">
            Last updated: {new Date(cryptoData.last_updated).toLocaleTimeString()}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
