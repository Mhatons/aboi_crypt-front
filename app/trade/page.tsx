"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { DashboardHeader } from "@/components/dashboard-header"
import BinanceCandlestickChart from "@/components/binance-candlestick-chart"
import { LivePriceIndicator } from "@/components/live-price-indicator"
import {
  TrendingUp,
  TrendingDown,
  Activity,
  ArrowUpDown,
  Clock,
  CheckCircle,
  XCircle,
  RefreshCw,
  AlertCircle,
} from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { useRealTimeCrypto } from "@/hooks/use-real-time-crypto"
import { formatPrice, type CryptoPrice } from "@/lib/crypto-api"
import Link from "next/link"

// Create trading pairs from crypto data
const createTradingPairs = (cryptoData: CryptoPrice[]) => {
  const pairs = []

  // Add major pairs
  const btc = cryptoData.find((c) => c.symbol === "btc")
  const eth = cryptoData.find((c) => c.symbol === "eth")
  const usdt = cryptoData.find((c) => c.symbol === "usdt")

  if (btc) {
    pairs.push({
      symbol: "BTC/USD",
      baseSymbol: "BTC",
      quoteSymbol: "USD",
      price: btc.current_price,
      change: btc.price_change_percentage_24h,
      volume:
        btc.total_volume > 1e9 ? `${(btc.total_volume / 1e9).toFixed(1)}B` : `${(btc.total_volume / 1e6).toFixed(1)}M`,
      high24h: btc.high_24h,
      low24h: btc.low_24h,
      coinId: btc.id,
    })
  }

  if (eth) {
    pairs.push({
      symbol: "ETH/USD",
      baseSymbol: "ETH",
      quoteSymbol: "USD",
      price: eth.current_price,
      change: eth.price_change_percentage_24h,
      volume:
        eth.total_volume > 1e9 ? `${(eth.total_volume / 1e9).toFixed(1)}B` : `${(eth.total_volume / 1e6).toFixed(1)}M`,
      high24h: eth.high_24h,
      low24h: eth.low_24h,
      coinId: eth.id,
    })
  }

  // Add BTC/ETH pair if both exist
  if (btc && eth) {
    pairs.push({
      symbol: "BTC/ETH",
      baseSymbol: "BTC",
      quoteSymbol: "ETH",
      price: btc.current_price / eth.current_price,
      change: btc.price_change_percentage_24h - eth.price_change_percentage_24h,
      volume: "450M",
      high24h: btc.high_24h / eth.low_24h,
      low24h: btc.low_24h / eth.high_24h,
      coinId: btc.id,
    })
  }

  return pairs
}

const mockTrades = [
  {
    id: "TRD-001",
    pair: "BTC/USD",
    type: "buy",
    amount: 0.5,
    price: 42500,
    status: "open",
    timestamp: "2024-01-20 10:30:00",
    filled: 0.2,
  },
  {
    id: "TRD-002",
    pair: "ETH/USD",
    type: "sell",
    amount: 2.0,
    price: 2700,
    status: "filled",
    timestamp: "2024-01-20 09:15:00",
    filled: 2.0,
  },
  {
    id: "TRD-003",
    pair: "BTC/USD",
    type: "buy",
    amount: 0.1,
    price: 43000,
    status: "cancelled",
    timestamp: "2024-01-19 16:45:00",
    filled: 0,
  },
]

export default function TradePage() {
  const { cryptoData, loading, error, lastUpdated, isLive, refreshData, connectionStatus } = useRealTimeCrypto()
  const [selectedPair, setSelectedPair] = useState<any>(null)
  const [orderType, setOrderType] = useState("market")
  const [tradeType, setTradeType] = useState("buy")
  const [amount, setAmount] = useState("")
  const [price, setPrice] = useState("")
  const [isProcessing, setIsProcessing] = useState(false)
  const [userBalance] = useState({
    USD: 10200.5,
    BTC: 0.75,
    ETH: 3.2,
  })
  const { toast } = useToast()

  const tradingPairs = createTradingPairs(cryptoData)

  // Set default selected pair when data loads
  useEffect(() => {
    if (tradingPairs.length > 0 && !selectedPair) {
      setSelectedPair(tradingPairs[0])
    }
  }, [tradingPairs, selectedPair])

  useEffect(() => {
    if (selectedPair) {
      setPrice(selectedPair.price.toString())
    }
  }, [selectedPair])

  const calculateTotal = () => {
    const amountNum = Number.parseFloat(amount) || 0
    const priceNum = Number.parseFloat(price) || 0
    return amountNum * priceNum
  }

  const getAvailableBalance = () => {
    if (!selectedPair) return 0
    if (tradeType === "buy") {
      return userBalance[selectedPair.quoteSymbol as keyof typeof userBalance] || 0
    } else {
      return userBalance[selectedPair.baseSymbol as keyof typeof userBalance] || 0
    }
  }

  const handleTrade = async () => {
    if (!selectedPair) return

    const amountNum = Number.parseFloat(amount)
    const priceNum = Number.parseFloat(price)
    const total = calculateTotal()

    if (!amountNum || amountNum <= 0) {
      toast({
        title: "Invalid Amount",
        description: "Please enter a valid amount",
        variant: "destructive",
      })
      return
    }

    if (orderType === "limit" && (!priceNum || priceNum <= 0)) {
      toast({
        title: "Invalid Price",
        description: "Please enter a valid price",
        variant: "destructive",
      })
      return
    }

    const availableBalance = getAvailableBalance()
    const requiredAmount = tradeType === "buy" ? total : amountNum

    if (requiredAmount > availableBalance) {
      toast({
        title: "Insufficient Balance",
        description: `You don't have enough ${tradeType === "buy" ? selectedPair.quoteSymbol : selectedPair.baseSymbol}`,
        variant: "destructive",
      })
      return
    }

    setIsProcessing(true)

    // Simulate trade execution
    setTimeout(() => {
      toast({
        title: "Trade Executed",
        description: `Successfully placed ${tradeType} order for ${amountNum} ${selectedPair.baseSymbol} ${orderType === "limit" ? `at $${formatPrice(priceNum)}` : "at market price"}`,
      })
      setAmount("")
      if (orderType === "market") {
        setPrice(selectedPair.price.toString())
      }
      setIsProcessing(false)
    }, 1500)
  }

  const cancelTrade = (tradeId: string) => {
    toast({
      title: "Trade Cancelled",
      description: `Order ${tradeId} has been cancelled`,
    })
  }

  const getPairIcon = (symbol: string) => {
    if (symbol.includes("BTC")) return "₿"
    if (symbol.includes("USD")) return "$"
    if (symbol.includes("ETH")) return "Ξ"
    return symbol.charAt(0)
  }

  const getTradeStatusColor = (status: string) => {
    switch (status) {
      case "open":
        return "bg-blue-500/20 text-blue-400 border-blue-500/30"
      case "filled":
        return "bg-green-500/20 text-green-400 border-green-500/30"
      case "cancelled":
        return "bg-red-500/20 text-red-400 border-red-500/30"
      default:
        return "bg-gray-500/20 text-gray-400 border-gray-500/30"
    }
  }

  const getTradeStatusIcon = (status: string) => {
    switch (status) {
      case "open":
        return <Clock className="h-3 w-3" />
      case "filled":
        return <CheckCircle className="h-3 w-3" />
      case "cancelled":
        return <XCircle className="h-3 w-3" />
      default:
        return null
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      <DashboardHeader />

      <main className="container mx-auto px-4 py-6">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="mb-6">
            <div className="flex items-center space-x-3 mb-4">
              <div className="p-2 bg-purple-500/20 rounded-lg">
                <Activity className="h-6 w-6 text-purple-400" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-white">Advanced Trading</h1>
                <p className="text-gray-400">Professional cryptocurrency trading platform</p>
              </div>
              <div className="ml-auto">
                <LivePriceIndicator
                  isConnected={connectionStatus === "connected"}
                  lastUpdated={lastUpdated}
                  isLive={isLive}
                />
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

          {error && (
            <Alert className="border-red-500/30 bg-red-500/10 mb-6">
              <AlertCircle className="h-4 w-4 text-red-400" />
              <AlertDescription className="text-red-200">
                {error}. Using live fallback data for trading.
              </AlertDescription>
            </Alert>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            {/* Trading Pairs Sidebar */}
            <div className="lg:col-span-1">
              <Card className="bg-white/5 border-white/10 backdrop-blur-sm">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-white">Live Trading Pairs</CardTitle>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={refreshData}
                      disabled={loading}
                      className="border-blue-500/50 text-blue-300 hover:bg-blue-500/20 hover:text-blue-200 hover:border-blue-400/70 bg-blue-500/10"
                    >
                      <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
                    </Button>
                  </div>
                  <CardDescription className="text-gray-300">Select a trading pair</CardDescription>
                </CardHeader>
                <CardContent className="space-y-2">
                  {loading && tradingPairs.length === 0 ? (
                    <div className="space-y-2">
                      {[1, 2, 3].map((i) => (
                        <div key={i} className="animate-pulse bg-white/5 rounded-lg h-16"></div>
                      ))}
                    </div>
                  ) : (
                    tradingPairs.map((pair) => (
                      <div
                        key={pair.symbol}
                        className={`p-3 rounded-lg cursor-pointer transition-colors ${
                          selectedPair?.symbol === pair.symbol
                            ? "bg-purple-500/20 border border-purple-500/30"
                            : "bg-white/5 hover:bg-white/10"
                        }`}
                        onClick={() => setSelectedPair(pair)}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center space-x-2">
                            <div className="w-6 h-6 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white text-xs font-bold">
                              {getPairIcon(pair.symbol)}
                            </div>
                            <span className="font-medium text-white">{pair.symbol}</span>
                          </div>
                          <Badge variant={pair.change >= 0 ? "default" : "destructive"} className="text-xs">
                            {pair.change >= 0 ? "+" : ""}
                            {pair.change.toFixed(2)}%
                          </Badge>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold text-white">${formatPrice(pair.price)}</p>
                          <p className="text-xs text-gray-400">Vol: {pair.volume}</p>
                        </div>
                      </div>
                    ))
                  )}
                </CardContent>
              </Card>

              {/* Balance */}
              <Card className="bg-white/5 border-white/10 backdrop-blur-sm mt-6">
                <CardHeader>
                  <CardTitle className="text-white">Available Balance</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-400">USD:</span>
                    <span className="text-white font-medium">${userBalance.USD.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">BTC:</span>
                    <span className="text-white font-medium">{userBalance.BTC} BTC</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">ETH:</span>
                    <span className="text-white font-medium">{userBalance.ETH} ETH</span>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Main Trading Area */}
            <div className="lg:col-span-3">
              {selectedPair && (
                <>
                  {/* Price Header */}
                  <Card className="bg-white/5 border-white/10 backdrop-blur-sm mb-6">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4">
                          <h2 className="text-2xl font-bold text-white">{selectedPair.symbol}</h2>
                          <div className="flex items-center space-x-2">
                            {selectedPair.change >= 0 ? (
                              <TrendingUp className="h-5 w-5 text-green-400" />
                            ) : (
                              <TrendingDown className="h-5 w-5 text-red-400" />
                            )}
                            <span
                              className={`font-medium ${selectedPair.change >= 0 ? "text-green-400" : "text-red-400"}`}
                            >
                              {selectedPair.change >= 0 ? "+" : ""}
                              {selectedPair.change.toFixed(2)}%
                            </span>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-3xl font-bold text-white">${formatPrice(selectedPair.price)}</p>
                          <div className="flex space-x-4 text-sm text-gray-400">
                            <span>H: ${formatPrice(selectedPair.high24h)}</span>
                            <span>L: ${formatPrice(selectedPair.low24h)}</span>
                            <span>Vol: {selectedPair.volume}</span>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Chart */}
                    <div className="lg:col-span-2">
                      <Card className="bg-white/5 border-white/10 backdrop-blur-sm">
                        <CardHeader>
                          <CardTitle className="text-white">Real-time Price Chart</CardTitle>
                          <CardDescription className="text-gray-300">Live data with constant updates</CardDescription>
                        </CardHeader>
                        <CardContent>
                          <BinanceCandlestickChart
                            symbol={selectedPair && selectedPair.baseSymbol ? `${selectedPair.baseSymbol}USDT` : 'BTCUSDT'}
                            interval={'1m'}
                            height={400}
                            showControls={true}
                          />
                        </CardContent>
                      </Card>
                    </div>

                    {/* Trading Panel */}
                    <div className="lg:col-span-1">
                      <Card className="bg-white/5 border-white/10 backdrop-blur-sm">
                        <CardHeader>
                          <CardTitle className="text-white flex items-center">
                            <ArrowUpDown className="mr-2 h-5 w-5" />
                            Place Order
                          </CardTitle>
                        </CardHeader>
                        <CardContent>
                          <Tabs value={tradeType} onValueChange={setTradeType} className="space-y-4">
                            <TabsList className="grid w-full grid-cols-2 bg-white/5">
                              <TabsTrigger value="buy" className="text-white data-[state=active]:bg-green-500">
                                Buy
                              </TabsTrigger>
                              <TabsTrigger value="sell" className="text-white data-[state=active]:bg-red-500">
                                Sell
                              </TabsTrigger>
                            </TabsList>

                            <div className="space-y-4">
                              {/* Order Type */}
                              <div className="space-y-2">
                                <Label className="text-white">Order Type</Label>
                                <Tabs value={orderType} onValueChange={setOrderType}>
                                  <TabsList className="grid w-full grid-cols-2 bg-white/5">
                                    <TabsTrigger
                                      value="market"
                                      className="text-white data-[state=active]:bg-purple-500"
                                    >
                                      Market
                                    </TabsTrigger>
                                    <TabsTrigger value="limit" className="text-white data-[state=active]:bg-purple-500">
                                      Limit
                                    </TabsTrigger>
                                  </TabsList>
                                </Tabs>
                              </div>

                              {/* Price (for limit orders) */}
                              {orderType === "limit" && (
                                <div className="space-y-2">
                                  <Label htmlFor="price" className="text-white">
                                    Price ({selectedPair.quoteSymbol})
                                  </Label>
                                  <Input
                                    id="price"
                                    type="number"
                                    value={price}
                                    onChange={(e) => setPrice(e.target.value)}
                                    className="bg-white/10 border-white/20 text-white"
                                    step="0.01"
                                  />
                                </div>
                              )}

                              {/* Amount */}
                              <div className="space-y-2">
                                <Label htmlFor="amount" className="text-white">
                                  Amount ({selectedPair.baseSymbol})
                                </Label>
                                <Input
                                  id="amount"
                                  type="number"
                                  value={amount}
                                  onChange={(e) => setAmount(e.target.value)}
                                  className="bg-white/10 border-white/20 text-white"
                                  step="0.00000001"
                                />
                                <div className="text-xs text-gray-400">
                                  Available: {getAvailableBalance().toFixed(8)}{" "}
                                  {tradeType === "buy" ? selectedPair.quoteSymbol : selectedPair.baseSymbol}
                                </div>
                              </div>

                              {/* Total */}
                              {amount && (
                                <div className="bg-white/5 rounded-lg p-3">
                                  <div className="flex justify-between text-sm">
                                    <span className="text-gray-400">Total:</span>
                                    <span className="text-white">
                                      {formatPrice(calculateTotal())} {selectedPair.quoteSymbol}
                                    </span>
                                  </div>
                                </div>
                              )}

                              {/* Trade Button */}
                              <Button
                                onClick={handleTrade}
                                disabled={!amount || Number.parseFloat(amount) <= 0 || isProcessing}
                                className={`w-full h-12 ${
                                  tradeType === "buy"
                                    ? "bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600"
                                    : "bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-600 hover:to-pink-600"
                                }`}
                              >
                                {isProcessing
                                  ? "Processing..."
                                  : `${tradeType.toUpperCase()} ${selectedPair.baseSymbol}`}
                              </Button>
                            </div>
                          </Tabs>
                        </CardContent>
                      </Card>
                    </div>
                  </div>

                  {/* Open Orders & Trade History */}
                  <Card className="bg-white/5 border-white/10 backdrop-blur-sm mt-6">
                    <CardHeader>
                      <CardTitle className="text-white">Orders & Trade History</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <Tabs defaultValue="orders" className="space-y-4">
                        <TabsList className="bg-white/5">
                          <TabsTrigger value="orders" className="text-white data-[state=active]:bg-purple-500">
                            Open Orders
                          </TabsTrigger>
                          <TabsTrigger value="history" className="text-white data-[state=active]:bg-purple-500">
                            Trade History
                          </TabsTrigger>
                        </TabsList>

                        <TabsContent value="orders" className="space-y-3">
                          {mockTrades
                            .filter((trade) => trade.status === "open")
                            .map((trade) => (
                              <div
                                key={trade.id}
                                className="flex items-center justify-between p-3 bg-white/5 rounded-lg"
                              >
                                <div className="flex items-center space-x-3">
                                  <Badge
                                    className={
                                      trade.type === "buy"
                                        ? "bg-green-500/20 text-green-400"
                                        : "bg-red-500/20 text-red-400"
                                    }
                                  >
                                    {trade.type.toUpperCase()}
                                  </Badge>
                                  <div>
                                    <p className="font-medium text-white">{trade.pair}</p>
                                    <p className="text-sm text-gray-400">
                                      {trade.amount} @ ${trade.price.toLocaleString()}
                                    </p>
                                  </div>
                                </div>
                                <div className="flex items-center space-x-2">
                                  <div className="text-right text-sm">
                                    <p className="text-white">
                                      {((trade.filled / trade.amount) * 100).toFixed(1)}% filled
                                    </p>
                                    <p className="text-gray-400">
                                      {trade.filled}/{trade.amount}
                                    </p>
                                  </div>
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => cancelTrade(trade.id)}
                                    className="border-red-500/30 text-red-400 hover:bg-red-500/10"
                                  >
                                    Cancel
                                  </Button>
                                </div>
                              </div>
                            ))}
                          {mockTrades.filter((trade) => trade.status === "open").length === 0 && (
                            <div className="text-center py-8 text-gray-400">No open orders</div>
                          )}
                        </TabsContent>

                        <TabsContent value="history" className="space-y-3">
                          {mockTrades.map((trade) => (
                            <div key={trade.id} className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                              <div className="flex items-center space-x-3">
                                <Badge
                                  className={
                                    trade.type === "buy"
                                      ? "bg-green-500/20 text-green-400"
                                      : "bg-red-500/20 text-red-400"
                                  }
                                >
                                  {trade.type.toUpperCase()}
                                </Badge>
                                <div>
                                  <p className="font-medium text-white">{trade.pair}</p>
                                  <p className="text-sm text-gray-400">{new Date(trade.timestamp).toLocaleString()}</p>
                                </div>
                              </div>
                              <div className="flex items-center space-x-3">
                                <div className="text-right">
                                  <p className="text-white">
                                    {trade.amount} @ ${trade.price.toLocaleString()}
                                  </p>
                                  <p className="text-sm text-gray-400">
                                    Total: ${(trade.amount * trade.price).toLocaleString()}
                                  </p>
                                </div>
                                <Badge className={getTradeStatusColor(trade.status)}>
                                  {getTradeStatusIcon(trade.status)}
                                  <span className="ml-1">{trade.status}</span>
                                </Badge>
                              </div>
                            </div>
                          ))}
                        </TabsContent>
                      </Tabs>
                    </CardContent>
                  </Card>
                </>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
