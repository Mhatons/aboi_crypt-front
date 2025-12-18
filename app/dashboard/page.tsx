"use client"

import { useState, useEffect, useMemo, useRef } from "react"
import { DashboardHeader } from "@/components/dashboard-header"
import { QuickActionCards } from "@/components/quick-action-cards"
import { RealCandlestickChart } from "@/components/real-candlestick-chart"
import { CryptoPriceCard } from "@/components/crypto-price-card"
import { BalanceCard } from "@/components/balance-card"
import { TransactionHistory } from "@/components/transaction-history"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { TrendingUp, Activity, Star, StarOff, Wifi, WifiOff, Clock } from "lucide-react"
import { useRealTimeCrypto } from "@/hooks/use-real-time-crypto"
import { fetchBinanceOHLCV } from '@/lib/crypto-api'
import BinanceCandlestickChart from '@/components/binance-candlestick-chart'
import { getMyBalance } from "@/lib/api"

/*
function useCoinSparklineData(coinIds: string[], interval = '1d', limit = 7) {
  const [sparklineData, setSparklineData] = useState<Record<string, number[]>>({})
  const [lastFetch, setLastFetch] = useState<number>(0)
  const hasInitialFetch = useRef(false)
  const CACHE_DURATION = 60000 // 60 seconds cache

  useEffect(() => {
    let isMounted = true
    
    async function fetchAll() {
      const now = Date.now()
      
      // Only fetch if cache is expired or no data exists
      if (now - lastFetch < CACHE_DURATION && Object.keys(sparklineData).length > 0 && hasInitialFetch.current) {
        return
      }
      
      console.log('[Sparkline] Fetching sparkline data for', coinIds.length, 'coins')
      const result: Record<string, number[]> = {}
      
      try {
        await Promise.all(
          coinIds.map(async (id) => {
            const symbolMap: Record<string, string> = {
              bitcoin: 'BTCUSDT',
              ethereum: 'ETHUSDT',
              solana: 'SOLUSDT',
              cardano: 'ADAUSDT',
              binancecoin: 'BNBUSDT',
              ripple: 'XRPUSDT',
              dogecoin: 'DOGEUSDT',
              litecoin: 'LTCUSDT',
              polygon: 'MATICUSDT',
              polkadot: 'DOTUSDT',
              tether: 'USDTUSDT',
            }
            const symbol = symbolMap[id] || 'BTCUSDT'
            const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || '';
            
            // Fetch from your own API, not Binance directly
            const res = await fetch(`${backendUrl}/api/ohlc?symbol=${symbol}&interval=${interval}&limit=${limit}`)
            const ohlcv = await res.json()
            result[id] = ohlcv.map((c: any) => c.close)
          })
        )
        
        if (isMounted) {
          setSparklineData(result)
          setLastFetch(now)
          hasInitialFetch.current = true
          console.log('[Sparkline] Updated sparkline data for', Object.keys(result).length, 'coins')
        }
      } catch (error) {
        console.error('[Sparkline] Error fetching sparkline data:', error)
      }
    }
    
    // Only fetch on mount or when coinIds actually change
    if (!hasInitialFetch.current || coinIds.length > 0) {
      fetchAll()
    }
    
    // Set up interval for periodic updates (every 30 seconds)
    const intervalId = setInterval(() => {
      if (isMounted) {
        fetchAll()
      }
    }, CACHE_DURATION)
    
    return () => { 
      isMounted = false 
      clearInterval(intervalId)
    }
  }, [coinIds.join(','), interval, limit]) // Only re-run if coinIds array changes, not on every render
  
  return sparklineData
}
*/

export default function DashboardPage() {
  const [balance, setBalance] = useState({ total: 0, available: 0, inTrade: 0 })
  const coins = [
    { id: "bitcoin", symbol: "BTC", name: "Bitcoin", binanceSymbol: "BTCUSDT" },
    { id: "ethereum", symbol: "ETH", name: "Ethereum", binanceSymbol: "ETHUSDT" },
    { id: "solana", symbol: "SOL", name: "Solana", binanceSymbol: "SOLUSDT" },
    { id: "cardano", symbol: "ADA", name: "Cardano", binanceSymbol: "ADAUSDT" },
    { id: "binancecoin", symbol: "BNB", name: "Binance Coin", binanceSymbol: "BNBUSDT" },
    { id: "ripple", symbol: "XRP", name: "XRP", binanceSymbol: "XRPUSDT" },
    { id: "dogecoin", symbol: "DOGE", name: "Dogecoin", binanceSymbol: "DOGEUSDT" },
    { id: "litecoin", symbol: "LTC", name: "Litecoin", binanceSymbol: "LTCUSDT" },
    { id: "polygon", symbol: "MATIC", name: "Polygon", binanceSymbol: "MATICUSDT" },
    { id: "polkadot", symbol: "DOT", name: "Polkadot", binanceSymbol: "DOTUSDT" },
    // { id: "tether", symbol: "USDT", name: "Tether", binanceSymbol: "USDTUSDT" },
  ]
  const { cryptoData, refreshData, loading } = useRealTimeCrypto(coins.map(c => c.id))
  const [selectedCoin, setSelectedCoin] = useState(coins[0])
  const [selectedInterval, setSelectedInterval] = useState('1m')
  const intervals = ['1m', '5m', '15m', '1h', '4h', '1d']
  const [favoriteCoins, setFavoriteCoins] = useState<string[]>([])
  const [search, setSearch] = useState("")

  useEffect(() => {
    async function fetchBalance() {
      try {
        const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null
        if (!token) return
        const data = await getMyBalance(token)
        if (data && (typeof data.total === 'number')) {
          setBalance({
            total: data.total || 0,
            available: data.available || 0,
            inTrade: data.inTrade || 0,
          })
        }
      } catch (e) {
        // ignore for now
      }
    }
    fetchBalance()
  }, [])

  // Get current price for selected coin
  const selectedCoinData = cryptoData.find((coin) => coin.id === selectedCoin.id)
  const currentPrice = selectedCoinData?.current_price || 0

  const filteredCoins = coins.filter((coin) =>
    coin.name.toLowerCase().includes(search.toLowerCase()) ||
    coin.symbol.toLowerCase().includes(search.toLowerCase())
  )

  // Memoize the coin IDs to prevent unnecessary re-renders
  const coinIds = useMemo(() => filteredCoins.map(c => c.id), [filteredCoins])

  // const sparklineData = useCoinSparklineData(coinIds, '1d', 7)

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      <DashboardHeader />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Top Stats Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <BalanceCard balance={balance} />
          {/* You may want to update these cards to use real data as well */}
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
        {/* Chart and coin selector section */}
        <div className="w-full mb-8">
          <Card className="bg-white/5 border-white/10 backdrop-blur-md w-full">
              <CardHeader>
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  <div>
                    <CardTitle className="text-white">Price Chart</CardTitle>
                    <CardDescription className="text-gray-300">
                    Real-time candlestick chart with live Binance data
                    </CardDescription>
                  </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="w-full" style={{ minHeight: 500 }}>
                <BinanceCandlestickChart
                  symbol={selectedCoin.binanceSymbol}
                  interval={selectedInterval}
                  height={500}
                  showControls={true}
                />
              </div>
              {/* Coin Selector Centered Below Chart */}
              <div className="w-full flex justify-center mt-6">
                <div className="flex overflow-x-auto space-x-2 py-2 scrollbar-thin scrollbar-thumb-purple-700 scrollbar-track-slate-800">
                  {filteredCoins.map((coin) => (
                    <div key={coin.id} className="flex flex-col items-center min-w-[70px]">
                      <Button
                        variant={selectedCoin.id === coin.id ? "default" : "outline"}
                        size="sm"
                        onClick={() => setSelectedCoin(coin)}
                        className={
                          selectedCoin.id === coin.id
                            ? "bg-purple-600 hover:bg-purple-700 text-white"
                            : "bg-slate-800 text-gray-200 border-white/20 hover:bg-slate-700 hover:text-white"
                        }
                      >
                        {coin.symbol}
                      </Button>
                      {/* Star/favorite button */}
                      <button
                        className="mt-1"
                        onClick={() => setFavoriteCoins(fav => fav.includes(coin.id) ? fav.filter(id => id !== coin.id) : [...fav, coin.id])}
                        title={favoriteCoins.includes(coin.id) ? "Unstar" : "Star"}
                      >
                        {favoriteCoins.includes(coin.id) ? <Star className="w-4 h-4 text-yellow-400" /> : <StarOff className="w-4 h-4 text-gray-400" />}
                      </button>
                      {/* Real sparkline/mini-chart */}
                      <div className="w-12 h-4 mt-1 flex items-center justify-center">
                        {/* {sparklineData[coin.id] && sparklineData[coin.id].length > 1 ? (
                          <svg width="48" height="16" viewBox="0 0 48 16">
                            <polyline
                              fill="none"
                              stroke="#a78bfa"
                              strokeWidth="2"
                              points={sparklineData[coin.id]
                                .map((v, i, arr) => {
                                  const min = Math.min(...arr)
                                  const max = Math.max(...arr)
                                  const y = max === min ? 8 : 14 - ((v - min) / (max - min)) * 12
                                  const x = (i / (arr.length - 1)) * 46 + 1
                                  return `${x},${y}`
                                })
                                .join(' ')}
                            />
                          </svg>
                        ) : (
                          <div className="w-12 h-4 bg-gradient-to-r from-purple-400 to-pink-400 rounded-full opacity-40" />
                        )} */}
                      </div>
                    </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        {/* Price Cards Below Chart */}
        <div className="w-full grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {coins.map((coin) => {
              const coinData = cryptoData.find((c) => c.id === coin.id)
              return (
                <CryptoPriceCard
                  key={coin.id}
                  coinId={coin.id}
                  crypto={coinData}
                  isSelected={selectedCoin.id === coin.id}
                  onClick={() => setSelectedCoin(coin)}
                  showRefresh={true}
                  onRefresh={refreshData}
                />
              )
            })}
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
                {cryptoData.slice(0, 4).map((coin, index) => (
                  <div key={coin.id} className="flex items-center justify-between p-3 rounded-lg bg-white/5">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-gradient-to-r from-purple-400 to-pink-400 rounded-full flex items-center justify-center">
                        <span className="text-xs font-bold text-white">{coin.symbol[0].toUpperCase()}</span>
                      </div>
                      <div>
                        <div className="text-white font-medium">{coin.name}</div>
                        <div className="text-gray-400 text-sm">{coin.symbol.toUpperCase()}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-white font-medium">${coin.current_price.toLocaleString()}</div>
                      <div className={`text-sm ${coin.price_change_percentage_24h >= 0 ? "text-green-400" : "text-red-400"}`}>
                        {coin.price_change_percentage_24h >= 0 ? "+" : ""}
                        {coin.price_change_percentage_24h.toFixed(2)}%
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
