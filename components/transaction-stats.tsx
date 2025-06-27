"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { TrendingUp, TrendingDown, Activity, AlertCircle, DollarSign, BarChart3 } from "lucide-react"

interface Transaction {
  id: string
  type: string
  asset: string
  amount: number
  price: number
  total: number
  fee: number
  status: string
  timestamp: Date
  txHash: string
}

interface TransactionStatsProps {
  transactions: Transaction[]
}

export function TransactionStats({ transactions }: TransactionStatsProps) {
  const completedTransactions = transactions.filter((tx) => tx.status === "completed")
  const pendingTransactions = transactions.filter((tx) => tx.status === "pending")
  const failedTransactions = transactions.filter((tx) => tx.status === "failed")

  const totalVolume = completedTransactions.reduce((sum, tx) => sum + tx.total, 0)
  const totalFees = completedTransactions.reduce((sum, tx) => sum + tx.fee, 0)

  const successRate = transactions.length > 0 ? (completedTransactions.length / transactions.length) * 100 : 0

  // Calculate volume growth (mock data for demonstration)
  const volumeGrowth = 12.5
  const tradesGrowth = 8.3
  const successRateChange = 2.1
  const failedChange = -15.2

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount)
  }

  const formatPercentage = (percentage: number) => {
    return `${percentage >= 0 ? "+" : ""}${percentage.toFixed(1)}%`
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      {/* Total Volume */}
      <Card className="bg-white/5 border-white/10 backdrop-blur-sm">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-gray-300">Total Volume</CardTitle>
          <DollarSign className="h-4 w-4 text-green-400" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-white">{formatCurrency(totalVolume)}</div>
          <div className="flex items-center space-x-2 mt-2">
            <TrendingUp className="h-4 w-4 text-green-400" />
            <span className="text-sm font-medium text-green-400">{formatPercentage(volumeGrowth)} from last month</span>
          </div>
          <p className="text-xs text-gray-400 mt-1">Fees paid: {formatCurrency(totalFees)}</p>
        </CardContent>
      </Card>

      {/* Total Trades */}
      <Card className="bg-white/5 border-white/10 backdrop-blur-sm">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-gray-300">Total Trades</CardTitle>
          <BarChart3 className="h-4 w-4 text-blue-400" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-white">{transactions.length.toLocaleString()}</div>
          <div className="flex items-center space-x-2 mt-2">
            <TrendingUp className="h-4 w-4 text-green-400" />
            <span className="text-sm font-medium text-green-400">{formatPercentage(tradesGrowth)} from last month</span>
          </div>
          <p className="text-xs text-gray-400 mt-1">{completedTransactions.length} completed</p>
        </CardContent>
      </Card>

      {/* Success Rate */}
      <Card className="bg-white/5 border-white/10 backdrop-blur-sm">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-gray-300">Success Rate</CardTitle>
          <Activity className="h-4 w-4 text-purple-400" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-white">{successRate.toFixed(1)}%</div>
          <div className="flex items-center space-x-2 mt-2">
            <TrendingUp className="h-4 w-4 text-green-400" />
            <span className="text-sm font-medium text-green-400">
              {formatPercentage(successRateChange)} improvement
            </span>
          </div>
          <p className="text-xs text-gray-400 mt-1">{pendingTransactions.length} pending</p>
        </CardContent>
      </Card>

      {/* Failed Transactions */}
      <Card className="bg-white/5 border-white/10 backdrop-blur-sm">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-gray-300">Failed Transactions</CardTitle>
          <AlertCircle className="h-4 w-4 text-red-400" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-white">{failedTransactions.length}</div>
          <div className="flex items-center space-x-2 mt-2">
            <TrendingDown className="h-4 w-4 text-green-400" />
            <span className="text-sm font-medium text-green-400">{formatPercentage(failedChange)} reduction</span>
          </div>
          <p className="text-xs text-gray-400 mt-1">
            {((failedTransactions.length / transactions.length) * 100).toFixed(1)}% of total
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
