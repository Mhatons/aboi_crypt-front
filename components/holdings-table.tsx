"use client"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ArrowUpDown, ArrowUp, ArrowDown, TrendingUp, TrendingDown } from "lucide-react"

interface Holding {
  id: string
  symbol: string
  name: string
  amount: number
  avgBuyPrice: number
  currentPrice: number
  value: number
  pnl: number
  pnlPercentage: number
  allocation: number
  dayChange: number
}

interface HoldingsTableProps {
  holdings: Holding[]
  sortBy: string
  sortOrder: "asc" | "desc"
  onSort: (field: string, order: "asc" | "desc") => void
}

export function HoldingsTable({ holdings, sortBy, sortOrder, onSort }: HoldingsTableProps) {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 2,
    }).format(amount)
  }

  const formatPercentage = (percentage: number) => {
    return `${percentage >= 0 ? "+" : ""}${percentage.toFixed(2)}%`
  }

  const handleSort = (field: string) => {
    const newOrder = sortBy === field && sortOrder === "desc" ? "asc" : "desc"
    onSort(field, newOrder)
  }

  const getSortIcon = (field: string) => {
    if (sortBy !== field) {
      return <ArrowUpDown className="h-4 w-4" />
    }
    return sortOrder === "asc" ? <ArrowUp className="h-4 w-4" /> : <ArrowDown className="h-4 w-4" />
  }

  const sortedHoldings = [...holdings].sort((a, b) => {
    let aValue = a[sortBy as keyof Holding]
    let bValue = b[sortBy as keyof Holding]

    if (typeof aValue === "string") {
      aValue = aValue.toLowerCase()
      bValue = (bValue as string).toLowerCase()
    }

    if (sortOrder === "asc") {
      return aValue < bValue ? -1 : aValue > bValue ? 1 : 0
    } else {
      return aValue > bValue ? -1 : aValue < bValue ? 1 : 0
    }
  })

  return (
    <Card className="bg-white/5 border-white/10 backdrop-blur-sm">
      <CardHeader>
        <CardTitle className="text-white">Holdings</CardTitle>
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
                    onClick={() => handleSort("symbol")}
                    className="text-gray-300 hover:text-white p-0 h-auto font-medium"
                  >
                    Asset {getSortIcon("symbol")}
                  </Button>
                </th>
                <th className="text-right py-3 px-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleSort("amount")}
                    className="text-gray-300 hover:text-white p-0 h-auto font-medium"
                  >
                    Amount {getSortIcon("amount")}
                  </Button>
                </th>
                <th className="text-right py-3 px-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleSort("currentPrice")}
                    className="text-gray-300 hover:text-white p-0 h-auto font-medium"
                  >
                    Price {getSortIcon("currentPrice")}
                  </Button>
                </th>
                <th className="text-right py-3 px-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleSort("value")}
                    className="text-gray-300 hover:text-white p-0 h-auto font-medium"
                  >
                    Value {getSortIcon("value")}
                  </Button>
                </th>
                <th className="text-right py-3 px-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleSort("pnl")}
                    className="text-gray-300 hover:text-white p-0 h-auto font-medium"
                  >
                    P&L {getSortIcon("pnl")}
                  </Button>
                </th>
                <th className="text-right py-3 px-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleSort("allocation")}
                    className="text-gray-300 hover:text-white p-0 h-auto font-medium"
                  >
                    Allocation {getSortIcon("allocation")}
                  </Button>
                </th>
                <th className="text-right py-3 px-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleSort("dayChange")}
                    className="text-gray-300 hover:text-white p-0 h-auto font-medium"
                  >
                    24h {getSortIcon("dayChange")}
                  </Button>
                </th>
              </tr>
            </thead>
            <tbody>
              {sortedHoldings.map((holding) => (
                <tr key={holding.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                  <td className="py-4 px-2">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center">
                        <span className="text-white text-xs font-bold">{holding.symbol.charAt(0)}</span>
                      </div>
                      <div>
                        <p className="font-medium text-white">{holding.symbol}</p>
                        <p className="text-sm text-gray-400">{holding.name}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-2 text-right">
                    <p className="text-white font-medium">{holding.amount.toFixed(8)}</p>
                    <p className="text-sm text-gray-400">Avg: {formatCurrency(holding.avgBuyPrice)}</p>
                  </td>
                  <td className="py-4 px-2 text-right">
                    <p className="text-white font-medium">{formatCurrency(holding.currentPrice)}</p>
                  </td>
                  <td className="py-4 px-2 text-right">
                    <p className="text-white font-medium">{formatCurrency(holding.value)}</p>
                  </td>
                  <td className="py-4 px-2 text-right">
                    <div className="flex items-center justify-end space-x-1">
                      {holding.pnl >= 0 ? (
                        <TrendingUp className="h-4 w-4 text-green-400" />
                      ) : (
                        <TrendingDown className="h-4 w-4 text-red-400" />
                      )}
                      <div>
                        <p className={`font-medium ${holding.pnl >= 0 ? "text-green-400" : "text-red-400"}`}>
                          {holding.pnl >= 0 ? "+" : ""}
                          {formatCurrency(holding.pnl)}
                        </p>
                        <p className={`text-sm ${holding.pnlPercentage >= 0 ? "text-green-400" : "text-red-400"}`}>
                          {formatPercentage(holding.pnlPercentage)}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-2 text-right">
                    <div className="flex items-center justify-end space-x-2">
                      <div className="w-16 bg-white/10 rounded-full h-2">
                        <div
                          className="bg-purple-500 h-2 rounded-full"
                          style={{ width: `${Math.min(100, holding.allocation)}%` }}
                        />
                      </div>
                      <span className="text-white font-medium w-12 text-right">{holding.allocation.toFixed(1)}%</span>
                    </div>
                  </td>
                  <td className="py-4 px-2 text-right">
                    <Badge
                      className={
                        holding.dayChange >= 0
                          ? "bg-green-500/20 text-green-400 border-green-500/30"
                          : "bg-red-500/20 text-red-400 border-red-500/30"
                      }
                    >
                      {formatPercentage(holding.dayChange)}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  )
}
