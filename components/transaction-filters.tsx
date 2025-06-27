"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Search, Filter, X } from "lucide-react"

interface TransactionFiltersProps {
  searchTerm: string
  setSearchTerm: (term: string) => void
  typeFilter: string
  setTypeFilter: (type: string) => void
  statusFilter: string
  setStatusFilter: (status: string) => void
  assetFilter: string
  setAssetFilter: (asset: string) => void
  dateFilter: string
  setDateFilter: (date: string) => void
  activeFiltersCount: number
  onClearFilters: () => void
}

export function TransactionFilters({
  searchTerm,
  setSearchTerm,
  typeFilter,
  setTypeFilter,
  statusFilter,
  setStatusFilter,
  assetFilter,
  setAssetFilter,
  dateFilter,
  setDateFilter,
  activeFiltersCount,
  onClearFilters,
}: TransactionFiltersProps) {
  return (
    <Card className="bg-white/5 border-white/10 backdrop-blur-md mb-6">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-white flex items-center">
            <Filter className="mr-2 h-5 w-5" />
            Filters & Search
          </CardTitle>
          {activeFiltersCount > 0 && (
            <div className="flex items-center space-x-2">
              <Badge className="bg-purple-500/20 text-purple-400 border-purple-500/30">
                {activeFiltersCount} active
              </Badge>
              <Button
                variant="outline"
                size="sm"
                onClick={onClearFilters}
                className="border-white/20 text-white hover:bg-white/10 bg-transparent"
              >
                <X className="h-4 w-4 mr-1" />
                Clear All
              </Button>
            </div>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Search transactions..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 bg-white/10 border-white/20 text-white placeholder:text-gray-400"
            />
          </div>

          {/* Type Filter */}
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="bg-white/10 border-white/20 text-white">
              <SelectValue placeholder="All Types" />
            </SelectTrigger>
            <SelectContent className="bg-gray-800 border-gray-700">
              <SelectItem value="all" className="text-white hover:bg-gray-700">
                All Types
              </SelectItem>
              <SelectItem value="buy" className="text-white hover:bg-gray-700">
                Buy
              </SelectItem>
              <SelectItem value="sell" className="text-white hover:bg-gray-700">
                Sell
              </SelectItem>
              <SelectItem value="deposit" className="text-white hover:bg-gray-700">
                Deposit
              </SelectItem>
              <SelectItem value="withdrawal" className="text-white hover:bg-gray-700">
                Withdrawal
              </SelectItem>
            </SelectContent>
          </Select>

          {/* Status Filter */}
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="bg-white/10 border-white/20 text-white">
              <SelectValue placeholder="All Status" />
            </SelectTrigger>
            <SelectContent className="bg-gray-800 border-gray-700">
              <SelectItem value="all" className="text-white hover:bg-gray-700">
                All Status
              </SelectItem>
              <SelectItem value="completed" className="text-white hover:bg-gray-700">
                Completed
              </SelectItem>
              <SelectItem value="pending" className="text-white hover:bg-gray-700">
                Pending
              </SelectItem>
              <SelectItem value="failed" className="text-white hover:bg-gray-700">
                Failed
              </SelectItem>
            </SelectContent>
          </Select>

          {/* Asset Filter */}
          <Select value={assetFilter} onValueChange={setAssetFilter}>
            <SelectTrigger className="bg-white/10 border-white/20 text-white">
              <SelectValue placeholder="All Assets" />
            </SelectTrigger>
            <SelectContent className="bg-gray-800 border-gray-700">
              <SelectItem value="all" className="text-white hover:bg-gray-700">
                All Assets
              </SelectItem>
              <SelectItem value="BTC" className="text-white hover:bg-gray-700">
                Bitcoin (BTC)
              </SelectItem>
              <SelectItem value="ETH" className="text-white hover:bg-gray-700">
                Ethereum (ETH)
              </SelectItem>
              <SelectItem value="USD" className="text-white hover:bg-gray-700">
                US Dollar (USD)
              </SelectItem>
              <SelectItem value="ADA" className="text-white hover:bg-gray-700">
                Cardano (ADA)
              </SelectItem>
              <SelectItem value="SOL" className="text-white hover:bg-gray-700">
                Solana (SOL)
              </SelectItem>
              <SelectItem value="DOT" className="text-white hover:bg-gray-700">
                Polkadot (DOT)
              </SelectItem>
              <SelectItem value="LINK" className="text-white hover:bg-gray-700">
                Chainlink (LINK)
              </SelectItem>
              <SelectItem value="UNI" className="text-white hover:bg-gray-700">
                Uniswap (UNI)
              </SelectItem>
            </SelectContent>
          </Select>

          {/* Date Filter */}
          <Select value={dateFilter} onValueChange={setDateFilter}>
            <SelectTrigger className="bg-white/10 border-white/20 text-white">
              <SelectValue placeholder="All Time" />
            </SelectTrigger>
            <SelectContent className="bg-gray-800 border-gray-700">
              <SelectItem value="all" className="text-white hover:bg-gray-700">
                All Time
              </SelectItem>
              <SelectItem value="today" className="text-white hover:bg-gray-700">
                Today
              </SelectItem>
              <SelectItem value="week" className="text-white hover:bg-gray-700">
                This Week
              </SelectItem>
              <SelectItem value="month" className="text-white hover:bg-gray-700">
                This Month
              </SelectItem>
              <SelectItem value="quarter" className="text-white hover:bg-gray-700">
                This Quarter
              </SelectItem>
              <SelectItem value="year" className="text-white hover:bg-gray-700">
                This Year
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
      </CardContent>
    </Card>
  )
}
