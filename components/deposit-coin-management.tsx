"use client"

import { useState, useEffect } from "react"
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Plus, Edit, Trash2, Loader2 } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { adminDepositAPI } from "@/lib/api"

interface DepositCoin {
  _id: string
  symbol: string
  name: string
  icon?: string
  minDeposit: number
  fee: number
  methods: string[]
  address?: string
  isActive: boolean
}

export function DepositCoinManagement() {
  const [coins, setCoins] = useState<DepositCoin[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [editingCoin, setEditingCoin] = useState<DepositCoin | null>(null)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [newCoin, setNewCoin] = useState({
    symbol: "",
    name: "",
    icon: "",
    minDeposit: "",
    fee: "",
    methods: [] as string[],
    address: "",
    isActive: true
  })
  const { toast } = useToast()

  const getToken = () => {
    return typeof window !== 'undefined' ? localStorage.getItem('adminToken') : null
  }

  useEffect(() => {
    fetchCoins()
  }, [])

  const fetchCoins = async () => {
    try {
      const token = getToken()
      if (!token) return
      
      const data = await adminDepositAPI.getCoins(token)
      setCoins(data)
    } catch (error) {
      console.error('Error fetching deposit coins:', error)
      toast({
        title: "Error",
        description: "Failed to fetch deposit coins",
        variant: "destructive"
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleAddCoin = async () => {
    if (!newCoin.symbol || !newCoin.name || !newCoin.minDeposit || !newCoin.fee || newCoin.methods.length === 0) {
      toast({
        title: "Error",
        description: "Please fill in all required fields",
        variant: "destructive"
      })
      return
    }

    try {
      const token = getToken()
      if (!token) {
        toast({
          title: "Error",
          description: "Authentication required",
          variant: "destructive"
        })
        return
      }

      await adminDepositAPI.createCoin(token, {
        symbol: newCoin.symbol,
        name: newCoin.name,
        icon: newCoin.icon || undefined,
        minDeposit: parseFloat(newCoin.minDeposit),
        fee: parseFloat(newCoin.fee),
        methods: newCoin.methods,
        address: newCoin.address || undefined,
        isActive: newCoin.isActive
      })

      toast({
        title: "Success",
        description: `Successfully added ${newCoin.name} (${newCoin.symbol})`,
      })
      
      setNewCoin({ symbol: "", name: "", icon: "", minDeposit: "", fee: "", methods: [], address: "", isActive: true })
      setIsAddDialogOpen(false)
      fetchCoins()
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to add deposit coin",
        variant: "destructive"
      })
    }
  }

  const handleEditCoin = (coin: DepositCoin) => {
    setEditingCoin(coin)
    setIsEditDialogOpen(true)
  }

  const handleUpdateCoin = async (updatedCoin: DepositCoin) => {
    try {
      const token = getToken()
      if (!token) {
        toast({
          title: "Error",
          description: "Authentication required",
          variant: "destructive"
        })
        return
      }

      await adminDepositAPI.updateCoin(token, updatedCoin._id, {
        symbol: updatedCoin.symbol,
        name: updatedCoin.name,
        icon: updatedCoin.icon,
        minDeposit: updatedCoin.minDeposit,
        fee: updatedCoin.fee,
        methods: updatedCoin.methods,
        address: updatedCoin.address,
        isActive: updatedCoin.isActive
      })

      toast({
        title: "Success",
        description: `${updatedCoin.name} has been successfully updated`,
      })
      
      setIsEditDialogOpen(false)
      setEditingCoin(null)
      fetchCoins()
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to update deposit coin",
        variant: "destructive"
      })
    }
  }

  const handleRemoveCoin = async (coinId: string, coinName: string) => {
    try {
      const token = getToken()
      if (!token) {
        toast({
          title: "Error",
          description: "Authentication required",
          variant: "destructive"
        })
        return
      }

      await adminDepositAPI.deleteCoin(token, coinId)

      toast({
        title: "Success",
        description: `${coinName} has been removed`,
      })
      
      fetchCoins()
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to remove deposit coin",
        variant: "destructive"
      })
    }
  }

  const toggleMethod = (method: string, methods: string[], setter: (methods: string[]) => void) => {
    if (methods.includes(method)) {
      setter(methods.filter(m => m !== method))
    } else {
      setter([...methods, method])
    }
  }

  const getStatusColor = (status: boolean) => {
    return status 
      ? "bg-green-500/20 text-green-400 border-green-500/30"
      : "bg-red-500/20 text-red-400 border-red-500/30"
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-purple-400" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <Card className="bg-white/5 border-white/10 backdrop-blur-sm">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-white">Deposit Coin Management</CardTitle>
              <CardDescription className="text-gray-300">
                Manage available cryptocurrencies for deposits
              </CardDescription>
            </div>
            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
              <DialogTrigger asChild>
                <Button className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600">
                  <Plus className="mr-2 h-4 w-4" />
                  Add Deposit Coin
                </Button>
              </DialogTrigger>
              <DialogContent className="bg-slate-800 border-white/10 max-w-md max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle className="text-white">Add New Deposit Coin</DialogTitle>
                  <DialogDescription className="text-gray-300">
                    Add a new cryptocurrency for users to deposit
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="symbol" className="text-white">Symbol *</Label>
                    <Input
                      id="symbol"
                      type="text"
                      value={newCoin.symbol}
                      onChange={e => setNewCoin({ ...newCoin, symbol: e.target.value.toUpperCase() })}
                      className="bg-slate-700 text-white border-white/10"
                      placeholder="e.g. BTC"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="name" className="text-white">Name *</Label>
                    <Input
                      id="name"
                      type="text"
                      value={newCoin.name}
                      onChange={e => setNewCoin({ ...newCoin, name: e.target.value })}
                      className="bg-slate-700 text-white border-white/10"
                      placeholder="e.g. Bitcoin"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="minDeposit" className="text-white">Minimum Deposit *</Label>
                    <Input
                      id="minDeposit"
                      type="number"
                      value={newCoin.minDeposit}
                      onChange={e => setNewCoin({ ...newCoin, minDeposit: e.target.value })}
                      className="bg-slate-700 text-white border-white/10"
                      placeholder="0.001"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="fee" className="text-white">Fee (%) *</Label>
                    <Input
                      id="fee"
                      type="number"
                      value={newCoin.fee}
                      onChange={e => setNewCoin({ ...newCoin, fee: e.target.value })}
                      className="bg-slate-700 text-white border-white/10"
                      placeholder="0.1"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-white">Methods *</Label>
                    <div className="flex gap-4">
                      {['wallet', 'bank', 'card'].map(method => (
                        <div key={method} className="flex items-center space-x-2">
                          <input
                            type="checkbox"
                            id={`method-${method}`}
                            checked={newCoin.methods.includes(method)}
                            onChange={() => toggleMethod(method, newCoin.methods, (methods) => setNewCoin({ ...newCoin, methods }))}
                            className="w-4 h-4 text-purple-600 bg-gray-700 border-gray-600 rounded"
                          />
                          <Label htmlFor={`method-${method}`} className="text-gray-300 capitalize">
                            {method}
                          </Label>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="address" className="text-white">Address</Label>
                    <Input
                      id="address"
                      type="text"
                      value={newCoin.address}
                      onChange={e => setNewCoin({ ...newCoin, address: e.target.value })}
                      className="bg-slate-700 text-white border-white/10"
                      placeholder="Wallet address (optional)"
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
        <div className="space-y-4 p-6">
          {coins.length === 0 ? (
            <div className="text-center py-8 text-gray-400">
              <p>No deposit coins available</p>
            </div>
          ) : (
            coins.map((coin) => (
              <div key={coin._id} className="flex items-center justify-between bg-white/5 rounded-lg p-4 border border-white/10">
                <div className="flex items-center space-x-4">
                  <div className="h-10 w-10 bg-purple-500 rounded-full flex items-center justify-center">
                    <span className="text-white font-bold">{coin.symbol.substring(0, 2)}</span>
                  </div>
                  <div>
                    <div className="font-bold text-white">{coin.name} <span className="text-xs text-gray-400">({coin.symbol})</span></div>
                    <div className="text-xs text-gray-400">
                      Min: {coin.minDeposit} | Fee: {coin.fee}% | Methods: {coin.methods.join(', ')}
                    </div>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <Badge className={getStatusColor(coin.isActive)}>
                    {coin.isActive ? 'Active' : 'Inactive'}
                  </Badge>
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
                    onClick={() => handleRemoveCoin(coin._id, coin.name)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))
          )}
        </div>
      </Card>

      {/* Edit Coin Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="bg-slate-800 border-white/10 max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-white">Edit Deposit Coin: {editingCoin?.name}</DialogTitle>
            <DialogDescription className="text-gray-300">
              Update deposit coin information
            </DialogDescription>
          </DialogHeader>
          {editingCoin && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-white">Symbol</Label>
                  <Input
                    value={editingCoin.symbol}
                    onChange={e => setEditingCoin({ ...editingCoin, symbol: e.target.value.toUpperCase() })}
                    className="bg-slate-700 text-white border-white/10"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-white">Name</Label>
                  <Input
                    value={editingCoin.name}
                    onChange={e => setEditingCoin({ ...editingCoin, name: e.target.value })}
                    className="bg-slate-700 text-white border-white/10"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-white">Min Deposit</Label>
                  <Input
                    type="number"
                    value={editingCoin.minDeposit}
                    onChange={e => setEditingCoin({ ...editingCoin, minDeposit: parseFloat(e.target.value) || 0 })}
                    className="bg-slate-700 text-white border-white/10"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-white">Fee (%)</Label>
                  <Input
                    type="number"
                    value={editingCoin.fee}
                    onChange={e => setEditingCoin({ ...editingCoin, fee: parseFloat(e.target.value) || 0 })}
                    className="bg-slate-700 text-white border-white/10"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-white">Methods</Label>
                <div className="flex gap-4">
                  {['wallet', 'bank', 'card'].map(method => (
                    <div key={method} className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        id={`edit-method-${method}`}
                        checked={editingCoin.methods.includes(method)}
                        onChange={() => toggleMethod(method, editingCoin.methods, (methods) => setEditingCoin({ ...editingCoin, methods }))}
                        className="w-4 h-4 text-purple-600 bg-gray-700 border-gray-600 rounded"
                      />
                      <Label htmlFor={`edit-method-${method}`} className="text-gray-300 capitalize">
                        {method}
                      </Label>
                    </div>
                  ))}
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-white">Address</Label>
                <Input
                  value={editingCoin.address || ""}
                  onChange={e => setEditingCoin({ ...editingCoin, address: e.target.value })}
                  className="bg-slate-700 text-white border-white/10"
                />
              </div>
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="isActive"
                  checked={editingCoin.isActive}
                  onChange={e => setEditingCoin({ ...editingCoin, isActive: e.target.checked })}
                  className="w-4 h-4 text-purple-600 bg-gray-700 border-gray-600 rounded"
                />
                <Label htmlFor="isActive" className="text-gray-300">
                  Active
                </Label>
              </div>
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

