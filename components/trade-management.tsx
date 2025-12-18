"use client"

import { useState, useEffect, useRef, Suspense } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  Users, 
  Search, 
  Filter, 
  Eye, 
  Download,
  RefreshCw,
  BarChart3,
  Wallet,
  Coins,
  User,
  Calendar,
  Clock,
  ArrowUpRight,
  ArrowDownRight,
  Activity,
  ArrowLeft,
  CheckCircle,
  XCircle,
  Edit,
  Loader2
} from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { useSearchParams } from "next/navigation"

interface UserBalance {
  available: number
  trading: number
  total: number
  coins: {
    [key: string]: {
      amount: number
      valueUSD: number
    }
  }
}

interface User {
  id: string
  name: string
  email: string
  username: string
  balance: UserBalance
  joinDate: string
  lastActive: string
  status: "active" | "suspended" | "pending"
  kycStatus: "verified" | "pending" | "rejected"
  totalTrades: number
  totalVolume: number
}

interface Trade {
  id: string
  userId: string
  user: User
  type: "buy" | "sell"
  pair: string
  amount: number
  price: number
  total: number
  fee: number
  status: "completed" | "pending" | "cancelled" | "failed"
  timestamp: string
  orderType: "market" | "limit" | "stop"
  side: "long" | "short"
  leverage?: number
  pnl?: number
  pnlPercentage?: number
}

// Simulated user data
const generateUsers = (): User[] => [
  {
    id: "user_001",
    name: "John Doe",
    email: "john.doe@email.com",
    username: "johndoe",
    balance: {
      available: 12500.50,
      trading: 8750.25,
      total: 21250.75,
      coins: {
        BTC: { amount: 0.5, valueUSD: 21500 },
        ETH: { amount: 2.5, valueUSD: 8750 },
        USDT: { amount: 5000, valueUSD: 5000 }
      }
    },
    joinDate: "2024-01-15",
    lastActive: "2024-01-20T10:30:00Z",
    status: "active",
    kycStatus: "verified",
    totalTrades: 156,
    totalVolume: 125000
  },
  {
    id: "user_002",
    name: "Sarah Smith",
    email: "sarah.smith@email.com",
    username: "sarahsmith",
    balance: {
      available: 8500.75,
      trading: 12000.50,
      total: 20501.25,
      coins: {
        BTC: { amount: 0.3, valueUSD: 12900 },
        ETH: { amount: 1.8, valueUSD: 6300 },
        ADA: { amount: 5000, valueUSD: 1301.25 }
      }
    },
    joinDate: "2024-01-10",
    lastActive: "2024-01-20T09:15:00Z",
    status: "active",
    kycStatus: "verified",
    totalTrades: 89,
    totalVolume: 89000
  },
  {
    id: "user_003",
    name: "Mike Wilson",
    email: "mike.wilson@email.com",
    username: "mikewilson",
    balance: {
      available: 2500.00,
      trading: 5000.00,
      total: 7500.00,
      coins: {
        ETH: { amount: 1.2, valueUSD: 4200 },
        USDT: { amount: 3300, valueUSD: 3300 }
      }
    },
    joinDate: "2024-01-18",
    lastActive: "2024-01-20T11:45:00Z",
    status: "active",
    kycStatus: "pending",
    totalTrades: 23,
    totalVolume: 15000
  }
]

// Simulated trade data
const generateTrades = (users: User[]): Trade[] => [
  {
    id: "trade_001",
    userId: "user_001",
    user: users[0],
    type: "buy",
    pair: "BTC/USDT",
    amount: 0.1,
    price: 43000,
    total: 4300,
    fee: 4.30,
    status: "completed",
    timestamp: "2024-01-20T10:30:00Z",
    orderType: "market",
    side: "long",
    pnl: 150,
    pnlPercentage: 3.49
  },
  {
    id: "trade_002",
    userId: "user_001",
    user: users[0],
    type: "sell",
    pair: "ETH/USDT",
    amount: 0.5,
    price: 3500,
    total: 1750,
    fee: 1.75,
    status: "completed",
    timestamp: "2024-01-20T09:15:00Z",
    orderType: "limit",
    side: "short",
    pnl: -25,
    pnlPercentage: -1.43
  },
  {
    id: "trade_003",
    userId: "user_002",
    user: users[1],
    type: "buy",
    pair: "BTC/USDT",
    amount: 0.05,
    price: 43200,
    total: 2160,
    fee: 2.16,
    status: "completed",
    timestamp: "2024-01-20T08:45:00Z",
    orderType: "market",
    side: "long",
    pnl: 80,
    pnlPercentage: 3.70
  },
  {
    id: "trade_004",
    userId: "user_002",
    user: users[1],
    type: "buy",
    pair: "ETH/USDT",
    amount: 1.0,
    price: 3480,
    total: 3480,
    fee: 3.48,
    status: "pending",
    timestamp: "2024-01-20T10:00:00Z",
    orderType: "limit",
    side: "long"
  },
  {
    id: "trade_005",
    userId: "user_003",
    user: users[2],
    type: "sell",
    pair: "ADA/USDT",
    amount: 1000,
    price: 0.26,
    total: 260,
    fee: 0.26,
    status: "completed",
    timestamp: "2024-01-20T07:30:00Z",
    orderType: "market",
    side: "short",
    pnl: 15,
    pnlPercentage: 5.77
  },
  {
    id: "trade_006",
    userId: "user_001",
    user: users[0],
    type: "buy",
    pair: "BTC/USDT",
    amount: 0.2,
    price: 42800,
    total: 8560,
    fee: 8.56,
    status: "completed",
    timestamp: "2024-01-19T16:20:00Z",
    orderType: "market",
    side: "long",
    leverage: 5,
    pnl: 400,
    pnlPercentage: 4.67
  }
]

export function TradeManagement() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <TradeManagementContent />
    </Suspense>
  );
}

function TradeManagementContent() {
  const [users, setUsers] = useState<User[]>([])
  const [trades, setTrades] = useState<Trade[]>([])
  const [selectedTrade, setSelectedTrade] = useState<Trade | null>(null)
  const [searchTerm, setSearchTerm] = useState("")
  const [filterStatus, setFilterStatus] = useState("all")
  const [filterType, setFilterType] = useState("all")
  const [filterPair, setFilterPair] = useState("all")
  const [sortBy, setSortBy] = useState("timestamp")
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc")
  const [isRefreshing, setIsRefreshing] = useState(false)
  const { toast } = useToast()
  const searchParams = useSearchParams()
  const itemRefs = useRef<{ [key: string]: HTMLTableRowElement | null }>({})

  // Handle scroll to highlighted item
  useEffect(() => {
    const highlightId = searchParams.get('highlight');
    if (highlightId && itemRefs.current[highlightId]) {
      setTimeout(() => {
        itemRefs.current[highlightId]?.scrollIntoView({
          behavior: 'smooth',
          block: 'center'
        });
        // Add highlight effect
        const element = itemRefs.current[highlightId];
        if (element) {
          element.classList.add('ring-2', 'ring-orange-500', 'ring-opacity-50', 'bg-orange-500/10');
          setTimeout(() => {
            element.classList.remove('ring-2', 'ring-orange-500', 'ring-opacity-50', 'bg-orange-500/10');
          }, 3000);
        }
      }, 500);
    }
  }, [searchParams, trades]);

  useEffect(() => {
    const userData = generateUsers()
    const tradeData = generateTrades(userData)
    setUsers(userData)
    setTrades(tradeData)
  }, [])

  const filteredTrades = trades.filter(trade => {
    const matchesSearch = 
      trade.user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      trade.user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      trade.user.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
      trade.pair.toLowerCase().includes(searchTerm.toLowerCase()) ||
      trade.id.toLowerCase().includes(searchTerm.toLowerCase())
    
    const matchesStatus = filterStatus === "all" || trade.status === filterStatus
    const matchesType = filterType === "all" || trade.type === filterType
    const matchesPair = filterPair === "all" || trade.pair === filterPair

    return matchesSearch && matchesStatus && matchesType && matchesPair
  }).sort((a, b) => {
    let comparison = 0
    switch (sortBy) {
      case "timestamp":
        comparison = new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
        break
      case "amount":
        comparison = a.amount - b.amount
        break
      case "total":
        comparison = a.total - b.total
        break
      case "user":
        comparison = a.user.name.localeCompare(b.user.name)
        break
      default:
        comparison = 0
    }
    return sortOrder === "asc" ? comparison : -comparison
  })

  const totalVolume = trades.reduce((sum, trade) => sum + trade.total, 0)
  const totalFees = trades.reduce((sum, trade) => sum + trade.fee, 0)
  const completedTrades = trades.filter(trade => trade.status === "completed").length
  const pendingTrades = trades.filter(trade => trade.status === "pending").length

  const refreshData = () => {
    setIsRefreshing(true)
    setTimeout(() => {
      const userData = generateUsers()
      const tradeData = generateTrades(userData)
      setUsers(userData)
      setTrades(tradeData)
      setIsRefreshing(false)
      toast({
        title: "Data refreshed",
        description: "Trade data has been updated.",
      })
    }, 1000)
  }

  const exportTrades = () => {
    const data = filteredTrades.map(trade => ({
      TradeID: trade.id,
      UserID: trade.userId,
      UserName: trade.user.name,
      UserEmail: trade.user.email,
      Type: trade.type,
      Pair: trade.pair,
      Amount: trade.amount,
      Price: trade.price,
      Total: trade.total,
      Fee: trade.fee,
      Status: trade.status,
      Timestamp: trade.timestamp,
      OrderType: trade.orderType,
      Side: trade.side,
      PnL: trade.pnl || 0,
      PnLPercentage: trade.pnlPercentage || 0
    }))

    const csv = [
      Object.keys(data[0]).join(','),
      ...data.map(row => Object.values(row).join(','))
    ].join('\n')

    const blob = new Blob([csv], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `trades_${new Date().toISOString().split('T')[0]}.csv`
    a.click()
    window.URL.revokeObjectURL(url)

    toast({
      title: "Export completed",
      description: "Trade data exported to CSV file.",
    })
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(amount)
  }

  const formatDate = (timestamp: string) => {
    return new Date(timestamp).toLocaleString()
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-green-500/20 text-green-400 border-green-500/30"
      case "pending":
        return "bg-yellow-500/20 text-yellow-400 border-yellow-500/30"
      case "cancelled":
        return "bg-red-500/20 text-red-400 border-red-500/30"
      case "failed":
        return "bg-gray-500/20 text-gray-400 border-gray-500/30"
      default:
        return "bg-gray-500/20 text-gray-400 border-gray-500/30"
    }
  }

  const getTypeIcon = (type: string) => {
    return type === "buy" ? 
      <TrendingUp className="h-4 w-4 text-green-400" /> : 
      <TrendingDown className="h-4 w-4 text-red-400" />
  }

  return (
    <div className="space-y-6">
      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="bg-white/5 border-white/10 backdrop-blur-sm">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-300">Total Volume</p>
                <p className="text-2xl font-bold text-white">{formatCurrency(totalVolume)}</p>
              </div>
              <BarChart3 className="h-8 w-8 text-purple-400" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white/5 border-white/10 backdrop-blur-sm">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-300">Total Fees</p>
                <p className="text-2xl font-bold text-white">{formatCurrency(totalFees)}</p>
              </div>
              <DollarSign className="h-8 w-8 text-green-400" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white/5 border-white/10 backdrop-blur-sm">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-300">Completed Trades</p>
                <p className="text-2xl font-bold text-white">{completedTrades}</p>
              </div>
              <Activity className="h-8 w-8 text-blue-400" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white/5 border-white/10 backdrop-blur-sm">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-300">Pending Trades</p>
                <p className="text-2xl font-bold text-white">{pendingTrades}</p>
              </div>
              <Clock className="h-8 w-8 text-yellow-400" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters and Actions */}
      <Card className="bg-white/5 border-white/10 backdrop-blur-sm">
        <CardContent className="p-6">
          <div className="flex flex-col lg:flex-row gap-4 items-center justify-between">
            <div className="flex flex-col sm:flex-row gap-4 flex-1">
              <Input
                placeholder="Search trades, users, pairs..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="bg-white/10 border-white/20 text-white placeholder:text-gray-400"
              />
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger className="bg-white/10 border-white/20 text-white w-full sm:w-auto">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent className="bg-slate-800 border-white/10">
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="cancelled">Cancelled</SelectItem>
                  <SelectItem value="failed">Failed</SelectItem>
                </SelectContent>
              </Select>
              <Select value={filterType} onValueChange={setFilterType}>
                <SelectTrigger className="bg-white/10 border-white/20 text-white w-full sm:w-auto">
                  <SelectValue placeholder="Type" />
                </SelectTrigger>
                <SelectContent className="bg-slate-800 border-white/10">
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="buy">Buy</SelectItem>
                  <SelectItem value="sell">Sell</SelectItem>
                </SelectContent>
              </Select>
              <Select value={filterPair} onValueChange={setFilterPair}>
                <SelectTrigger className="bg-white/10 border-white/20 text-white w-full sm:w-auto">
                  <SelectValue placeholder="Pair" />
                </SelectTrigger>
                <SelectContent className="bg-slate-800 border-white/10">
                  <SelectItem value="all">All Pairs</SelectItem>
                  <SelectItem value="BTC/USDT">BTC/USDT</SelectItem>
                  <SelectItem value="ETH/USDT">ETH/USDT</SelectItem>
                  <SelectItem value="ADA/USDT">ADA/USDT</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={refreshData}
                disabled={isRefreshing}
                className="border-white/20 text-white hover:bg-white/10"
              >
                <RefreshCw className={`h-4 w-4 mr-2 ${isRefreshing ? 'animate-spin' : ''}`} />
                Refresh
              </Button>
              <Button
                onClick={exportTrades}
                className="bg-purple-600 hover:bg-purple-700"
              >
                <Download className="h-4 w-4 mr-2" />
                Export
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Trades Table */}
      <Card className="bg-white/5 border-white/10 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="text-white">All Trades</CardTitle>
          <CardDescription className="text-gray-300">
            {filteredTrades.length} trades found
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="border-white/10">
                  <TableHead className="text-white">Trade</TableHead>
                  <TableHead className="text-white">User</TableHead>
                  <TableHead className="text-white">Type</TableHead>
                  <TableHead className="text-white">Pair</TableHead>
                  <TableHead className="text-white">Amount</TableHead>
                  <TableHead className="text-white">Price</TableHead>
                  <TableHead className="text-white">Total</TableHead>
                  <TableHead className="text-white">Fee</TableHead>
                  <TableHead className="text-white">Status</TableHead>
                  <TableHead className="text-white">Time</TableHead>
                  <TableHead className="text-white">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredTrades.map((trade) => (
                  <TableRow key={trade.id} className="border-white/10 hover:bg-white/5" ref={(el) => { itemRefs.current[trade.id] = el; }}>
                    <TableCell className="text-white font-mono text-sm">
                      {trade.id}
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="text-white font-medium">{trade.user.name}</span>
                        <span className="text-gray-400 text-sm">{trade.user.email}</span>
                        <span className="text-gray-500 text-xs">ID: {trade.userId}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        {getTypeIcon(trade.type)}
                        <Badge className={
                          trade.type === "buy" 
                            ? "bg-green-500/20 text-green-400 border-green-500/30" 
                            : "bg-red-500/20 text-red-400 border-red-500/30"
                        }>
                          {trade.type.toUpperCase()}
                        </Badge>
                      </div>
                    </TableCell>
                    <TableCell className="text-white font-medium">
                      {trade.pair}
                    </TableCell>
                    <TableCell className="text-white">
                      {trade.amount}
                    </TableCell>
                    <TableCell className="text-white">
                      {formatCurrency(trade.price)}
                    </TableCell>
                    <TableCell className="text-white font-medium">
                      {formatCurrency(trade.total)}
                    </TableCell>
                    <TableCell className="text-white">
                      {formatCurrency(trade.fee)}
                    </TableCell>
                    <TableCell>
                      <Badge className={getStatusColor(trade.status)}>
                        {trade.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-gray-400 text-sm">
                      {formatDate(trade.timestamp)}
                    </TableCell>
                    <TableCell>
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setSelectedTrade(trade)}
                            className="text-white hover:bg-white/10"
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="bg-slate-800 border-white/10 max-w-4xl max-h-[90vh] overflow-y-auto">
                          <DialogHeader>
                            <DialogTitle className="text-white">Trade Details</DialogTitle>
                            <DialogDescription className="text-gray-300">
                              Complete information about this trade and user
                            </DialogDescription>
                          </DialogHeader>
                          {selectedTrade && (
                            <div className="space-y-6">
                              {/* Trade Information */}
                              <Card className="bg-white/5 border-white/10">
                                <CardHeader>
                                  <CardTitle className="text-white">Trade Information</CardTitle>
                                </CardHeader>
                                <CardContent>
                                  <div className="grid grid-cols-2 gap-4">
                                    <div>
                                      <p className="text-gray-400 text-sm">Trade ID</p>
                                      <p className="text-white font-mono">{selectedTrade.id}</p>
                                    </div>
                                    <div>
                                      <p className="text-gray-400 text-sm">Status</p>
                                      <Badge className={getStatusColor(selectedTrade.status)}>
                                        {selectedTrade.status}
                                      </Badge>
                                    </div>
                                    <div>
                                      <p className="text-gray-400 text-sm">Type</p>
                                      <div className="flex items-center space-x-2">
                                        {getTypeIcon(selectedTrade.type)}
                                        <span className="text-white">{selectedTrade.type.toUpperCase()}</span>
                                      </div>
                                    </div>
                                    <div>
                                      <p className="text-gray-400 text-sm">Pair</p>
                                      <p className="text-white font-medium">{selectedTrade.pair}</p>
                                    </div>
                                    <div>
                                      <p className="text-gray-400 text-sm">Amount</p>
                                      <p className="text-white">{selectedTrade.amount}</p>
                                    </div>
                                    <div>
                                      <p className="text-gray-400 text-sm">Price</p>
                                      <p className="text-white">{formatCurrency(selectedTrade.price)}</p>
                                    </div>
                                    <div>
                                      <p className="text-gray-400 text-sm">Total</p>
                                      <p className="text-white font-medium">{formatCurrency(selectedTrade.total)}</p>
                                    </div>
                                    <div>
                                      <p className="text-gray-400 text-sm">Fee</p>
                                      <p className="text-white">{formatCurrency(selectedTrade.fee)}</p>
                                    </div>
                                    {selectedTrade.pnl !== undefined && (
                                      <div>
                                        <p className="text-gray-400 text-sm">PnL</p>
                                        <p className={`font-medium ${selectedTrade.pnl >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                                          {formatCurrency(selectedTrade.pnl)} ({selectedTrade.pnlPercentage?.toFixed(2)}%)
                                        </p>
                                      </div>
                                    )}
                                    <div>
                                      <p className="text-gray-400 text-sm">Order Type</p>
                                      <p className="text-white">{selectedTrade.orderType}</p>
                                    </div>
                                    <div>
                                      <p className="text-gray-400 text-sm">Side</p>
                                      <p className="text-white">{selectedTrade.side}</p>
                                    </div>
                                    {selectedTrade.leverage && (
                                      <div>
                                        <p className="text-gray-400 text-sm">Leverage</p>
                                        <p className="text-white">{selectedTrade.leverage}x</p>
                                      </div>
                                    )}
                                    <div>
                                      <p className="text-gray-400 text-sm">Timestamp</p>
                                      <p className="text-white">{formatDate(selectedTrade.timestamp)}</p>
                                    </div>
                                  </div>
                                </CardContent>
                              </Card>

                              {/* User Information */}
                              <Card className="bg-white/5 border-white/10">
                                <CardHeader>
                                  <CardTitle className="text-white">User Information</CardTitle>
                                </CardHeader>
                                <CardContent>
                                  <div className="grid grid-cols-2 gap-4">
                                    <div>
                                      <p className="text-gray-400 text-sm">User ID</p>
                                      <p className="text-white font-mono">{selectedTrade.user.id}</p>
                                    </div>
                                    <div>
                                      <p className="text-gray-400 text-sm">Username</p>
                                      <p className="text-white">{selectedTrade.user.username}</p>
                                    </div>
                                    <div>
                                      <p className="text-gray-400 text-sm">Name</p>
                                      <p className="text-white">{selectedTrade.user.name}</p>
                                    </div>
                                    <div>
                                      <p className="text-gray-400 text-sm">Email</p>
                                      <p className="text-white">{selectedTrade.user.email}</p>
                                    </div>
                                    <div>
                                      <p className="text-gray-400 text-sm">Status</p>
                                      <Badge className={
                                        selectedTrade.user.status === "active" 
                                          ? "bg-green-500/20 text-green-400 border-green-500/30"
                                          : "bg-red-500/20 text-red-400 border-red-500/30"
                                      }>
                                        {selectedTrade.user.status}
                                      </Badge>
                                    </div>
                                    <div>
                                      <p className="text-gray-400 text-sm">KYC Status</p>
                                      <Badge className={
                                        selectedTrade.user.kycStatus === "verified"
                                          ? "bg-green-500/20 text-green-400 border-green-500/30"
                                          : selectedTrade.user.kycStatus === "pending"
                                          ? "bg-yellow-500/20 text-yellow-400 border-yellow-500/30"
                                          : "bg-red-500/20 text-red-400 border-red-500/30"
                                      }>
                                        {selectedTrade.user.kycStatus}
                                      </Badge>
                                    </div>
                                    <div>
                                      <p className="text-gray-400 text-sm">Join Date</p>
                                      <p className="text-white">{selectedTrade.user.joinDate}</p>
                                    </div>
                                    <div>
                                      <p className="text-gray-400 text-sm">Last Active</p>
                                      <p className="text-white">{formatDate(selectedTrade.user.lastActive)}</p>
                                    </div>
                                    <div>
                                      <p className="text-gray-400 text-sm">Total Trades</p>
                                      <p className="text-white">{selectedTrade.user.totalTrades}</p>
                                    </div>
                                    <div>
                                      <p className="text-gray-400 text-sm">Total Volume</p>
                                      <p className="text-white">{formatCurrency(selectedTrade.user.totalVolume)}</p>
                                    </div>
                                  </div>
                                </CardContent>
                              </Card>

                              {/* User Balance */}
                              <Card className="bg-white/5 border-white/10">
                                <CardHeader>
                                  <CardTitle className="text-white">User Balance</CardTitle>
                                </CardHeader>
                                <CardContent>
                                  <div className="grid grid-cols-3 gap-4 mb-4">
                                    <div className="text-center p-4 bg-white/5 rounded-lg">
                                      <p className="text-gray-400 text-sm">Available</p>
                                      <p className="text-white text-xl font-bold">{formatCurrency(selectedTrade.user.balance.available)}</p>
                                    </div>
                                    <div className="text-center p-4 bg-white/5 rounded-lg">
                                      <p className="text-gray-400 text-sm">Trading</p>
                                      <p className="text-white text-xl font-bold">{formatCurrency(selectedTrade.user.balance.trading)}</p>
                                    </div>
                                    <div className="text-center p-4 bg-white/5 rounded-lg">
                                      <p className="text-gray-400 text-sm">Total</p>
                                      <p className="text-white text-xl font-bold">{formatCurrency(selectedTrade.user.balance.total)}</p>
                                    </div>
                                  </div>
                                  
                                  <div>
                                    <p className="text-gray-400 text-sm mb-3">Coin Holdings</p>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                      {Object.entries(selectedTrade.user.balance.coins).map(([coin, data]) => (
                                        <div key={coin} className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                                          <div className="flex items-center space-x-2">
                                            <Coins className="h-4 w-4 text-yellow-400" />
                                            <span className="text-white font-medium">{coin}</span>
                                          </div>
                                          <div className="text-right">
                                            <p className="text-white">{data.amount}</p>
                                            <p className="text-gray-400 text-sm">{formatCurrency(data.valueUSD)}</p>
                                          </div>
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                </CardContent>
                              </Card>
                            </div>
                          )}
                        </DialogContent>
                      </Dialog>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
} 