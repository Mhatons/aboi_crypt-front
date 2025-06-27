"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  ArrowUpRight,
  ArrowDownLeft,
  Clock,
  CheckCircle,
  XCircle,
  Copy,
} from "lucide-react"
import { useToast } from "@/hooks/use-toast"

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

interface TransactionTableProps {
  transactions: Transaction[]
  sortField: string
  sortDirection: string
  onSort: (field: string) => void
}

export function TransactionTable({ transactions, sortField, sortDirection, onSort }: TransactionTableProps) {
  const { toast } = useToast()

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

  const getSortIcon = (field: string) => {
    if (sortField !== field) {
      return <ArrowUpDown className="h-4 w-4" />
    }
    return sortDirection === "asc" ? <ArrowUp className="h-4 w-4" /> : <ArrowDown className="h-4 w-4" />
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

  const copyTxHash = (txHash: string) => {
    navigator.clipboard.writeText(txHash)
    toast({
      title: "Transaction Hash Copied",
      description: "Transaction hash has been copied to clipboard",
    })
  }

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(date)
  }

  return (
    <Card className="bg-white/5 border-white/10 backdrop-blur-md">
      <CardHeader>
        <CardTitle className="text-white">Transaction Details</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/10">
                <th className="text-left py-3 px-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onSort("timestamp")}
                    className="text-gray-300 hover:text-white p-0 h-auto font-medium"
                  >
                    Date {getSortIcon("timestamp")}
                  </Button>
                </th>
                <th className="text-left py-3 px-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onSort("type")}
                    className="text-gray-300 hover:text-white p-0 h-auto font-medium"
                  >
                    Type {getSortIcon("type")}
                  </Button>
                </th>
                <th className="text-left py-3 px-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onSort("asset")}
                    className="text-gray-300 hover:text-white p-0 h-auto font-medium"
                  >
                    Asset {getSortIcon("asset")}
                  </Button>
                </th>
                <th className="text-right py-3 px-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onSort("amount")}
                    className="text-gray-300 hover:text-white p-0 h-auto font-medium"
                  >
                    Amount {getSortIcon("amount")}
                  </Button>
                </th>
                <th className="text-right py-3 px-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onSort("price")}
                    className="text-gray-300 hover:text-white p-0 h-auto font-medium"
                  >
                    Price {getSortIcon("price")}
                  </Button>
                </th>
                <th className="text-right py-3 px-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onSort("total")}
                    className="text-gray-300 hover:text-white p-0 h-auto font-medium"
                  >
                    Total {getSortIcon("total")}
                  </Button>
                </th>
                <th className="text-right py-3 px-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onSort("fee")}
                    className="text-gray-300 hover:text-white p-0 h-auto font-medium"
                  >
                    Fee {getSortIcon("fee")}
                  </Button>
                </th>
                <th className="text-center py-3 px-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onSort("status")}
                    className="text-gray-300 hover:text-white p-0 h-auto font-medium"
                  >
                    Status {getSortIcon("status")}
                  </Button>
                </th>
                <th className="text-left py-3 px-2">
                  <span className="text-gray-300 font-medium">TX Hash</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {transactions.map((transaction) => (
                <tr key={transaction.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                  <td className="py-4 px-2">
                    <div className="text-white font-medium">{formatDate(transaction.timestamp)}</div>
                  </td>
                  <td className="py-4 px-2">
                    <div className="flex items-center space-x-2">
                      {getTransactionIcon(transaction.type)}
                      <span className="text-white font-medium capitalize">{transaction.type}</span>
                    </div>
                  </td>
                  <td className="py-4 px-2">
                    <div className="flex items-center space-x-2">
                      <div className="w-6 h-6 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center">
                        <span className="text-white text-xs font-bold">{transaction.asset.charAt(0)}</span>
                      </div>
                      <span className="text-white font-medium">{transaction.asset}</span>
                    </div>
                  </td>
                  <td className="py-4 px-2 text-right">
                    <div className="text-white font-medium">
                      {formatCurrency(transaction.amount, transaction.asset)}
                    </div>
                  </td>
                  <td className="py-4 px-2 text-right">
                    <div className="text-white font-medium">
                      {transaction.asset === "USD" ? "-" : `$${transaction.price.toLocaleString()}`}
                    </div>
                  </td>
                  <td className="py-4 px-2 text-right">
                    <div className="text-white font-medium">{formatCurrency(transaction.total, "USD")}</div>
                  </td>
                  <td className="py-4 px-2 text-right">
                    <div className="text-gray-400">
                      {transaction.fee > 0 ? formatCurrency(transaction.fee, "USD") : "-"}
                    </div>
                  </td>
                  <td className="py-4 px-2 text-center">
                    <div className="flex items-center justify-center space-x-2">
                      {getStatusIcon(transaction.status)}
                      <Badge className={getStatusColor(transaction.status)}>{transaction.status}</Badge>
                    </div>
                  </td>
                  <td className="py-4 px-2">
                    <div className="flex items-center space-x-2">
                      <span className="text-gray-400 font-mono text-sm">
                        {transaction.txHash.slice(0, 8)}...{transaction.txHash.slice(-6)}
                      </span>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => copyTxHash(transaction.txHash)}
                        className="text-gray-400 hover:text-white p-1 h-auto"
                      >
                        <Copy className="h-3 w-3" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {transactions.length === 0 && (
          <div className="text-center py-12">
            <div className="text-gray-400 text-lg">No transactions found</div>
            <div className="text-gray-500 text-sm mt-2">Try adjusting your filters</div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
