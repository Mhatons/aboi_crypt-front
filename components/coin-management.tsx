"use client"

import { useState } from "react"
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Plus, Bitcoin, DollarSign, Edit, Settings, TrendingUp, TrendingDown, Eye } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface Coin {
  id: string
  name: string
  symbol: string
  price: number
  change: number
  volume: string
  status: "active" | "inactive" | "maintenance"
  logo: string
  marketCap?: number
  circulatingSupply?: number
  maxSupply?: number
  description?: string
  website?: string
  whitepaper?: string
  tradingEnabled: boolean
  depositEnabled: boolean
  withdrawalEnabled: boolean
  minDeposit?: number
  minWithdrawal?: number
  withdrawalFee?: number
}

const initialCoins: Coin[] = [
  {
    id: "BTC",
    name: "Bitcoin",
    symbol: "BTC",
    price: 43250.0,
    change: 2.5,
    volume: "1.2B",
    status: "active",
    logo: "/placeholder.svg?height=32&width=32",
    marketCap: 850000000000,
    circulatingSupply: 19600000,
    maxSupply: 21000000,
    description: "Bitcoin is a decentralized cryptocurrency that enables peer-to-peer transactions without intermediaries.",
    website: "https://bitcoin.org",
    whitepaper: "https://bitcoin.org/bitcoin.pdf",
    tradingEnabled: true,
    depositEnabled: true,
    withdrawalEnabled: true,
    minDeposit: 0.001,
    minWithdrawal: 0.001,
    withdrawalFee: 0.0005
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
    marketCap: 320000000000,
    circulatingSupply: 120000000,
    maxSupply: 0,
    description: "Ethereum is a decentralized platform that enables the creation of smart contracts and decentralized applications.",
    website: "https://ethereum.org",
    whitepaper: "https://ethereum.org/en/whitepaper/",
    tradingEnabled: true,
    depositEnabled: true,
    withdrawalEnabled: true,
    minDeposit: 0.01,
    minWithdrawal: 0.01,
    withdrawalFee: 0.005
  },
  {
    id: "USDT",
    name: "Tether",
    symbol: "USDT",
    price: 1.0,
    change: 0.0,
    volume: "2.5B",
    status: "active",
    logo: "/placeholder.svg?height=32&width=32",
    marketCap: 95000000000,
    circulatingSupply: 95000000000,
    maxSupply: 0,
    description: "Tether is a stablecoin pegged to the US Dollar, designed to maintain a 1:1 ratio with USD.",
    website: "https://tether.to",
    whitepaper: "https://tether.to/en/transparency/",
    tradingEnabled: true,
    depositEnabled: true,
    withdrawalEnabled: true,
    minDeposit: 10,
    minWithdrawal: 10,
    withdrawalFee: 1
  },
  {
    id: "ADA",
    name: "Cardano",
    symbol: "ADA",
    price: 0.52,
    change: 1.8,
    volume: "150M",
    status: "active",
    logo: "/placeholder.svg?height=32&width=32",
    marketCap: 18000000000,
    circulatingSupply: 35000000000,
    maxSupply: 45000000000,
    description: "Cardano is a blockchain platform for smart contracts, designed to be more secure and scalable than previous generations.",
    website: "https://cardano.org",
    whitepaper: "https://cardano.org/ouroboros/",
    tradingEnabled: true,
    depositEnabled: true,
    withdrawalEnabled: true,
    minDeposit: 10,
    minWithdrawal: 10,
    withdrawalFee: 1
  }
]

export function CoinManagement() {
  const [coins, setCoins] = useState<Coin[]>(initialCoins)
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [editingCoin, setEditingCoin] = useState<Coin | null>(null)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [newCoin, setNewCoin] = useState({
    name: "",
    symbol: "",
    price: "",
    logo: "",
    description: "",
    website: "",
    minDeposit: "",
    minWithdrawal: "",
    withdrawalFee: ""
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

    const coin: Coin = {
      id: newCoin.symbol,
      name: newCoin.name,
      symbol: newCoin.symbol,
      price: parseFloat(newCoin.price),
      change: 0,
      volume: "0",
      status: "active",
      logo: newCoin.logo || "/placeholder.svg?height=32&width=32",
      description: newCoin.description,
      website: newCoin.website,
      tradingEnabled: true,
      depositEnabled: true,
      withdrawalEnabled: true,
      minDeposit: parseFloat(newCoin.minDeposit) || 0,
      minWithdrawal: parseFloat(newCoin.minWithdrawal) || 0,
      withdrawalFee: parseFloat(newCoin.withdrawalFee) || 0
    }

    setCoins(prev => [...prev, coin])
    toast({
      title: "Coin Added",
      description: `Successfully added ${newCoin.name} (${newCoin.symbol}) to the platform`,
    })
    
    setNewCoin({ name: "", symbol: "", price: "", logo: "", description: "", website: "", minDeposit: "", minWithdrawal: "", withdrawalFee: "" })
    setIsAddDialogOpen(false)
  }

  const handleEditCoin = (coin: Coin) => {
    setEditingCoin(coin)
    setIsEditDialogOpen(true)
  }

  const handleUpdateCoin = (updatedCoin: Coin) => {
    setCoins(prev => prev.map(coin => coin.id === updatedCoin.id ? updatedCoin : coin))
    setIsEditDialogOpen(false)
    setEditingCoin(null)
    toast({
      title: "Coin Updated",
      description: `${updatedCoin.name} has been successfully updated`,
    })
  }

  const handleRemoveCoin = (coinId: string, coinName: string) => {
    setCoins(prev => prev.filter(coin => coin.id !== coinId))
    toast({
      title: "Coin Removed",
      description: `${coinName} has been removed from the platform`,
      variant: "destructive"
    })
  }

  const toggleCoinStatus = (coinId: string, newStatus: "active" | "inactive" | "maintenance") => {
    setCoins(prev => prev.map(coin => 
      coin.id === coinId ? { ...coin, status: newStatus } : coin
    ))
    toast({
      title: "Status Updated",
      description: `Coin status has been updated to ${newStatus}`,
    })
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-green-500/20 text-green-400 border-green-500/30"
      case "inactive":
        return "bg-red-500/20 text-red-400 border-red-500/30"
      case "maintenance":
        return "bg-yellow-500/20 text-yellow-400 border-yellow-500/30"
      default:
        return "bg-gray-500/20 text-gray-400 border-gray-500/30"
    }
  }

  const getCoinIcon = (symbol: string) => {
    switch (symbol) {
      case "BTC":
        return <Bitcoin className="h-6 w-6 text-orange-400" />
      case "USDT":
        return <DollarSign className="h-6 w-6 text-green-400" />
      default:
        return <div className="h-6 w-6 bg-purple-500 rounded-full flex items-center justify-center text-xs text-white">{symbol[0]}</div>
    }
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(amount)
  }

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat('en-US').format(num)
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
              <DialogContent className="bg-slate-800 border-white/10 max-w-md max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle className="text-white">Add New Coin</DialogTitle>
                  <DialogDescription className="text-gray-300">
                    Add a new cryptocurrency to the trading platform
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="coinName" className="text-white">Coin Name</Label>
                    <Input
                      id="coinName"
                      type="text"
                      value={newCoin.name}
                      onChange={e => setNewCoin({ ...newCoin, name: e.target.value })}
                      className="bg-slate-700 text-white border-white/10"
                      placeholder="e.g. Bitcoin"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="coinSymbol" className="text-white">Symbol</Label>
                    <Input
                      id="coinSymbol"
                      type="text"
                      value={newCoin.symbol}
                      onChange={e => setNewCoin({ ...newCoin, symbol: e.target.value })}
                      className="bg-slate-700 text-white border-white/10"
                      placeholder="e.g. BTC"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="coinPrice" className="text-white">Price (USD)</Label>
                    <Input
                      id="coinPrice"
                      type="number"
                      value={newCoin.price}
                      onChange={e => setNewCoin({ ...newCoin, price: e.target.value })}
                      className="bg-slate-700 text-white border-white/10"
                      placeholder="e.g. 43250"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="coinLogo" className="text-white">Logo URL</Label>
                    <Input
                      id="coinLogo"
                      type="text"
                      value={newCoin.logo}
                      onChange={e => setNewCoin({ ...newCoin, logo: e.target.value })}
                      className="bg-slate-700 text-white border-white/10"
                      placeholder="e.g. /placeholder.svg"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="coinDescription" className="text-white">Description</Label>
                    <Input
                      id="coinDescription"
                      type="text"
                      value={newCoin.description}
                      onChange={e => setNewCoin({ ...newCoin, description: e.target.value })}
                      className="bg-slate-700 text-white border-white/10"
                      placeholder="Brief description of the coin"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="coinWebsite" className="text-white">Website</Label>
                    <Input
                      id="coinWebsite"
                      type="url"
                      value={newCoin.website}
                      onChange={e => setNewCoin({ ...newCoin, website: e.target.value })}
                      className="bg-slate-700 text-white border-white/10"
                      placeholder="https://example.com"
                    />
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <div className="space-y-2">
                      <Label htmlFor="minDeposit" className="text-white text-xs">Min Deposit</Label>
                      <Input
                        id="minDeposit"
                        type="number"
                        value={newCoin.minDeposit}
                        onChange={e => setNewCoin({ ...newCoin, minDeposit: e.target.value })}
                        className="bg-slate-700 text-white border-white/10"
                        placeholder="0"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="minWithdrawal" className="text-white text-xs">Min Withdrawal</Label>
                      <Input
                        id="minWithdrawal"
                        type="number"
                        value={newCoin.minWithdrawal}
                        onChange={e => setNewCoin({ ...newCoin, minWithdrawal: e.target.value })}
                        className="bg-slate-700 text-white border-white/10"
                        placeholder="0"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="withdrawalFee" className="text-white text-xs">Withdrawal Fee</Label>
                      <Input
                        id="withdrawalFee"
                        type="number"
                        value={newCoin.withdrawalFee}
                        onChange={e => setNewCoin({ ...newCoin, withdrawalFee: e.target.value })}
                        className="bg-slate-700 text-white border-white/10"
                        placeholder="0"
                      />
                    </div>
                  </div>
                  <Button className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600" onClick={handleAddCoin}>
                    Add Coin
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        <div className="space-y-4 p-6">
          {coins.map((coin) => (
            <div key={coin.id} className="flex items-center justify-between bg-white/5 rounded-lg p-4 border border-white/10">
              <div className="flex items-center space-x-4">
                {getCoinIcon(coin.symbol)}
                <div>
                  <div className="font-bold text-white">{coin.name} <span className="text-xs text-gray-400">({coin.symbol})</span></div>
                  <div className="text-xs text-gray-400">Price: {formatCurrency(coin.price)}</div>
                  <div className="flex items-center space-x-2 mt-1">
                    <Badge className={getStatusColor(coin.status)}>{coin.status}</Badge>
                    <span className={`text-xs ${coin.change >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                      {coin.change >= 0 ? '+' : ''}{coin.change}%
                    </span>
                  </div>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <Select value={coin.status} onValueChange={(value: "active" | "inactive" | "maintenance") => toggleCoinStatus(coin.id, value)}>
                  <SelectTrigger className="w-32 bg-slate-700 border-white/10 text-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-slate-800 border-white/10">
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="inactive">Inactive</SelectItem>
                    <SelectItem value="maintenance">Maintenance</SelectItem>
                  </SelectContent>
                </Select>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleEditCoin(coin)}
                  className="text-white hover:bg-white/10"
                >
                  <Edit className="h-4 w-4" />
                </Button>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => handleRemoveCoin(coin.id, coin.name)}
                >
                  Remove
                </Button>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Edit Coin Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="bg-slate-800 border-white/10 max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-white">Edit Coin: {editingCoin?.name}</DialogTitle>
            <DialogDescription className="text-gray-300">
              Update coin information and settings
            </DialogDescription>
          </DialogHeader>
          {editingCoin && (
            <div className="space-y-6">
              {/* Basic Information */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-white">Name</Label>
                  <Input
                    value={editingCoin.name}
                    onChange={e => setEditingCoin({ ...editingCoin, name: e.target.value })}
                    className="bg-slate-700 text-white border-white/10"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-white">Symbol</Label>
                  <Input
                    value={editingCoin.symbol}
                    onChange={e => setEditingCoin({ ...editingCoin, symbol: e.target.value })}
                    className="bg-slate-700 text-white border-white/10"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-white">Price (USD)</Label>
                  <Input
                    type="number"
                    value={editingCoin.price}
                    onChange={e => setEditingCoin({ ...editingCoin, price: parseFloat(e.target.value) || 0 })}
                    className="bg-slate-700 text-white border-white/10"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-white">24h Change (%)</Label>
                  <Input
                    type="number"
                    value={editingCoin.change}
                    onChange={e => setEditingCoin({ ...editingCoin, change: parseFloat(e.target.value) || 0 })}
                    className="bg-slate-700 text-white border-white/10"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-white">Market Cap</Label>
                  <Input
                    type="number"
                    value={editingCoin.marketCap || 0}
                    onChange={e => setEditingCoin({ ...editingCoin, marketCap: parseFloat(e.target.value) || 0 })}
                    className="bg-slate-700 text-white border-white/10"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-white">Circulating Supply</Label>
                  <Input
                    type="number"
                    value={editingCoin.circulatingSupply || 0}
                    onChange={e => setEditingCoin({ ...editingCoin, circulatingSupply: parseFloat(e.target.value) || 0 })}
                    className="bg-slate-700 text-white border-white/10"
                  />
                </div>
              </div>

              {/* Description and Links */}
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label className="text-white">Description</Label>
                  <Input
                    value={editingCoin.description || ""}
                    onChange={e => setEditingCoin({ ...editingCoin, description: e.target.value })}
                    className="bg-slate-700 text-white border-white/10"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-white">Website</Label>
                    <Input
                      type="url"
                      value={editingCoin.website || ""}
                      onChange={e => setEditingCoin({ ...editingCoin, website: e.target.value })}
                      className="bg-slate-700 text-white border-white/10"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-white">Whitepaper</Label>
                    <Input
                      type="url"
                      value={editingCoin.whitepaper || ""}
                      onChange={e => setEditingCoin({ ...editingCoin, whitepaper: e.target.value })}
                      className="bg-slate-700 text-white border-white/10"
                    />
                  </div>
                </div>
              </div>

              {/* Trading Settings */}
              <div className="space-y-4">
                <h3 className="text-white font-semibold">Trading Settings</h3>
                <div className="grid grid-cols-3 gap-4">
                  <div className="flex items-center space-x-2">
                    <Switch
                      checked={editingCoin.tradingEnabled}
                      onCheckedChange={(checked) => setEditingCoin({ ...editingCoin, tradingEnabled: checked })}
                    />
                    <Label className="text-white">Trading Enabled</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Switch
                      checked={editingCoin.depositEnabled}
                      onCheckedChange={(checked) => setEditingCoin({ ...editingCoin, depositEnabled: checked })}
                    />
                    <Label className="text-white">Deposit Enabled</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Switch
                      checked={editingCoin.withdrawalEnabled}
                      onCheckedChange={(checked) => setEditingCoin({ ...editingCoin, withdrawalEnabled: checked })}
                    />
                    <Label className="text-white">Withdrawal Enabled</Label>
                  </div>
                </div>
              </div>

              {/* Limits and Fees */}
              <div className="space-y-4">
                <h3 className="text-white font-semibold">Limits & Fees</h3>
                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label className="text-white">Min Deposit</Label>
                    <Input
                      type="number"
                      value={editingCoin.minDeposit || 0}
                      onChange={e => setEditingCoin({ ...editingCoin, minDeposit: parseFloat(e.target.value) || 0 })}
                      className="bg-slate-700 text-white border-white/10"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-white">Min Withdrawal</Label>
                    <Input
                      type="number"
                      value={editingCoin.minWithdrawal || 0}
                      onChange={e => setEditingCoin({ ...editingCoin, minWithdrawal: parseFloat(e.target.value) || 0 })}
                      className="bg-slate-700 text-white border-white/10"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-white">Withdrawal Fee</Label>
                    <Input
                      type="number"
                      value={editingCoin.withdrawalFee || 0}
                      onChange={e => setEditingCoin({ ...editingCoin, withdrawalFee: parseFloat(e.target.value) || 0 })}
                      className="bg-slate-700 text-white border-white/10"
                    />
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex justify-end space-x-2 pt-4">
                <Button
                  variant="outline"
                  onClick={() => setIsEditDialogOpen(false)}
                  className="border-white/20 text-white hover:bg-white/10"
                >
                  Cancel
                </Button>
                <Button
                  onClick={() => handleUpdateCoin(editingCoin)}
                  className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600"
                >
                  Update Coin
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}

