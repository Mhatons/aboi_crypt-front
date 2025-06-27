"use client"

import { useState, useMemo } from "react"
import { DashboardHeader } from "@/components/dashboard-header"
import { TransactionStats } from "@/components/transaction-stats"
import { TransactionFilters } from "@/components/transaction-filters"
import { TransactionTable } from "@/components/transaction-table"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Download, ArrowLeft } from "lucide-react"
import Link from "next/link"

// Mock transaction data - 150 transactions
const generateMockTransactions = () => {
  const types = ["buy", "sell", "deposit", "withdrawal"]
  const assets = ["BTC", "ETH", "USD", "ADA", "SOL", "DOT", "LINK", "UNI"]
  const statuses = ["completed", "pending", "failed"]
  const transactions = []

  for (let i = 0; i < 150; i++) {
    const type = types[Math.floor(Math.random() * types.length)]
    const asset = assets[Math.floor(Math.random() * assets.length)]
    const status = statuses[Math.floor(Math.random() * statuses.length)]
    const amount = Math.random() * 10 + 0.1
    const price =
      asset === "BTC"
        ? 102000 + Math.random() * 5000
        : asset === "ETH"
          ? 3800 + Math.random() * 200
          : asset === "USD"
            ? 1
            : Math.random() * 100 + 1
    const total = amount * price
    const fee = total * 0.001 // 0.1% fee

    transactions.push({
      id: `tx_${i + 1}`,
      type,
      asset,
      amount,
      price,
      total,
      fee,
      status,
      timestamp: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000), // Last 30 days
      txHash: `0x${Math.random().toString(16).substr(2, 64)}`,
    })
  }

  return transactions.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
}

export default function TransactionsPage() {
  const [transactions] = useState(generateMockTransactions())
  const [searchTerm, setSearchTerm] = useState("")
  const [typeFilter, setTypeFilter] = useState("all")
  const [statusFilter, setStatusFilter] = useState("all")
  const [assetFilter, setAssetFilter] = useState("all")
  const [dateFilter, setDateFilter] = useState("all")
  const [sortField, setSortField] = useState("timestamp")
  const [sortDirection, setSortDirection] = useState("desc")
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 20

  // Filter and sort transactions
  const filteredTransactions = useMemo(() => {
    const filtered = transactions.filter((tx) => {
      const matchesSearch =
        searchTerm === "" ||
        tx.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        tx.type.toLowerCase().includes(searchTerm.toLowerCase()) ||
        tx.asset.toLowerCase().includes(searchTerm.toLowerCase()) ||
        tx.status.toLowerCase().includes(searchTerm.toLowerCase()) ||
        tx.txHash.toLowerCase().includes(searchTerm.toLowerCase())

      const matchesType = typeFilter === "all" || tx.type === typeFilter
      const matchesStatus = statusFilter === "all" || tx.status === statusFilter
      const matchesAsset = assetFilter === "all" || tx.asset === assetFilter

      let matchesDate = true
      if (dateFilter !== "all") {
        const now = new Date()
        const txDate = tx.timestamp
        switch (dateFilter) {
          case "today":
            matchesDate = txDate.toDateString() === now.toDateString()
            break
          case "week":
            matchesDate = now.getTime() - txDate.getTime() <= 7 * 24 * 60 * 60 * 1000
            break
          case "month":
            matchesDate = now.getTime() - txDate.getTime() <= 30 * 24 * 60 * 60 * 1000
            break
          case "quarter":
            matchesDate = now.getTime() - txDate.getTime() <= 90 * 24 * 60 * 60 * 1000
            break
          case "year":
            matchesDate = now.getTime() - txDate.getTime() <= 365 * 24 * 60 * 60 * 1000
            break
        }
      }

      return matchesSearch && matchesType && matchesStatus && matchesAsset && matchesDate
    })

    // Sort transactions
    filtered.sort((a, b) => {
      let aValue = a[sortField]
      let bValue = b[sortField]

      if (sortField === "timestamp") {
        aValue = a.timestamp.getTime()
        bValue = b.timestamp.getTime()
      }

      if (typeof aValue === "string") {
        aValue = aValue.toLowerCase()
        bValue = bValue.toLowerCase()
      }

      if (sortDirection === "asc") {
        return aValue < bValue ? -1 : aValue > bValue ? 1 : 0
      } else {
        return aValue > bValue ? -1 : aValue < bValue ? 1 : 0
      }
    })

    return filtered
  }, [transactions, searchTerm, typeFilter, statusFilter, assetFilter, dateFilter, sortField, sortDirection])

  // Pagination
  const totalPages = Math.ceil(filteredTransactions.length / itemsPerPage)
  const paginatedTransactions = filteredTransactions.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage)

  const handleSort = (field: string) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc")
    } else {
      setSortField(field)
      setSortDirection("desc")
    }
  }

  const clearFilters = () => {
    setSearchTerm("")
    setTypeFilter("all")
    setStatusFilter("all")
    setAssetFilter("all")
    setDateFilter("all")
    setCurrentPage(1)
  }

  const activeFiltersCount = [
    searchTerm !== "",
    typeFilter !== "all",
    statusFilter !== "all",
    assetFilter !== "all",
    dateFilter !== "all",
  ].filter(Boolean).length

  const handleExport = () => {
    const csvContent = [
      ["Date", "Type", "Asset", "Amount", "Price", "Total", "Fee", "Status", "TX Hash"].join(","),
      ...filteredTransactions.map((tx) =>
        [
          tx.timestamp.toISOString(),
          tx.type,
          tx.asset,
          tx.amount,
          tx.price,
          tx.total,
          tx.fee,
          tx.status,
          tx.txHash,
        ].join(","),
      ),
    ].join("\n")

    const blob = new Blob([csvContent], { type: "text/csv" })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = "transactions.csv"
    a.click()
    window.URL.revokeObjectURL(url)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      <DashboardHeader />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center space-x-4">
            <Link href="/dashboard">
              <Button variant="ghost" size="sm" className="text-white hover:text-purple-300">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Dashboard
              </Button>
            </Link>
            <div>
              <h1 className="text-3xl font-bold text-white">Transaction History</h1>
              <p className="text-gray-300">Complete record of all your trading activity</p>
            </div>
          </div>
          <Button onClick={handleExport} className="bg-purple-600 hover:bg-purple-700">
            <Download className="h-4 w-4 mr-2" />
            Export CSV
          </Button>
        </div>

        {/* Stats */}
        <TransactionStats transactions={transactions} />

        {/* Filters */}
        <TransactionFilters
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          typeFilter={typeFilter}
          setTypeFilter={setTypeFilter}
          statusFilter={statusFilter}
          setStatusFilter={setStatusFilter}
          assetFilter={assetFilter}
          setAssetFilter={setAssetFilter}
          dateFilter={dateFilter}
          setDateFilter={setDateFilter}
          activeFiltersCount={activeFiltersCount}
          onClearFilters={clearFilters}
        />

        {/* Results Summary */}
        <Card className="bg-white/5 border-white/10 backdrop-blur-md mb-6">
          <CardContent className="py-4">
            <div className="flex items-center justify-between">
              <div className="text-white">
                Showing {paginatedTransactions.length} of {filteredTransactions.length} transactions
                {activeFiltersCount > 0 && (
                  <span className="text-gray-400 ml-2">
                    ({activeFiltersCount} filter{activeFiltersCount !== 1 ? "s" : ""} active)
                  </span>
                )}
              </div>
              <div className="text-gray-400">
                Page {currentPage} of {totalPages}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Transaction Table */}
        <TransactionTable
          transactions={paginatedTransactions}
          sortField={sortField}
          sortDirection={sortDirection}
          onSort={handleSort}
        />

        {/* Pagination */}
        {totalPages > 1 && (
          <Card className="bg-white/5 border-white/10 backdrop-blur-md mt-6">
            <CardContent className="py-4">
              <div className="flex items-center justify-between">
                <Button
                  variant="outline"
                  onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                  disabled={currentPage === 1}
                  className="border-white/20 text-white hover:bg-white/10"
                >
                  Previous
                </Button>
                <div className="flex items-center space-x-2">
                  {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                    const pageNum = Math.max(1, Math.min(totalPages - 4, currentPage - 2)) + i
                    return (
                      <Button
                        key={pageNum}
                        variant={currentPage === pageNum ? "default" : "outline"}
                        size="sm"
                        onClick={() => setCurrentPage(pageNum)}
                        className={
                          currentPage === pageNum
                            ? "bg-purple-600 hover:bg-purple-700"
                            : "border-white/20 text-white hover:bg-white/10"
                        }
                      >
                        {pageNum}
                      </Button>
                    )
                  })}
                </div>
                <Button
                  variant="outline"
                  onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                  disabled={currentPage === totalPages}
                  className="border-white/20 text-white hover:bg-white/10"
                >
                  Next
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  )
}
