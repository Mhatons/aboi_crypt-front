"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { TrendingUp, TrendingDown } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import Link from "next/link"
import { Activity } from "lucide-react"

interface TradingPanelProps {
  selectedCrypto: {
    symbol: string
    name: string
    price: number
    change: number
  }
  balance: {
    total: number
    available: number
    inTrade: number
  }
}

export function TradingPanel({ selectedCrypto, balance }: TradingPanelProps) {
  const [buyAmount, setBuyAmount] = useState("")
  const [sellAmount, setSellAmount] = useState("")
  const [buyPrice, setBuyPrice] = useState(selectedCrypto.price.toString())
  const [sellPrice, setSellPrice] = useState(selectedCrypto.price.toString())
  const { toast } = useToast()

  const handleBuy = () => {
    const amount = Number.parseFloat(buyAmount)
    const price = Number.parseFloat(buyPrice)
    const total = amount * price

    if (total > balance.available) {
      toast({
        title: "Insufficient Balance",
        description: "You don't have enough available balance for this trade.",
        variant: "destructive",
      })
      return
    }

    toast({
      title: "Buy Order Placed",
      description: `Successfully placed buy order for ${amount} ${selectedCrypto.symbol} at $${price}`,
    })

    setBuyAmount("")
  }

  const handleSell = () => {
    const amount = Number.parseFloat(sellAmount)
    const price = Number.parseFloat(sellPrice)

    toast({
      title: "Sell Order Placed",
      description: `Successfully placed sell order for ${amount} ${selectedCrypto.symbol} at $${price}`,
    })

    setSellAmount("")
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Trading Panel */}
      <Card className="bg-white/5 border-white/10 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="text-white">Trade {selectedCrypto.symbol}</CardTitle>
          <CardDescription className="text-gray-300">Place buy or sell orders</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="buy" className="space-y-4">
            <TabsList className="grid w-full grid-cols-2 bg-white/5">
              <TabsTrigger value="buy" className="text-white data-[state=active]:bg-green-500">
                <TrendingUp className="mr-2 h-4 w-4" />
                Buy
              </TabsTrigger>
              <TabsTrigger value="sell" className="text-white data-[state=active]:bg-red-500">
                <TrendingDown className="mr-2 h-4 w-4" />
                Sell
              </TabsTrigger>
            </TabsList>

            <TabsContent value="buy" className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="buyPrice" className="text-white">
                  Price (USD)
                </Label>
                <Input
                  id="buyPrice"
                  type="number"
                  value={buyPrice}
                  onChange={(e) => setBuyPrice(e.target.value)}
                  className="bg-white/10 border-white/20 text-white"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="buyAmount" className="text-white">
                  Amount ({selectedCrypto.symbol})
                </Label>
                <Input
                  id="buyAmount"
                  type="number"
                  value={buyAmount}
                  onChange={(e) => setBuyAmount(e.target.value)}
                  placeholder="0.00"
                  className="bg-white/10 border-white/20 text-white"
                />
              </div>
              <div className="text-sm text-gray-400">
                Total: ${(Number.parseFloat(buyAmount || "0") * Number.parseFloat(buyPrice || "0")).toFixed(2)}
              </div>
              <Button
                onClick={handleBuy}
                className="w-full bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600"
                disabled={!buyAmount || Number.parseFloat(buyAmount) <= 0}
              >
                Place Buy Order
              </Button>
            </TabsContent>

            <TabsContent value="sell" className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="sellPrice" className="text-white">
                  Price (USD)
                </Label>
                <Input
                  id="sellPrice"
                  type="number"
                  value={sellPrice}
                  onChange={(e) => setSellPrice(e.target.value)}
                  className="bg-white/10 border-white/20 text-white"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="sellAmount" className="text-white">
                  Amount ({selectedCrypto.symbol})
                </Label>
                <Input
                  id="sellAmount"
                  type="number"
                  value={sellAmount}
                  onChange={(e) => setSellAmount(e.target.value)}
                  placeholder="0.00"
                  className="bg-white/10 border-white/20 text-white"
                />
              </div>
              <div className="text-sm text-gray-400">
                Total: ${(Number.parseFloat(sellAmount || "0") * Number.parseFloat(sellPrice || "0")).toFixed(2)}
              </div>
              <Button
                onClick={handleSell}
                className="w-full bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-600 hover:to-pink-600"
                disabled={!sellAmount || Number.parseFloat(sellAmount) <= 0}
              >
                Place Sell Order
              </Button>
            </TabsContent>
          </Tabs>
        </CardContent>
        <div className="mt-4 pt-4 border-t border-white/10">
          <Button
            variant="outline"
            className="w-full border-white/20 text-white hover:bg-white/10 bg-transparent"
            asChild
          >
            <Link href="/trade">
              <Activity className="mr-2 h-4 w-4" />
              Advanced Trading
            </Link>
          </Button>
        </div>
      </Card>

      {/* Open Orders */}
      <Card className="bg-white/5 border-white/10 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="text-white">Open Orders</CardTitle>
          <CardDescription className="text-gray-300">Your active trading orders</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
              <div>
                <div className="flex items-center space-x-2">
                  <Badge className="bg-green-500/20 text-green-400">BUY</Badge>
                  <span className="text-white font-medium">0.5 BTC</span>
                </div>
                <p className="text-sm text-gray-400">at $42,500.00</p>
              </div>
              <Button
                variant="outline"
                size="sm"
                className="border-red-500/30 text-red-400 hover:bg-red-500/10 bg-transparent"
              >
                Cancel
              </Button>
            </div>

            <div className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
              <div>
                <div className="flex items-center space-x-2">
                  <Badge className="bg-red-500/20 text-red-400">SELL</Badge>
                  <span className="text-white font-medium">2.0 ETH</span>
                </div>
                <p className="text-sm text-gray-400">at $2,700.00</p>
              </div>
              <Button
                variant="outline"
                size="sm"
                className="border-red-500/30 text-red-400 hover:bg-red-500/10 bg-transparent"
              >
                Cancel
              </Button>
            </div>

            <div className="text-center text-gray-400 text-sm py-4">No more open orders</div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
