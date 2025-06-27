"use client"

import { useState } from "react"
import { DashboardHeader } from "@/components/dashboard-header"
import { QuickActionCards } from "@/components/quick-action-cards"
import { RealCandlestickChart } from "@/components/real-candlestick-chart"
import { CryptoPriceCard } from "@/components/crypto-price-card"
import { BalanceCard } from "@/components/balance-card"
import { TransactionHistory } from "@/components/transaction-history"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { TrendingUp, Activity } from "lucide-react"
import { useRealTimeCrypto } from "@/hooks/use-real-time-crypto"

const balance = { total: 125_450.75, available: 102_200.5, inTrade: 23_250.25 }

export default function DashboardPage() {
  const { cryptoData } = useRealTimeCrypto()
  const [selectedCoin, setSelectedCoin] = useState({
    id: "bitcoin",
    symbol: "BTC",
    name: "Bitcoin",
  })

  // Get current price for selected coin
  const selectedCoinData = cryptoData.find((coin) => coin.id === selectedCoin.id)
  const currentPrice = selectedCoinData?.current_price || 0

  const coins = [
    { id: "bitcoin", symbol: "BTC", name: "Bitcoin" },
    { id: "ethereum", symbol: "ETH", name: "Ethereum" },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      <DashboardHeader />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Top Stats Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <BalanceCard balance={balance} />
          <Card className="bg-white/5 border-white/10 backdrop-blur-md">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-300">24h P&L</CardTitle>
              <TrendingUp className="h-4 w-4 text-green-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-400">+$2,847.32</div>
              <p className="text-xs text-gray-400">+12.5% from yesterday</p>
            </CardContent>
          </Card>
          <Card className="bg-white/5 border-white/10 backdrop-blur-md">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-300">Active Trades</CardTitle>
              <Activity className="h-4 w-4 text-blue-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">7</div>
              <p className="text-xs text-gray-400">3 buy, 4 sell orders</p>
            </CardContent>
          </Card>
          <Card className="bg-white/5 border-white/10 backdrop-blur-md">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-300">Win Rate</CardTitle>
              <TrendingUp className="h-4 w-4 text-purple-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">78.4%</div>
              <p className="text-xs text-gray-400">Last 30 days</p>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <QuickActionCards />

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
          {/* Chart Section */}
          <div className="lg:col-span-2">
            <Card className="bg-white/5 border-white/10 backdrop-blur-md">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-white">Price Chart</CardTitle>
                    <CardDescription className="text-gray-300">
                      Real-time candlestick chart with live updates
                    </CardDescription>
                  </div>
                  <div className="flex space-x-2">
                    {coins.map((coin) => (
                      <Button
                        key={coin.id}
                        variant={selectedCoin.id === coin.id ? "default" : "outline"}
                        size="sm"
                        onClick={() => setSelectedCoin(coin)}
                        className={
                          selectedCoin.id === coin.id
                            ? "bg-purple-600 hover:bg-purple-700 text-white"
                            : "border-white/20 text-white hover:bg-white/10"
                        }
                      >
                        {coin.symbol}
                      </Button>
                    ))}
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <RealCandlestickChart
                  coinId={selectedCoin.id}
                  coinSymbol={selectedCoin.symbol}
                  coinName={selectedCoin.name}
                  currentPrice={currentPrice}
                />
              </CardContent>
            </Card>
          </div>

          {/* Price Cards */}
          <div className="space-y-6">
            <CryptoPriceCard coinId="bitcoin" />
            <CryptoPriceCard coinId="ethereum" />
          </div>
        </div>

        {/* Bottom Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <TransactionHistory />

          <Card className="bg-white/5 border-white/10 backdrop-blur-md">
            <CardHeader>
              <CardTitle className="text-white">Market Overview</CardTitle>
              <CardDescription className="text-gray-300">Top performing cryptocurrencies</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {[
                  { name: "Bitcoin", symbol: "BTC", price: "$102,847", change: "+2.4%", positive: true },
                  { name: "Ethereum", symbol: "ETH", price: "$3,842", change: "+1.8%", positive: true },
                  { name: "Cardano", symbol: "ADA", price: "$0.89", change: "-0.5%", positive: false },
                  { name: "Solana", symbol: "SOL", price: "$198", change: "+3.2%", positive: true },
                ].map((coin, index) => (
                  <div key={index} className="flex items-center justify-between p-3 rounded-lg bg-white/5">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-gradient-to-r from-purple-400 to-pink-400 rounded-full flex items-center justify-center">
                        <span className="text-xs font-bold text-white">{coin.symbol[0]}</span>
                      </div>
                      <div>
                        <div className="text-white font-medium">{coin.name}</div>
                        <div className="text-gray-400 text-sm">{coin.symbol}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-white font-medium">{coin.price}</div>
                      <div className={`text-sm ${coin.positive ? "text-green-400" : "text-red-400"}`}>
                        {coin.change}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}
