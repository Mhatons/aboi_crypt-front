"use client"

import { useState, useEffect } from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { TrendingUp, TrendingDown, RefreshCw } from "lucide-react"
import { formatPrice, formatVolume, type CryptoPrice } from "@/lib/crypto-api"

interface AnimatedPriceCardProps {
  crypto: CryptoPrice
  isSelected?: boolean
  onClick?: () => void
  showRefresh?: boolean
  onRefresh?: () => void
}

export function AnimatedPriceCard({
  crypto,
  isSelected = false,
  onClick,
  showRefresh = false,
  onRefresh,
}: AnimatedPriceCardProps) {
  const [priceAnimation, setPriceAnimation] = useState<"up" | "down" | null>(null)
  const [previousPrice, setPreviousPrice] = useState(crypto.current_price)

  const isPositive = crypto.price_change_percentage_24h >= 0

  useEffect(() => {
    if (crypto.current_price !== previousPrice) {
      setPriceAnimation(crypto.current_price > previousPrice ? "up" : "down")
      setPreviousPrice(crypto.current_price)

      const timeout = setTimeout(() => {
        setPriceAnimation(null)
      }, 1000)

      return () => clearTimeout(timeout)
    }
  }, [crypto.current_price, previousPrice])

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

  const getPriceAnimationClass = () => {
    if (priceAnimation === "up") return "animate-pulse bg-green-500/20 border-green-500/50"
    if (priceAnimation === "down") return "animate-pulse bg-red-500/20 border-red-500/50"
    return ""
  }

  return (
    <div
      className={`p-4 rounded-lg cursor-pointer transition-all duration-300 border ${
        isSelected
          ? "bg-purple-500/20 border-purple-500/50 shadow-lg"
          : "bg-white/5 border-white/10 hover:bg-white/10 hover:border-white/20"
      } ${getPriceAnimationClass()}`}
      onClick={onClick}
    >
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white font-bold">
            {getCryptoIcon(crypto.symbol)}
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="font-semibold text-white text-lg">{crypto.symbol.toUpperCase()}</span>
              <Badge
                variant={isPositive ? "default" : "destructive"}
                className={`text-xs transition-all duration-300 ${
                  isPositive
                    ? "bg-green-500/20 text-green-400 border-green-500/30"
                    : "bg-red-500/20 text-red-400 border-red-500/30"
                }`}
              >
                {isPositive ? <TrendingUp className="w-3 h-3 mr-1" /> : <TrendingDown className="w-3 h-3 mr-1" />}
                {isPositive ? "+" : ""}
                {crypto.price_change_percentage_24h.toFixed(2)}%
              </Badge>
            </div>
            <p className="text-sm text-gray-400">{crypto.name}</p>
          </div>
        </div>

        {showRefresh && (
          <Button
            variant="ghost"
            size="sm"
            onClick={(e) => {
              e.stopPropagation()
              onRefresh?.()
            }}
            className="text-gray-400 hover:text-white"
          >
            <RefreshCw className="h-4 w-4" />
          </Button>
        )}
      </div>

      <div className="space-y-2">
        <div className="flex justify-between items-center">
          <span className="text-sm text-gray-400">Price</span>
          <span
            className={`font-bold text-white text-lg transition-all duration-300 ${
              priceAnimation === "up" ? "text-green-400" : priceAnimation === "down" ? "text-red-400" : ""
            }`}
          >
            ${formatPrice(crypto.current_price)}
          </span>
        </div>

        <div className="flex justify-between items-center">
          <span className="text-xs text-gray-500">24h High</span>
          <span className="text-xs text-green-400">${formatPrice(crypto.high_24h)}</span>
        </div>

        <div className="flex justify-between items-center">
          <span className="text-xs text-gray-500">24h Low</span>
          <span className="text-xs text-red-400">${formatPrice(crypto.low_24h)}</span>
        </div>

        <div className="flex justify-between items-center">
          <span className="text-xs text-gray-500">Volume</span>
          <span className="text-xs text-gray-300">{formatVolume(crypto.total_volume)}</span>
        </div>
      </div>

      <div className="mt-3 pt-3 border-t border-white/10">
        <div className="text-xs text-gray-500 text-center">
          Last updated: {new Date(crypto.last_updated).toLocaleTimeString()}
        </div>
      </div>
    </div>
  )
}
