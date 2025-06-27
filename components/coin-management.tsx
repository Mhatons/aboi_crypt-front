"use client"

import { useState } from "react"
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Plus, Bitcoin, DollarSign } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

const coins = [
  {
    id: "BTC",
    name: "Bitcoin",
    symbol: "BTC",
    price: 43250.0,
    change: 2.5,
    volume: "1.2B",
    status: "active",
    logo: "/placeholder.svg?height=32&width=32",
  },
  {
    id: "ETH",
    name: "Ethereum",
    symbol: "ETH",
    price: 2650.0,
    change: -1.2,
    volume: "800M",
    status: "active",
    logo: "/placeholder.svg?height=32&width=32",
  },
  {
    id: "USD",
    name: "US Dollar",
    symbol: "USD",
    price: 1.0,
    change: 0.0,
    volume: "2.5B",
    status: "active",
    logo: "/placeholder.svg?height=32&width=32",
  },
]

export function CoinManagement() {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [newCoin, setNewCoin] = useState({
    name: "",
    symbol: "",
    price: "",
    logo: ""
  })
  const { toast } = useToast()

  const handleAddCoin = () => {
    if (!newCoin.name || !newCoin.symbol || !newCoin.price) {
      toast({
        title: "Error",
        description: "Please fill in all required fields",
        variant: "destructive"
      })
      return
    }

    toast({
      title: "Coin Added",
      description: `Successfully added ${newCoin.name} (${newCoin.symbol}) to the platform`,
    })
    
    setNewCoin({ name: "", symbol: "", price: "", logo: "" })
    setIsAddDialogOpen(false)
  }

  const handleRemoveCoin = (coinId: string, coinName: string) => {
    toast({
      title: "Coin Removed",
      description: `${coinName} has been removed from the platform`,
      variant: "destructive"
    })
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-green-500/20 text-green-400 border-green-500/30"
      case "inactive":
        return "bg-red-500/20 text-red-400 border-red-500/30"
      default:
        return "bg-gray-500/20 text-gray-400 border-gray-500/30"
    }
  }

  const getCoinIcon = (symbol: string) => {
    switch (symbol) {
      case "BTC":
        return <Bitcoin className="h-6 w-6 text-orange-400" />
      case "USD":
        return <DollarSign className="h-6 w-6 text-green-400" />
      default:
        return <div className="h-6 w-6 bg-purple-500 rounded-full flex items-center justify-center text-xs text-white">{symbol[0]}</div>
    }
  }

  return (
    <div className="space-y-6">
      <Card className="bg-white/5 border-white/10 backdrop-blur-sm">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-white">Coin Management</CardTitle>
              <CardDescription className="text-gray-300">
                Manage available cryptocurrencies on the platform
              </CardDescription>
            </div>
            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
              <DialogTrigger asChild>
                <Button className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600">
                  <Plus className="mr-2 h-4 w-4" />
                  Add Coin
                </Button>
              </DialogTrigger>
              <DialogContent className="bg-slate-800 border-white/10">
                <DialogHeader>
                  <DialogTitle className="text-white">Add New Coin</DialogTitle>
                  <DialogDescription className="text-gray-300">
                    Add a new cryptocurrency to the trading platform
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div className="space-y-2">
                  <Label htmlFor="coinName" className="text-white">Coin Name</Label>
                    <input
                      id="coinName"
                      type="text"
                      value={newCoin.name}
                      onChange={e => setNewCoin({ ...newCoin, name: e.target.value })}
                      className="w-full p-2 rounded bg-slate-700 text-white border border-white/10"
                      placeholder="e.g. Bitcoin"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="coinSymbol" className="text-white">Symbol</Label>
                    <input
                      id="coinSymbol"
                      type="text"
                      value={newCoin.symbol}
                      onChange={e => setNewCoin({ ...newCoin, symbol: e.target.value })}
                      className="w-full p-2 rounded bg-slate-700 text-white border border-white/10"
                      placeholder="e.g. BTC"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="coinPrice" className="text-white">Price (USD)</Label>
                    <input
                      id="coinPrice"
                      type="number"
                      value={newCoin.price}
                      onChange={e => setNewCoin({ ...newCoin, price: e.target.value })}
                      className="w-full p-2 rounded bg-slate-700 text-white border border-white/10"
                      placeholder="e.g. 43250"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="coinLogo" className="text-white">Logo URL</Label>
                    <input
                      id="coinLogo"
                      type="text"
                      value={newCoin.logo}
                      onChange={e => setNewCoin({ ...newCoin, logo: e.target.value })}
                      className="w-full p-2 rounded bg-slate-700 text-white border border-white/10"
                      placeholder="e.g. /placeholder.svg"
                    />
                  </div>
                  <Button className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600" onClick={handleAddCoin}>
                    Add Coin
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        <div className="space-y-4">
          {coins.map((coin) => (
            <div key={coin.id} className="flex items-center justify-between bg-white/5 rounded-lg p-4 border border-white/10">
              <div className="flex items-center space-x-4">
                {getCoinIcon(coin.symbol)}
                <div>
                  <div className="font-bold text-white">{coin.name} <span className="text-xs text-gray-400">({coin.symbol})</span></div>
                  <div className="text-xs text-gray-400">Price: ${coin.price.toLocaleString()}</div>
                  <div className={`inline-block mt-1 px-2 py-0.5 rounded text-xs border ${getStatusColor(coin.status)}`}>{coin.status}</div>
                </div>
              </div>
              <Button variant="destructive" onClick={() => handleRemoveCoin(coin.id, coin.name)}>
                Remove
              </Button>
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}

