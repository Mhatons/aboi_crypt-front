"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { DashboardHeader } from "@/components/dashboard-header"
import { ArrowUpRight, Shield, AlertTriangle, Bitcoin, DollarSign, Lock } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import Link from "next/link"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"

const supportedCurrencies = [
  {
    symbol: "USD",
    name: "US Dollar",
    icon: <DollarSign className="h-5 w-5 text-green-400" />,
    minWithdraw: 100,
    fee: 2.0, // Fixed $2 fee
    balance: 5420.75,
  },
  {
    symbol: "BTC",
    name: "Bitcoin",
    icon: <Bitcoin className="h-5 w-5 text-orange-400" />,
    minWithdraw: 0.002,
    fee: 2.0, // $2 equivalent in BTC
    balance: 0.25,
  },
  {
    symbol: "ETH",
    name: "Ethereum",
    icon: <div className="h-5 w-5 bg-blue-500 rounded-full flex items-center justify-center text-xs text-white">E</div>,
    minWithdraw: 0.05,
    fee: 2.0, // $2 equivalent in ETH
    balance: 1.8,
  },
]

export default function WithdrawPage() {
  const [selectedCurrency, setSelectedCurrency] = useState(supportedCurrencies[0])
  const [amount, setAmount] = useState("")
  const [withdrawAddress, setWithdrawAddress] = useState("")
  const [isProcessing, setIsProcessing] = useState(false)
  const [showAuthDialog, setShowAuthDialog] = useState(false)
  const [authCode, setAuthCode] = useState("")
  const { toast } = useToast()

  const calculateNetAmount = (amount: number) => {
    return amount - selectedCurrency.fee
  }

  const isWithdrawDisabled = () => {
    const withdrawAmount = Number.parseFloat(amount)
    return (
      !withdrawAmount ||
      withdrawAmount < selectedCurrency.minWithdraw ||
      withdrawAmount > selectedCurrency.balance ||
      selectedCurrency.balance < selectedCurrency.minWithdraw
    )
  }

  const getDisabledReason = () => {
    if (selectedCurrency.balance < selectedCurrency.minWithdraw) {
      return `Minimum balance of $${selectedCurrency.minWithdraw} USD required for withdrawal`
    }
    const withdrawAmount = Number.parseFloat(amount)
    if (withdrawAmount < selectedCurrency.minWithdraw) {
      return `Minimum withdrawal is $${selectedCurrency.minWithdraw} USD`
    }
    if (withdrawAmount > selectedCurrency.balance) {
      return "Insufficient balance"
    }
    return ""
  }

  const handleWithdraw = async () => {
    if (!withdrawAddress.trim()) {
      toast({
        title: "Address Required",
        description: "Please enter a valid withdrawal address",
        variant: "destructive",
      })
      return
    }

    setShowAuthDialog(true)
  }

  const handleAuthConfirm = async () => {
    if (!authCode.trim()) {
      toast({
        title: "Authentication Required",
        description: "Please enter your authentication code",
        variant: "destructive",
      })
      return
    }

    setIsProcessing(true)
    setShowAuthDialog(false)

    // Simulate withdrawal processing
    setTimeout(() => {
      toast({
        title: "Withdrawal Requested",
        description: `Your withdrawal of ${amount} ${selectedCurrency.symbol} is pending admin approval. You will be notified once processed.`,
      })
      setAmount("")
      setWithdrawAddress("")
      setAuthCode("")
      setIsProcessing(false)
    }, 2000)
  }

  const requestGoogleAuth = () => {
    toast({
      title: "Google Authentication",
      description: "Google authentication code sent to your registered email",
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
              <div className="p-2 bg-red-500/20 rounded-lg">
                <ArrowUpRight className="h-6 w-6 text-red-400" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-white">Withdraw Funds</h1>
                <p className="text-gray-400">Withdraw funds from your trading account</p>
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
                  <CardDescription className="text-gray-300">Choose the currency you want to withdraw</CardDescription>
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
                          <p className="font-medium text-white">
                            {currency.balance} {currency.symbol}
                          </p>
                          <p className="text-xs text-gray-500">Available</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>

              {/* Security Notice */}
              <Card className="bg-white/5 border-white/10 backdrop-blur-sm mt-6">
                <CardHeader>
                  <CardTitle className="text-white flex items-center">
                    <Shield className="mr-2 h-5 w-5 text-blue-400" />
                    Security Notice
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm text-gray-300">
                  <div className="flex items-start space-x-2">
                    <div className="w-2 h-2 bg-blue-400 rounded-full mt-2 flex-shrink-0"></div>
                    <p>All withdrawals require admin approval</p>
                  </div>
                  <div className="flex items-start space-x-2">
                    <div className="w-2 h-2 bg-blue-400 rounded-full mt-2 flex-shrink-0"></div>
                    <p>Google authentication required for security</p>
                  </div>
                  <div className="flex items-start space-x-2">
                    <div className="w-2 h-2 bg-blue-400 rounded-full mt-2 flex-shrink-0"></div>
                    <p>Minimum withdrawal: $100 USD equivalent</p>
                  </div>
                  <div className="flex items-start space-x-2">
                    <div className="w-2 h-2 bg-red-400 rounded-full mt-2 flex-shrink-0"></div>
                    <p>Fixed $2 USD fee applies to all withdrawals</p>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Withdrawal Form */}
            <div className="lg:col-span-2">
              <Card className="bg-white/5 border-white/10 backdrop-blur-sm">
                <CardHeader>
                  <CardTitle className="text-white">Withdraw {selectedCurrency.name}</CardTitle>
                  <CardDescription className="text-gray-300">Enter withdrawal details</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Balance Check Alert */}
                  {selectedCurrency.balance < selectedCurrency.minWithdraw && (
                    <Alert className="border-red-500/30 bg-red-500/10">
                      <AlertTriangle className="h-4 w-4 text-red-400" />
                      <AlertDescription className="text-red-200">
                        Insufficient balance for withdrawal. Minimum $100 USD equivalent required.
                      </AlertDescription>
                    </Alert>
                  )}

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
                        placeholder={`Min: ${selectedCurrency.minWithdraw} ${selectedCurrency.symbol}`}
                        className="bg-white/10 border-white/20 text-white text-lg h-12"
                        step="0.00000001"
                        min={selectedCurrency.minWithdraw}
                        max={selectedCurrency.balance}
                        disabled={selectedCurrency.balance < selectedCurrency.minWithdraw}
                      />
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-400">
                          Available: {selectedCurrency.balance} {selectedCurrency.symbol}
                        </span>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setAmount(selectedCurrency.balance.toString())}
                          className="text-purple-400 hover:text-purple-300 h-auto p-0"
                          disabled={selectedCurrency.balance < selectedCurrency.minWithdraw}
                        >
                          Max
                        </Button>
                      </div>
                    </div>

                    {amount && Number.parseFloat(amount) > 0 && (
                      <div className="bg-white/5 rounded-lg p-4 space-y-2">
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-400">Withdrawal Amount:</span>
                          <span className="text-white">
                            {amount} {selectedCurrency.symbol}
                          </span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-400">Network Fee:</span>
                          <span className="text-red-400">${selectedCurrency.fee} USD</span>
                        </div>
                        <Separator className="bg-white/10" />
                        <div className="flex justify-between font-medium">
                          <span className="text-white">You'll Receive:</span>
                          <span className="text-green-400">
                            {calculateNetAmount(Number.parseFloat(amount)).toFixed(8)} {selectedCurrency.symbol}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Withdrawal Address */}
                  <div className="space-y-2">
                    <Label htmlFor="address" className="text-white">
                      {selectedCurrency.symbol} Address
                    </Label>
                    <Input
                      id="address"
                      value={withdrawAddress}
                      onChange={(e) => setWithdrawAddress(e.target.value)}
                      placeholder={`Enter your ${selectedCurrency.symbol} wallet address`}
                      className="bg-white/10 border-white/20 text-white"
                      disabled={selectedCurrency.balance < selectedCurrency.minWithdraw}
                    />
                    <p className="text-xs text-gray-500">
                      Make sure the address is correct. Transactions cannot be reversed.
                    </p>
                  </div>

                  {/* Withdrawal Button */}
                  <div className="space-y-2">
                    <Button
                      onClick={handleWithdraw}
                      disabled={isWithdrawDisabled() || isProcessing}
                      className="w-full bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-600 hover:to-pink-600 h-12"
                    >
                      {isProcessing ? "Processing..." : `Withdraw ${selectedCurrency.symbol}`}
                    </Button>

                    {isWithdrawDisabled() && <p className="text-sm text-red-400 text-center">{getDisabledReason()}</p>}
                  </div>
                </CardContent>
              </Card>

              {/* Recent Withdrawals */}
              <Card className="bg-white/5 border-white/10 backdrop-blur-sm mt-6">
                <CardHeader>
                  <CardTitle className="text-white">Recent Withdrawals</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <Bitcoin className="h-5 w-5 text-orange-400" />
                        <div>
                          <p className="font-medium text-white">0.2 BTC</p>
                          <p className="text-sm text-gray-400">Jan 19, 2024 6:45 PM</p>
                        </div>
                      </div>
                      <Badge className="bg-yellow-500/20 text-yellow-400 border-yellow-500/30">Pending</Badge>
                    </div>

                    <div className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <DollarSign className="h-5 w-5 text-green-400" />
                        <div>
                          <p className="font-medium text-white">$500 USD</p>
                          <p className="text-sm text-gray-400">Jan 18, 2024 11:20 AM</p>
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

      {/* Authentication Dialog */}
      <Dialog open={showAuthDialog} onOpenChange={setShowAuthDialog}>
        <DialogContent className="bg-slate-800 border-white/10">
          <DialogHeader>
            <DialogTitle className="text-white flex items-center">
              <Lock className="mr-2 h-5 w-5 text-blue-400" />
              Security Verification
            </DialogTitle>
            <DialogDescription className="text-gray-300">
              Please verify your identity to proceed with the withdrawal
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="authCode" className="text-white">
                Google Authentication Code
              </Label>
              <Input
                id="authCode"
                value={authCode}
                onChange={(e) => setAuthCode(e.target.value)}
                placeholder="Enter 6-digit code"
                className="bg-white/10 border-white/20 text-white"
                maxLength={6}
              />
            </div>

            <div className="flex space-x-3">
              <Button
                onClick={requestGoogleAuth}
                variant="outline"
                className="flex-1 border-white/20 text-white hover:bg-white/10 bg-transparent"
              >
                Send Code
              </Button>
              <Button
                onClick={handleAuthConfirm}
                className="flex-1 bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600"
                disabled={!authCode.trim()}
              >
                Confirm Withdrawal
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
