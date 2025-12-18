"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { 
  ArrowLeft, 
  Download, 
  TrendingUp, 
  TrendingDown, 
  DollarSign,
  Calendar,
  Filter,
  BarChart3,
  PieChart,
  Activity,
  Loader2
} from "lucide-react";
import { AdminHeader } from "@/components/admin-header";
import Link from "next/link";

interface RevenueData {
  id: string;
  date: string;
  type: "deposit" | "withdrawal" | "fee" | "trading";
  amount: number;
  user: string;
  method: string;
  status: "completed" | "pending" | "failed";
}

export default function RevenuePage() {
  const [revenue, setRevenue] = useState<RevenueData[]>([]);
  const [displayedRevenue, setDisplayedRevenue] = useState<RevenueData[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(20);
  const [dateFilter, setDateFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  
  const [stats, setStats] = useState({
    total: 0,
    monthly: 0,
    weekly: 0,
    daily: 0,
    change: 0,
    trend: "up",
    totalTransactions: 0,
    averageTransaction: 0,
    topRevenueSource: "",
    growthRate: 0
  });

  useEffect(() => {
    const mockRevenue: RevenueData[] = Array.from({ length: 200 }, (_, i) => ({
      id: `rev-${i + 1}`,
      date: new Date(Date.now() - Math.random() * 90 * 24 * 60 * 60 * 1000).toISOString(),
      type: ["deposit", "withdrawal", "fee", "trading"][Math.floor(Math.random() * 4)] as any,
      amount: Math.random() * 15000 + 100,
      user: `User ${Math.floor(Math.random() * 100) + 1}`,
      method: ["Bank Transfer", "Credit Card", "Crypto", "PayPal"][Math.floor(Math.random() * 4)],
      status: ["completed", "pending", "failed"][Math.floor(Math.random() * 3)] as any
    }));
    setRevenue(mockRevenue);
    
    // Calculate comprehensive stats
    const total = mockRevenue.reduce((sum, r) => sum + r.amount, 0);
    const monthly = mockRevenue.filter(r => new Date(r.date) > new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)).reduce((sum, r) => sum + r.amount, 0);
    const weekly = mockRevenue.filter(r => new Date(r.date) > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)).reduce((sum, r) => sum + r.amount, 0);
    const daily = mockRevenue.filter(r => new Date(r.date) > new Date(Date.now() - 24 * 60 * 60 * 1000)).reduce((sum, r) => sum + r.amount, 0);
    const totalTransactions = mockRevenue.length;
    const averageTransaction = total / totalTransactions;
    
    // Calculate top revenue source
    const typeCounts = mockRevenue.reduce((acc, r) => {
      acc[r.type] = (acc[r.type] || 0) + r.amount;
      return acc;
    }, {} as Record<string, number>);
    const topRevenueSource = Object.entries(typeCounts).sort(([,a], [,b]) => b - a)[0]?.[0] || "deposits";
    
    setStats({
      total,
      monthly,
      weekly,
      daily,
      change: 12.5,
      trend: "up",
      totalTransactions,
      averageTransaction,
      topRevenueSource,
      growthRate: 8.7
    });
  }, []);

  useEffect(() => {
    let filtered = revenue;
    
    // Apply date filter
    if (dateFilter !== "all") {
      const now = new Date();
      const filterDate = new Date();
      switch (dateFilter) {
        case "today":
          filterDate.setDate(now.getDate() - 1);
          break;
        case "week":
          filterDate.setDate(now.getDate() - 7);
          break;
        case "month":
          filterDate.setMonth(now.getMonth() - 1);
          break;
        case "quarter":
          filterDate.setMonth(now.getMonth() - 3);
          break;
      }
      filtered = filtered.filter(r => new Date(r.date) > filterDate);
    }
    
    // Apply type filter
    if (typeFilter !== "all") {
      filtered = filtered.filter(r => r.type === typeFilter);
    }
    
    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(r => 
        r.user.toLowerCase().includes(searchTerm.toLowerCase()) ||
        r.method.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    // Sort by date (recent first)
    filtered.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    
    // Pagination
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    setDisplayedRevenue(filtered.slice(startIndex, endIndex));
  }, [revenue, dateFilter, typeFilter, searchTerm, currentPage]);

  const loadMore = () => {
    setIsLoading(true);
    setTimeout(() => {
      setCurrentPage(prev => prev + 1);
      setIsLoading(false);
    }, 500);
  };

  const hasMoreData = displayedRevenue.length < revenue.length;

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-green-500/10 text-green-500 border-green-500/30";
      case "pending":
        return "bg-yellow-500/10 text-yellow-500 border-yellow-500/30";
      case "failed":
        return "bg-red-500/10 text-red-500 border-red-500/30";
      default:
        return "bg-gray-500/10 text-gray-500 border-gray-500/30";
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case "deposit":
        return "bg-blue-500/10 text-blue-500 border-blue-500/30";
      case "withdrawal":
        return "bg-purple-500/10 text-purple-500 border-purple-500/30";
      case "fee":
        return "bg-orange-500/10 text-orange-500 border-orange-500/30";
      case "trading":
        return "bg-emerald-500/10 text-emerald-500 border-emerald-500/30";
      default:
        return "bg-gray-500/10 text-gray-500 border-gray-500/30";
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      <AdminHeader />
      
      {/* Back to Dashboard Button */}
      <div className="container mx-auto px-4 py-4">
        <Link href="/admin/dashboard">
          <Button variant="ghost" size="sm" className="text-white hover:bg-white/10">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Dashboard
          </Button>
        </Link>
      </div>
      
      <main className="container mx-auto px-4 py-6">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold text-white bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
              Revenue Analytics
            </h1>
            <p className="text-gray-400 mt-2">Comprehensive platform revenue breakdown and analytics</p>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" className="border-white/20 text-gray-300 hover:text-white bg-white/10 hover:bg-white/20">
              <BarChart3 className="w-4 h-4 mr-2" />
              Generate Report
            </Button>
            <Button className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600">
              <Download className="w-4 h-4 mr-2" />
              Export Data
            </Button>
          </div>
        </div>

        {/* Enhanced Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="bg-gradient-to-br from-green-500/10 to-emerald-500/10 border-green-500/20 backdrop-blur-sm hover:scale-105 transition-transform">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <DollarSign className="w-6 h-6 text-green-400" />
                    <span className="text-3xl font-bold text-white">
                      ${stats.total.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                    </span>
                  </div>
                  <p className="text-sm text-gray-300">Total Revenue</p>
                  <div className="flex items-center mt-2">
                    <TrendingUp className="w-4 h-4 text-green-400 mr-1" />
                    <span className="text-xs text-green-400">+{stats.change}% from last month</span>
                  </div>
                </div>
                <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center">
                  <Activity className="w-8 h-8 text-green-400" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-blue-500/10 to-cyan-500/10 border-blue-500/20 backdrop-blur-sm hover:scale-105 transition-transform">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <TrendingUp className="w-6 h-6 text-blue-400" />
                    <span className="text-3xl font-bold text-white">
                      ${stats.monthly.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                    </span>
                  </div>
                  <p className="text-sm text-gray-300">Monthly Revenue</p>
                  <Progress value={75} className="h-2 mt-3 bg-blue-500/20" />
                </div>
                <div className="w-16 h-16 bg-blue-500/20 rounded-full flex items-center justify-center">
                  <BarChart3 className="w-8 h-8 text-blue-400" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-purple-500/10 to-pink-500/10 border-purple-500/20 backdrop-blur-sm hover:scale-105 transition-transform">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <TrendingUp className="w-6 h-6 text-purple-400" />
                    <span className="text-3xl font-bold text-white">
                      ${stats.weekly.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                    </span>
                  </div>
                  <p className="text-sm text-gray-300">Weekly Revenue</p>
                  <Progress value={60} className="h-2 mt-3 bg-purple-500/20" />
                </div>
                <div className="w-16 h-16 bg-purple-500/20 rounded-full flex items-center justify-center">
                  <PieChart className="w-8 h-8 text-purple-400" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-yellow-500/10 to-orange-500/10 border-yellow-500/20 backdrop-blur-sm hover:scale-105 transition-transform">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <TrendingUp className="w-6 h-6 text-yellow-400" />
                    <span className="text-3xl font-bold text-white">
                      ${stats.daily.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                    </span>
                  </div>
                  <p className="text-sm text-gray-300">Daily Revenue</p>
                  <Progress value={45} className="h-2 mt-3 bg-yellow-500/20" />
                </div>
                <div className="w-16 h-16 bg-yellow-500/20 rounded-full flex items-center justify-center">
                  <Calendar className="w-8 h-8 text-yellow-400" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Additional Analytics */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="bg-white/5 border-white/10 backdrop-blur-sm">
            <CardContent className="p-6">
              <div className="text-center">
                <div className="text-2xl font-bold text-white">{stats.totalTransactions.toLocaleString()}</div>
                <p className="text-sm text-gray-400">Total Transactions</p>
                <div className="mt-2 text-xs text-green-400">+{stats.growthRate}% growth</div>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-white/5 border-white/10 backdrop-blur-sm">
            <CardContent className="p-6">
              <div className="text-center">
                <div className="text-2xl font-bold text-white">${stats.averageTransaction.toFixed(2)}</div>
                <p className="text-sm text-gray-400">Average Transaction</p>
                <div className="mt-2 text-xs text-blue-400">Per transaction</div>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-white/5 border-white/10 backdrop-blur-sm">
            <CardContent className="p-6">
              <div className="text-center">
                <div className="text-2xl font-bold text-white capitalize">{stats.topRevenueSource}</div>
                <p className="text-sm text-gray-400">Top Revenue Source</p>
                <div className="mt-2 text-xs text-purple-400">Primary income</div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <Card className="bg-white/5 border-white/10 backdrop-blur-sm mb-6">
          <CardContent className="p-6">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <Input
                  placeholder="Search by user or payment method..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="bg-white/10 border-white/20 text-white placeholder-gray-400"
                />
              </div>
              <Select value={dateFilter} onValueChange={setDateFilter}>
                <SelectTrigger className="w-40 bg-white/10 border-white/20 text-white">
                  <SelectValue placeholder="Date Range" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Time</SelectItem>
                  <SelectItem value="today">Today</SelectItem>
                  <SelectItem value="week">This Week</SelectItem>
                  <SelectItem value="month">This Month</SelectItem>
                  <SelectItem value="quarter">This Quarter</SelectItem>
                </SelectContent>
              </Select>
              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger className="w-40 bg-white/10 border-white/20 text-white">
                  <SelectValue placeholder="Revenue Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="deposit">Deposits</SelectItem>
                  <SelectItem value="withdrawal">Withdrawals</SelectItem>
                  <SelectItem value="fee">Fees</SelectItem>
                  <SelectItem value="trading">Trading</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Revenue Table */}
        <Card className="bg-white/5 border-white/10 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="text-white">Revenue Breakdown ({displayedRevenue.length})</CardTitle>
            <CardDescription className="text-gray-300">
              Showing {displayedRevenue.length} of {revenue.length} revenue records
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow className="border-white/10">
                  <TableHead className="text-white">Date</TableHead>
                  <TableHead className="text-white">Type</TableHead>
                  <TableHead className="text-white">User</TableHead>
                  <TableHead className="text-white">Method</TableHead>
                  <TableHead className="text-white">Amount</TableHead>
                  <TableHead className="text-white">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {displayedRevenue.map((r) => (
                  <TableRow key={r.id} className="border-white/10 hover:bg-white/5 transition-colors">
                    <TableCell className="text-gray-300">
                      {new Date(r.date).toLocaleDateString('en-US', { 
                        year: 'numeric', 
                        month: 'short', 
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </TableCell>
                    <TableCell>
                      <Badge className={getTypeColor(r.type)}>
                        {r.type}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-gray-300 font-medium">{r.user}</TableCell>
                    <TableCell className="text-gray-300">{r.method}</TableCell>
                    <TableCell className="text-white font-semibold">
                      ${r.amount.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                    </TableCell>
                    <TableCell>
                      <Badge className={getStatusColor(r.status)}>
                        {r.status}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            
            {/* Load More Button */}
            {hasMoreData && (
              <div className="flex justify-center mt-6">
                <Button 
                  onClick={loadMore} 
                  disabled={isLoading}
                  className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Loading...
                    </>
                  ) : (
                    'Load More'
                  )}
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
} 