"use client"

import Link from "next/link"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ArrowUpRight, ArrowDownLeft, Clock, CheckCircle, XCircle, ExternalLink } from "lucide-react"

const recentTransactions = [
  {
    id: "TXN-001",
    type: "buy",
    asset: "BTC",
    amount: 0.5,
    price: 42500,
    status: "completed",
    timestamp: "2024-01-20 10:30:00",
    fee: 21.25,
  },
  {
    id: "TXN-002",
    type: "sell",
    asset: "ETH",
    amount: 2.0,
    price: 2700,
    status: "completed",
    timestamp: "2024-01-20 09:15:00",
    fee: 5.4,
  },
  {
    id: "TXN-003",
    type: "deposit",
    asset: "USD",
    amount: 1000,
    price: 1,
    status: "pending",
    timestamp: "2024-01-20 08:45:00",
    fee: 0,
  },
  {
    id: "TXN-004",
    type: "withdrawal",
    asset: "USD",
    amount: 500,
    price: 1,
    status: "completed",
    timestamp: "2024-01-19 16:20:00",
    fee: 2.5,
  },
  {
    id: "TXN-005",
    type: "buy",
    asset: "ETH",
    amount: 1.5,
    price: 2650,
    status: "failed",
    timestamp: "2024-01-19 14:10:00",
    fee: 0,
  },
]

export function TransactionHistory() {
  const getTransactionIcon = (type: string) => {
    switch (type) {
      case "buy":
        return <ArrowDownLeft className="h-4 w-4 text-green-400" />
      case "sell":
        return <ArrowUpRight className="h-4 w-4 text-red-400" />
      case "deposit":
        return <ArrowDownLeft className="h-4 w-4 text-blue-400" />
      case "withdrawal":
        return <ArrowUpRight className="h-4 w-4 text-orange-400" />
      default:
        return <Clock className="h-4 w-4 text-gray-400" />
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "completed":
        return <CheckCircle className="h-4 w-4 text-green-400" />
      case "pending":
        return <Clock className="h-4 w-4 text-yellow-400" />
      case "failed":
        return <XCircle className="h-4 w-4 text-red-400" />
      default:
        return <Clock className="h-4 w-4 text-gray-400" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-green-500/20 text-green-400 border-green-500/30"
      case "pending":
        return "bg-yellow-500/20 text-yellow-400 border-yellow-500/30"
      case "failed":
        return "bg-red-500/20 text-red-400 border-red-500/30"
      default:
        return "bg-gray-500/20 text-gray-400 border-gray-500/30"
    }
  }

  const formatCurrency = (amount: number, asset: string) => {
    if (asset === "USD") {
      return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
      }).format(amount)
    }
    return `${amount.toFixed(8)} ${asset}`
  }

  return (
    <Card className="bg-white/5 border-white/10 backdrop-blur-sm">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-white">Recent Transactions</CardTitle>
            <CardDescription className="text-gray-300">Your latest trading activity</CardDescription>
          </div>
          <Link href="/transactions">
            <Button variant="outline" size="sm" className="border-white/20 text-white hover:bg-white/10 bg-transparent">
              <ExternalLink className="h-4 w-4 mr-2" />
              View All
            </Button>
          </Link>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {recentTransactions.map((transaction) => (
            <div
              key={transaction.id}
              className="flex items-center justify-between p-3 bg-white/5 rounded-lg hover:bg-white/10 transition-colors"
            >
              <div className="flex items-center space-x-3">
                <div className="flex items-center space-x-2">
                  {getTransactionIcon(transaction.type)}
                  {getStatusIcon(transaction.status)}
                </div>
                <div>
                  <div className="flex items-center space-x-2">
                    <p className="font-medium text-white capitalize">{transaction.type}</p>
                    <Badge className={getStatusColor(transaction.status)}>{transaction.status}</Badge>
                  </div>
                  <p className="text-sm text-gray-400">
                    {formatCurrency(transaction.amount, transaction.asset)}
                    {transaction.asset !== "USD" && ` @ $${transaction.price.toLocaleString()}`}
                  </p>
                  <p className="text-xs text-gray-500">{transaction.timestamp}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-medium text-white">
                  {transaction.asset === "USD"
                    ? formatCurrency(transaction.amount, transaction.asset)
                    : `$${(transaction.amount * transaction.price).toLocaleString()}`}
                </p>
                {transaction.fee > 0 && <p className="text-xs text-gray-400">Fee: ${transaction.fee}</p>}
              </div>
            </div>
          ))}
        </div>
        <div className="mt-4 pt-4 border-t border-white/10">
          <Link href="/transactions">
            <Button variant="ghost" className="w-full text-purple-400 hover:text-purple-300 hover:bg-purple-500/10">
              View All Transactions →
            </Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  )
}
