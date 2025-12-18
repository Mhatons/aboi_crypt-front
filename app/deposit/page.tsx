"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { DashboardHeader } from "@/components/dashboard-header"
import { ArrowDownLeft, Copy, AlertCircle, Bitcoin, DollarSign, Wallet, CreditCard, Info, Loader2 } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import Link from "next/link"
import { depositAPI } from "@/lib/api"
import { webSocketClient } from "@/lib/websocket-client"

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

export default function DepositPage() {
  const [coins, setCoins] = useState<DepositCoin[]>([])
  const [selectedCurrency, setSelectedCurrency] = useState<DepositCoin | null>(null)
  const [amount, setAmount] = useState("")
  const [depositMethod, setDepositMethod] = useState("wallet")
  const [isProcessing, setIsProcessing] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [recentDeposits, setRecentDeposits] = useState<any[]>([])
  const [userWalletAddress, setUserWalletAddress] = useState<string | null>(null)
  const { toast } = useToast()

  // Fetch deposit coins on component mount
  useEffect(() => {
    const fetchCoins = async () => {
      try {
        const data = await depositAPI.getCoins()
        setCoins(data)
        if (data && data.length > 0) {
          setSelectedCurrency(data[0])
        }
      } catch (error) {
        console.error('Error fetching deposit coins:', error)
        toast({
          title: "Error",
          description: "Failed to load deposit coins. Please try again later.",
          variant: "destructive"
        })
      } finally {
        setIsLoading(false)
      }
    }

    fetchCoins()
  }, [toast])

  // Fetch user's unique wallet address when wallet method is selected
  useEffect(() => {
    const fetchUserAddress = async () => {
      if (!selectedCurrency || depositMethod !== 'wallet') {
        setUserWalletAddress(null)
        return
      }

      const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null
      if (!token) return

      try {
        const addressData = await depositAPI.getUserAddress(token, selectedCurrency.symbol)
        if (addressData.address) {
          setUserWalletAddress(addressData.address)
        }
      } catch (error) {
        console.error('Error fetching user address:', error)
      }
    }

    fetchUserAddress()
  }, [selectedCurrency, depositMethod])

  // Fetch recent deposits and connect to WebSocket for real-time updates
  useEffect(() => {
    const fetchRecentDeposits = async () => {
      const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null
      if (!token) return

      try {
        // Connect to WebSocket for real-time updates
        await webSocketClient.connect()
        
        // Get user ID from token (decode JWT)
        try {
          const payload = JSON.parse(atob(token.split('.')[1]))
          const userId = payload.userId
          
          if (userId) {
            // Subscribe to user's deposit updates
            webSocketClient.subscribeToUserDeposits(userId)
            
            // Listen for deposit status updates
            const unsubscribe = webSocketClient.onUserDepositStatus((data) => {
              const updatedDeposit = data.deposit
              if (!updatedDeposit || !updatedDeposit._id) {
                console.error('Invalid deposit update received:', data)
                return
              }

              console.log('📊 Deposit status update received:', updatedDeposit)
              
              setRecentDeposits(prev => {
                const index = prev.findIndex(d => 
                  d._id === updatedDeposit._id || 
                  d._id === updatedDeposit.id ||
                  (d._id && updatedDeposit._id && d._id.toString() === updatedDeposit._id.toString())
                )
                
                if (index >= 0) {
                  // Update existing deposit
                  const updated = [...prev]
                  updated[index] = {
                    ...updated[index],
                    status: updatedDeposit.status || updated[index].status,
                    amount: updatedDeposit.amount || updated[index].amount,
                    symbol: updatedDeposit.symbol || updated[index].symbol,
                    fee: updatedDeposit.fee !== undefined ? updatedDeposit.fee : updated[index].fee,
                    total: updatedDeposit.total !== undefined ? updatedDeposit.total : updated[index].total,
                    method: updatedDeposit.method || updated[index].method,
                    createdAt: updatedDeposit.createdAt || updated[index].createdAt,
                    ...updatedDeposit
                  }
                  return updated
                } else {
                  // Add new deposit if not already in list
                  const formattedDeposit = {
                    _id: updatedDeposit._id || updatedDeposit.id,
                    symbol: updatedDeposit.symbol || 'USD',
                    amount: updatedDeposit.amount || 0,
                    fee: updatedDeposit.fee || 0,
                    total: updatedDeposit.total || updatedDeposit.amount || 0,
                    status: updatedDeposit.status || 'pending',
                    method: updatedDeposit.method || 'wallet',
                    createdAt: updatedDeposit.createdAt || new Date().toISOString(),
                    address: updatedDeposit.address
                  }
                  return [formattedDeposit, ...prev].slice(0, 5)
                }
              })
              
              // Show toast notification
              const statusText = updatedDeposit.status === 'approved' ? 'approved' :
                                updatedDeposit.status === 'rejected' ? 'rejected' :
                                updatedDeposit.status
              toast({
                title: "Deposit Status Updated",
                description: `Your deposit of ${updatedDeposit.amount || 0} ${updatedDeposit.symbol || 'USD'} has been ${statusText}`,
                variant: updatedDeposit.status === 'approved' ? 'default' : 
                         updatedDeposit.status === 'rejected' ? 'destructive' : 'default'
              })
            })

            // Fetch initial deposits
            const data = await depositAPI.getHistory(token, { limit: 5 })
            if (Array.isArray(data)) {
              setRecentDeposits(data)
            }

            return () => {
              unsubscribe()
            }
          }
        } catch (e) {
          console.error('Error decoding token:', e)
          // Fallback: just fetch deposits without WebSocket
          const data = await depositAPI.getHistory(token, { limit: 5 })
          if (Array.isArray(data)) {
            setRecentDeposits(data)
          }
        }
      } catch (error) {
        console.error('Error fetching recent deposits:', error)
      }
    }

    fetchRecentDeposits()
  }, [toast])

  const calculateFee = (amount: number) => {
    if (!selectedCurrency) return 0
    return (amount * selectedCurrency.fee) / 100
  }

  const calculateTotal = (amount: number) => {
    return amount + calculateFee(amount)
  }

  const getCoinIcon = (symbol: string, customIcon?: string) => {
    if (customIcon) {
      return <div className="h-5 w-5 bg-purple-500 rounded-full flex items-center justify-center text-xs text-white">{symbol.substring(0, 1)}</div>
    }
    switch (symbol.toUpperCase()) {
      case "BTC":
        return <Bitcoin className="h-5 w-5 text-orange-400" />
      case "USD":
        return <DollarSign className="h-5 w-5 text-green-400" />
      default:
        return <div className="h-5 w-5 bg-blue-500 rounded-full flex items-center justify-center text-xs text-white">{symbol.substring(0, 1)}</div>
    }
  }

  const handleDeposit = async () => {
    if (!selectedCurrency) return
    
    const depositAmount = Number.parseFloat(amount)

    if (!depositAmount || depositAmount < selectedCurrency.minDeposit) {
      toast({
        title: "Invalid Amount",
        description: `Minimum deposit is ${selectedCurrency.minDeposit} ${selectedCurrency.symbol}`,
        variant: "destructive",
      })
      return
    }

    setIsProcessing(true)

    try {
      const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null
      if (!token) {
        toast({
          title: "Authentication Required",
          description: "Please log in to make a deposit",
          variant: "destructive"
        })
        setIsProcessing(false)
        return
      }

      const response = await depositAPI.create(token, {
        symbol: selectedCurrency.symbol,
        amount: depositAmount,
        method: depositMethod as 'wallet' | 'bank' | 'card',
        address: selectedCurrency.address
      })

      // Check for errors in response
      if (response.error || !response.deposit) {
        const errorMessage = response.error || response.message || "Failed to create deposit request"
        toast({
          title: "Error",
          description: errorMessage,
          variant: "destructive"
        })
        setIsProcessing(false)
        return
      }

      // Success - show toast
      toast({
        title: "Deposit Initiated",
        description: `Your deposit of ${depositAmount} ${selectedCurrency.symbol} is pending admin approval. You will be notified once processed.`,
      })
      
      // Clear amount input
      setAmount("")
      
      // Add deposit immediately to recent deposits list
      const newDeposit = {
        _id: response.deposit._id || response.deposit.id,
        symbol: response.deposit.symbol || selectedCurrency.symbol,
        amount: response.deposit.amount || depositAmount,
        fee: response.deposit.fee || 0,
        total: response.deposit.total || (depositAmount + (depositAmount * selectedCurrency.fee / 100)),
        status: response.deposit.status || 'pending',
        method: response.deposit.method || depositMethod,
        createdAt: response.deposit.createdAt || new Date().toISOString(),
        address: response.deposit.address || selectedCurrency.address
      }
      
      // Update recent deposits immediately
      setRecentDeposits(prev => {
        // Check if deposit already exists to avoid duplicates
        const exists = prev.find(d => d._id === newDeposit._id)
        if (exists) return prev
        return [newDeposit, ...prev].slice(0, 5)
      })
      
      // Also refresh from server to ensure consistency
      try {
        const data = await depositAPI.getHistory(token, { limit: 5 })
        if (Array.isArray(data)) {
          setRecentDeposits(data)
        }
      } catch (error) {
        console.error('Error refreshing deposits:', error)
        // Don't show error toast here as deposit was already created successfully
      }
    } catch (error: any) {
      console.error('Error creating deposit:', error)
      toast({
        title: "Error",
        description: error.message || "Failed to create deposit request. Please try again.",
        variant: "destructive"
      })
    } finally {
      setIsProcessing(false)
    }
  }

  const copyAddress = (address?: string) => {
    if (!address) return
    navigator.clipboard.writeText(address)
    toast({
      title: "Address Copied",
      description: "Wallet address has been copied to clipboard",
    })
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "approved":
        return "bg-green-500/20 text-green-400 border-green-500/30"
      case "rejected":
        return "bg-red-500/20 text-red-400 border-red-500/30"
      case "pending":
      default:
        return "bg-yellow-500/20 text-yellow-400 border-yellow-500/30"
    }
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric', 
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
        <DashboardHeader />
        <main className="container mx-auto px-4 py-6">
          <div className="max-w-4xl mx-auto">
            <div className="flex items-center justify-center h-64">
              <Loader2 className="h-8 w-8 animate-spin text-purple-400" />
            </div>
          </div>
        </main>
      </div>
    )
  }

  if (!selectedCurrency || coins.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
        <DashboardHeader />
        <main className="container mx-auto px-4 py-6">
          <div className="max-w-4xl mx-auto">
            <Alert className="border-red-500/30 bg-red-500/10">
              <AlertCircle className="h-4 w-4 text-red-400" />
              <AlertDescription className="text-red-200">
                No deposit coins available at the moment. Please try again later.
              </AlertDescription>
            </Alert>
          </div>
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      <DashboardHeader />

      <main className="container mx-auto px-4 py-6">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <div className="flex items-center space-x-3 mb-4">
              <div className="p-2 bg-green-500/20 rounded-lg">
                <ArrowDownLeft className="h-6 w-6 text-green-400" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-white">Deposit Funds</h1>
                <p className="text-gray-400">Add funds to your trading account</p>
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

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Currency Selection */}
            <div className="lg:col-span-1">
              <Card className="bg-white/5 border-white/10 backdrop-blur-sm">
                <CardHeader>
                  <CardTitle className="text-white">Select Currency</CardTitle>
                  <CardDescription className="text-gray-300">Choose the currency you want to deposit</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  {coins.map((currency) => (
                    <div
                      key={currency._id}
                      className={`p-4 rounded-lg cursor-pointer transition-colors border ${
                        selectedCurrency?._id === currency._id
                          ? "bg-purple-500/20 border-purple-500/50"
                          : "bg-white/5 border-white/10 hover:bg-white/10"
                      }`}
                      onClick={() => setSelectedCurrency(currency)}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          {getCoinIcon(currency.symbol, currency.icon)}
                          <div>
                            <p className="font-medium text-white">{currency.symbol}</p>
                            <p className="text-sm text-gray-400">{currency.name}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-sm text-gray-400">Min: {currency.minDeposit}</p>
                          <p className="text-xs text-gray-500">Fee: {currency.fee}%</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>

              {/* Important Information */}
              <Card className="bg-white/5 border-white/10 backdrop-blur-sm mt-6">
                <CardHeader>
                  <CardTitle className="text-white flex items-center">
                    <Info className="mr-2 h-5 w-5 text-blue-400" />
                    Important Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm text-gray-300">
                  <div className="flex items-start space-x-2">
                    <div className="w-2 h-2 bg-blue-400 rounded-full mt-2 flex-shrink-0"></div>
                    <p>All deposits require admin approval and may take 1-2 hours to process</p>
                  </div>
                  <div className="flex items-start space-x-2">
                    <div className="w-2 h-2 bg-blue-400 rounded-full mt-2 flex-shrink-0"></div>
                    <p>A fee of 0.1% is charged on all deposits</p>
                  </div>
                  <div className="flex items-start space-x-2">
                    <div className="w-2 h-2 bg-blue-400 rounded-full mt-2 flex-shrink-0"></div>
                    <p>Only send {selectedCurrency?.symbol} to the provided address</p>
                  </div>
                  <div className="flex items-start space-x-2">
                    <div className="w-2 h-2 bg-red-400 rounded-full mt-2 flex-shrink-0"></div>
                    <p>Sending wrong currency may result in permanent loss</p>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Deposit Form */}
            <div className="lg:col-span-2">
              <Card className="bg-white/5 border-white/10 backdrop-blur-sm">
                <CardHeader>
                  <CardTitle className="text-white">Deposit {selectedCurrency?.name}</CardTitle>
                  <CardDescription className="text-gray-300">Enter the amount you want to deposit</CardDescription>
                </CardHeader>
                <CardContent>
                  <Tabs value={depositMethod} onValueChange={setDepositMethod} className="space-y-6">
                    <TabsList className="grid w-full grid-cols-2 bg-white/5">
                      {selectedCurrency?.methods.includes("wallet") && (
                        <TabsTrigger value="wallet" className="text-white data-[state=active]:bg-purple-500">
                          <Wallet className="mr-2 h-4 w-4" />
                          Wallet Transfer
                        </TabsTrigger>
                      )}
                      {selectedCurrency?.methods.includes("bank") && (
                        <TabsTrigger value="bank" className="text-white data-[state=active]:bg-purple-500">
                          <CreditCard className="mr-2 h-4 w-4" />
                          Bank Transfer
                        </TabsTrigger>
                      )}
                      {selectedCurrency?.methods.includes("card") && (
                        <TabsTrigger value="card" className="text-white data-[state=active]:bg-purple-500">
                          <CreditCard className="mr-2 h-4 w-4" />
                          Credit Card
                        </TabsTrigger>
                      )}
                    </TabsList>

                    <TabsContent value="wallet" className="space-y-6">
                      {/* Amount Input */}
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <Label htmlFor="amount" className="text-white">
                            Amount ({selectedCurrency?.symbol})
                          </Label>
                          <Input
                            id="amount"
                            type="number"
                            value={amount}
                            onChange={(e) => setAmount(e.target.value)}
                            placeholder={`Min: ${selectedCurrency?.minDeposit} ${selectedCurrency?.symbol}`}
                            className="bg-white/10 border-white/20 text-white text-lg h-12"
                            step="0.00000001"
                            min={selectedCurrency?.minDeposit}
                          />
                        </div>

                        {amount && Number.parseFloat(amount) > 0 && selectedCurrency && (
                          <div className="bg-white/5 rounded-lg p-4 space-y-2">
                            <div className="flex justify-between text-sm">
                              <span className="text-gray-400">Deposit Amount:</span>
                              <span className="text-white">
                                {amount} {selectedCurrency.symbol}
                              </span>
                            </div>
                            <div className="flex justify-between text-sm">
                              <span className="text-gray-400">Fee ({selectedCurrency.fee}%):</span>
                              <span className="text-yellow-400">
                                {calculateFee(Number.parseFloat(amount)).toFixed(8)} {selectedCurrency.symbol}
                              </span>
                            </div>
                            <Separator className="bg-white/10" />
                            <div className="flex justify-between font-medium">
                              <span className="text-white">Total to Send:</span>
                              <span className="text-green-400">
                                {calculateTotal(Number.parseFloat(amount)).toFixed(8)} {selectedCurrency.symbol}
                              </span>
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Wallet Address */}
                      {selectedCurrency?.address && (
                        <div className="space-y-4">
                          <Label className="text-white">Deposit Address</Label>
                          <div className="bg-white/5 rounded-lg p-4">
                            <div className="flex items-center justify-between mb-3">
                              <span className="text-sm text-gray-400">
                                Send {selectedCurrency.symbol} to this address:
                              </span>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => copyAddress(selectedCurrency.address)}
                                className="text-purple-400 hover:text-purple-300"
                              >
                                <Copy className="h-4 w-4 mr-1" />
                                Copy
                              </Button>
                            </div>
                          <div className="bg-black/20 rounded p-3 font-mono text-sm text-white break-all">
                            {selectedCurrency?.address}
                          </div>
                          </div>

                          <Alert className="border-yellow-500/30 bg-yellow-500/10">
                            <AlertCircle className="h-4 w-4 text-yellow-400" />
                            <AlertDescription className="text-yellow-200">
                              Only send {selectedCurrency.symbol} to this address. Sending any other currency will result
                              in permanent loss of funds.
                            </AlertDescription>
                          </Alert>
                        </div>
                      )}

                      <Button
                        onClick={handleDeposit}
                        disabled={!amount || !selectedCurrency || Number.parseFloat(amount) < selectedCurrency.minDeposit || isProcessing}
                        className="w-full bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 h-12"
                      >
                        {isProcessing ? "Processing..." : `Confirm Deposit`}
                      </Button>
                    </TabsContent>

                    <TabsContent value="bank" className="space-y-6">
                      <div className="text-center py-8">
                        <CreditCard className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                        <h3 className="text-lg font-medium text-white mb-2">Bank Transfer</h3>
                        <p className="text-gray-400 mb-4">
                          Bank transfer integration would be implemented here with your preferred payment processor.
                        </p>
                        <Button className="bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600">
                          Setup Bank Transfer
                        </Button>
                      </div>
                    </TabsContent>

                    <TabsContent value="card" className="space-y-6">
                      <div className="text-center py-8">
                        <CreditCard className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                        <h3 className="text-lg font-medium text-white mb-2">Credit Card</h3>
                        <p className="text-gray-400 mb-4">
                          Credit card integration would be implemented here with Stripe or similar payment processor.
                        </p>
                        <Button className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600">
                          Add Credit Card
                        </Button>
                      </div>
                    </TabsContent>
                  </Tabs>
                </CardContent>
              </Card>

              {/* Recent Deposits */}
              <Card className="bg-white/5 border-white/10 backdrop-blur-sm mt-6">
                <CardHeader>
                  <CardTitle className="text-white">Recent Deposits</CardTitle>
                </CardHeader>
                <CardContent>
                  {recentDeposits.length > 0 ? (
                    <div className="space-y-3">
                      {recentDeposits.map((deposit) => (
                        <div key={deposit._id} className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                          <div className="flex items-center space-x-3">
                            {getCoinIcon(deposit.symbol)}
                            <div>
                              <p className="font-medium text-white">
                                {deposit.amount} {deposit.symbol}
                              </p>
                              <p className="text-sm text-gray-400">
                                {formatDate(deposit.createdAt)}
                              </p>
                            </div>
                          </div>
                          <Badge className={getStatusColor(deposit.status)}>
                            {deposit.status.charAt(0).toUpperCase() + deposit.status.slice(1)}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8 text-gray-400">
                      <p>No recent deposits</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
