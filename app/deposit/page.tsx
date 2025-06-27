"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { DashboardHeader } from "@/components/dashboard-header"
import { ArrowDownLeft, Copy, AlertCircle, Bitcoin, DollarSign, Wallet, CreditCard, Info } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import Link from "next/link"

const supportedCurrencies = [
  {
    symbol: "USD",
    name: "US Dollar",
    icon: <DollarSign className="h-5 w-5 text-green-400" />,
    minDeposit: 10,
    fee: 0.1, // 0.1%
    methods: ["bank", "card"],
    address: "Bank Transfer Available",
  },
  {
    symbol: "BTC",
    name: "Bitcoin",
    icon: <Bitcoin className="h-5 w-5 text-orange-400" />,
    minDeposit: 0.001,
    fee: 0.1, // 0.1%
    methods: ["wallet"],
    address: "bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh",
  },
  {
    symbol: "ETH",
    name: "Ethereum",
    icon: <div className="h-5 w-5 bg-blue-500 rounded-full flex items-center justify-center text-xs text-white">E</div>,
    minDeposit: 0.01,
    fee: 0.1, // 0.1%
    methods: ["wallet"],
    address: "0x742d35Cc6634C0532925a3b8D4C9db96590b5c8e",
  },
]

export default function DepositPage() {
  const [selectedCurrency, setSelectedCurrency] = useState(supportedCurrencies[0])
  const [amount, setAmount] = useState("")
  const [depositMethod, setDepositMethod] = useState("wallet")
  const [isProcessing, setIsProcessing] = useState(false)
  const { toast } = useToast()

  const calculateFee = (amount: number) => {
    return (amount * selectedCurrency.fee) / 100
  }

  const calculateTotal = (amount: number) => {
    return amount + calculateFee(amount)
  }

  const handleDeposit = async () => {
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

    // Simulate deposit processing
    setTimeout(() => {
      toast({
        title: "Deposit Initiated",
        description: `Your deposit of ${depositAmount} ${selectedCurrency.symbol} is pending admin approval. You will be notified once processed.`,
      })
      setAmount("")
      setIsProcessing(false)
    }, 2000)
  }

  const copyAddress = (address: string) => {
    navigator.clipboard.writeText(address)
    toast({
      title: "Address Copied",
      description: "Wallet address has been copied to clipboard",
    })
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
                <Button variant="ghost" className="text-gray-400 hover:text-white">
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
                  {supportedCurrencies.map((currency) => (
                    <div
                      key={currency.symbol}
                      className={`p-4 rounded-lg cursor-pointer transition-colors border ${
                        selectedCurrency.symbol === currency.symbol
                          ? "bg-purple-500/20 border-purple-500/50"
                          : "bg-white/5 border-white/10 hover:bg-white/10"
                      }`}
                      onClick={() => setSelectedCurrency(currency)}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          {currency.icon}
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
                    <p>Only send {selectedCurrency.symbol} to the provided address</p>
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
                  <CardTitle className="text-white">Deposit {selectedCurrency.name}</CardTitle>
                  <CardDescription className="text-gray-300">Enter the amount you want to deposit</CardDescription>
                </CardHeader>
                <CardContent>
                  <Tabs value={depositMethod} onValueChange={setDepositMethod} className="space-y-6">
                    <TabsList className="grid w-full grid-cols-2 bg-white/5">
                      {selectedCurrency.methods.includes("wallet") && (
                        <TabsTrigger value="wallet" className="text-white data-[state=active]:bg-purple-500">
                          <Wallet className="mr-2 h-4 w-4" />
                          Wallet Transfer
                        </TabsTrigger>
                      )}
                      {selectedCurrency.methods.includes("bank") && (
                        <TabsTrigger value="bank" className="text-white data-[state=active]:bg-purple-500">
                          <CreditCard className="mr-2 h-4 w-4" />
                          Bank Transfer
                        </TabsTrigger>
                      )}
                      {selectedCurrency.methods.includes("card") && (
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
                            Amount ({selectedCurrency.symbol})
                          </Label>
                          <Input
                            id="amount"
                            type="number"
                            value={amount}
                            onChange={(e) => setAmount(e.target.value)}
                            placeholder={`Min: ${selectedCurrency.minDeposit} ${selectedCurrency.symbol}`}
                            className="bg-white/10 border-white/20 text-white text-lg h-12"
                            step="0.00000001"
                            min={selectedCurrency.minDeposit}
                          />
                        </div>

                        {amount && Number.parseFloat(amount) > 0 && (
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
                            {selectedCurrency.address}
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

                      <Button
                        onClick={handleDeposit}
                        disabled={!amount || Number.parseFloat(amount) < selectedCurrency.minDeposit || isProcessing}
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
                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <Bitcoin className="h-5 w-5 text-orange-400" />
                        <div>
                          <p className="font-medium text-white">0.5 BTC</p>
                          <p className="text-sm text-gray-400">Jan 20, 2024 10:30 AM</p>
                        </div>
                      </div>
                      <Badge className="bg-yellow-500/20 text-yellow-400 border-yellow-500/30">Pending</Badge>
                    </div>

                    <div className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <DollarSign className="h-5 w-5 text-green-400" />
                        <div>
                          <p className="font-medium text-white">$1,000 USD</p>
                          <p className="text-sm text-gray-400">Jan 19, 2024 2:15 PM</p>
                        </div>
                      </div>
                      <Badge className="bg-green-500/20 text-green-400 border-green-500/30">Completed</Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
