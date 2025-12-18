"use client";

import { useState, useEffect, useRef, Suspense } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  ArrowLeft, 
  Download, 
  Search, 
  CheckCircle, 
  XCircle, 
  Edit,
  Loader2,
  DollarSign,
  TrendingUp,
  Clock
} from "lucide-react";
import { AdminHeader } from "@/components/admin-header";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { adminDepositAPI } from "@/lib/api";
import { webSocketClient } from "@/lib/websocket-client";
import { useToast } from "@/hooks/use-toast";

interface Deposit {
  id: string;
  _id?: string;
  user: string;
  userEmail: string;
  amount: number;
  symbol?: string;
  method: string;
  status: "approved" | "pending" | "rejected" | "completed" | "failed";
  date: string;
  createdAt?: string;
  userId?: any;
}

function DepositsContent() {
  const [deposits, setDeposits] = useState<Deposit[]>([]);
  const [displayedDeposits, setDisplayedDeposits] = useState<Deposit[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(20);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [methodFilter, setMethodFilter] = useState("all");
  const [isLoading, setIsLoading] = useState(true);
  const [processingIds, setProcessingIds] = useState<string[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const searchParams = useSearchParams();
  const itemRefs = useRef<{ [key: string]: HTMLTableRowElement | null }>({});
  const { toast } = useToast();

  // Fetch deposits from API
  useEffect(() => {
    const fetchDeposits = async () => {
      try {
        const token = typeof window !== 'undefined' ? localStorage.getItem('adminToken') : null;
        if (!token) {
          setIsLoading(false);
          return;
        }

        // Connect to WebSocket for real-time updates
        await webSocketClient.connect();
        webSocketClient.subscribeToAdminDeposits();
        
        // Listen for new deposits
        const unsubscribe = webSocketClient.onAdminDeposit((data) => {
          const deposit = data.deposit;
          const newDeposit: Deposit = {
            id: deposit._id,
            _id: deposit._id,
            user: `${deposit.userId?.firstName || ''} ${deposit.userId?.lastName || ''}`.trim() || 'Unknown User',
            userEmail: deposit.userId?.email || '',
            amount: deposit.amount || 0,
            symbol: deposit.symbol,
            method: deposit.method || 'Unknown',
            status: deposit.status || 'pending',
            date: deposit.createdAt || new Date().toISOString(),
            createdAt: deposit.createdAt,
            userId: deposit.userId
          };

          setDeposits(prev => {
            // Check if deposit already exists
            const exists = prev.find(d => d._id === deposit._id);
            if (exists) {
              return prev.map(d => d._id === deposit._id ? newDeposit : d);
            }
            return [newDeposit, ...prev];
          });
          setTotalCount(prev => prev + 1);
        });

        // Fetch initial deposits
        const response = await adminDepositAPI.getDeposits(token, { 
          limit: 100,
          page: currentPage,
          status: statusFilter !== 'all' ? statusFilter : undefined
        });

        if (response.error) {
          console.error('Error fetching deposits:', response.error)
          toast({
            title: "Error",
            description: response.error || "Failed to fetch deposits",
            variant: "destructive"
          })
        } else if (response.deposits && Array.isArray(response.deposits)) {
          const formatted = response.deposits.map((d: any) => ({
            id: d._id || d.id,
            _id: d._id || d.id,
            user: `${d.userId?.firstName || ''} ${d.userId?.lastName || ''}`.trim() || 'Unknown User',
            userEmail: d.userId?.email || '',
            amount: d.amount || 0,
            symbol: d.symbol,
            method: d.method || 'Unknown',
            status: d.status || 'pending',
            date: d.createdAt || d.date || new Date().toISOString(),
            createdAt: d.createdAt,
            userId: d.userId
          }));
          setDeposits(formatted);
          setTotalCount(response.pagination?.total || formatted.length);
          console.log(`✅ Loaded ${formatted.length} deposits from database`)
        } else {
          console.warn('Unexpected response format:', response)
          setDeposits([])
          setTotalCount(0)
        }

        setIsLoading(false);
        
        return () => {
          unsubscribe();
        };
      } catch (error) {
        console.error('Error fetching deposits:', error);
        toast({
          title: "Error",
          description: "Failed to fetch deposits",
          variant: "destructive"
        });
        setIsLoading(false);
      }
    };

    fetchDeposits();
  }, [currentPage, statusFilter, toast]);

  useEffect(() => {
    let filtered = deposits;
    
    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(deposit =>
        deposit.user.toLowerCase().includes(searchTerm.toLowerCase()) ||
        deposit.userEmail.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    // Apply status filter
    if (statusFilter !== "all") {
      if (statusFilter === "approved") {
        filtered = filtered.filter(deposit => deposit.status === "approved" || deposit.status === "completed");
      } else if (statusFilter === "rejected") {
        filtered = filtered.filter(deposit => deposit.status === "rejected" || deposit.status === "failed");
      } else {
        filtered = filtered.filter(deposit => deposit.status === statusFilter);
      }
    }
    
    // Apply method filter
    if (methodFilter !== "all") {
      filtered = filtered.filter(deposit => deposit.method === methodFilter);
    }
    
    // Sort by date (recent first)
    filtered.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    
    // Pagination
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    setDisplayedDeposits(filtered.slice(startIndex, endIndex));
  }, [deposits, searchTerm, statusFilter, methodFilter, currentPage]);

  const loadMore = () => {
    setIsLoading(true);
    setTimeout(() => {
      setCurrentPage(prev => prev + 1);
      setIsLoading(false);
    }, 500);
  };

  const hasMoreData = displayedDeposits.length < deposits.length;

  const handleStatusChange = async (depositId: string, newStatus: "approved" | "rejected") => {
    // Find the deposit to get the correct _id
    const deposit = deposits.find(d => d.id === depositId || d._id === depositId);
    const actualDepositId = deposit?._id || deposit?.id || depositId;
    
    setProcessingIds(prev => [...prev, depositId]);
    
    try {
      const token = typeof window !== 'undefined' ? localStorage.getItem('adminToken') : null;
      if (!token) {
        toast({
          title: "Error",
          description: "Authentication required",
          variant: "destructive"
        });
        setProcessingIds(prev => prev.filter(id => id !== depositId));
        return;
      }

      if (newStatus === "approved") {
        await adminDepositAPI.approveDeposit(token, actualDepositId);
      } else {
        await adminDepositAPI.rejectDeposit(token, actualDepositId);
      }

      // Update local state - refresh from server to get latest data
      try {
        const updatedResponse = await adminDepositAPI.getDeposits(token, { 
          limit: 100,
          page: currentPage,
          status: statusFilter !== 'all' ? statusFilter : undefined
        });
        
        if (updatedResponse.deposits && Array.isArray(updatedResponse.deposits)) {
          const formatted = updatedResponse.deposits.map((d: any) => ({
            id: d._id || d.id,
            _id: d._id || d.id,
            user: `${d.userId?.firstName || ''} ${d.userId?.lastName || ''}`.trim() || 'Unknown User',
            userEmail: d.userId?.email || '',
            amount: d.amount || 0,
            symbol: d.symbol,
            method: d.method || 'Unknown',
            status: d.status || 'pending',
            date: d.createdAt || d.date || new Date().toISOString(),
            createdAt: d.createdAt,
            userId: d.userId
          }));
          setDeposits(formatted);
          setTotalCount(updatedResponse.pagination?.total || formatted.length);
        }
      } catch (refreshError) {
        console.error('Error refreshing deposits after update:', refreshError)
        // Fallback to local state update
        setDeposits(prev => prev.map(deposit => 
          deposit.id === depositId || deposit._id === depositId 
            ? { ...deposit, status: newStatus } 
            : deposit
        ));
      }

      toast({
        title: "Success",
        description: `Deposit ${newStatus} successfully`,
      });
    } catch (error: any) {
      console.error('Error updating deposit:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to update deposit",
        variant: "destructive"
      });
    } finally {
      setProcessingIds(prev => prev.filter(id => id !== depositId));
    }
  };

  const handleBulkAction = async (newStatus: "approved" | "rejected") => {
    setIsLoading(true);
    
    try {
      const token = typeof window !== 'undefined' ? localStorage.getItem('adminToken') : null;
      if (!token) {
        toast({
          title: "Error",
          description: "Authentication required",
          variant: "destructive"
        });
        setIsLoading(false);
        return;
      }

      const pendingDeposits = deposits.filter(d => d.status === "pending");
      
      // Process each pending deposit
      await Promise.all(
        pendingDeposits.map(deposit => {
          const depositId = deposit._id || deposit.id;
          return newStatus === "approved"
            ? adminDepositAPI.approveDeposit(token, depositId)
            : adminDepositAPI.rejectDeposit(token, depositId);
        })
      );

      // Refresh deposits from server to get latest data
      try {
        const updatedResponse = await adminDepositAPI.getDeposits(token, { 
          limit: 100,
          page: currentPage,
          status: statusFilter !== 'all' ? statusFilter : undefined
        });
        
        if (updatedResponse.deposits && Array.isArray(updatedResponse.deposits)) {
          const formatted = updatedResponse.deposits.map((d: any) => ({
            id: d._id || d.id,
            _id: d._id || d.id,
            user: `${d.userId?.firstName || ''} ${d.userId?.lastName || ''}`.trim() || 'Unknown User',
            userEmail: d.userId?.email || '',
            amount: d.amount || 0,
            symbol: d.symbol,
            method: d.method || 'Unknown',
            status: d.status || 'pending',
            date: d.createdAt || d.date || new Date().toISOString(),
            createdAt: d.createdAt,
            userId: d.userId
          }));
          setDeposits(formatted);
          setTotalCount(updatedResponse.pagination?.total || formatted.length);
        }
      } catch (refreshError) {
        console.error('Error refreshing deposits after bulk update:', refreshError)
        // Fallback to local state update
        setDeposits(prev => prev.map(deposit => 
          deposit.status === "pending" ? { ...deposit, status: newStatus } : deposit
        ));
      }

      toast({
        title: "Success",
        description: `${pendingDeposits.length} deposits ${newStatus} successfully`,
      });
    } catch (error: any) {
      console.error('Error processing bulk action:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to process bulk action",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "approved":
      case "completed":
        return "bg-green-500/10 text-green-500 border-green-500/30";
      case "pending":
        return "bg-yellow-500/10 text-yellow-500 border-yellow-500/30";
      case "rejected":
      case "failed":
        return "bg-red-500/10 text-red-500 border-red-500/30";
      default:
        return "bg-gray-500/10 text-gray-500 border-gray-500/30";
    }
  };

  const getMethodColor = (method: string) => {
    switch (method) {
      case "Bank Transfer":
        return "bg-blue-500/10 text-blue-500 border-blue-500/30";
      case "Credit Card":
        return "bg-purple-500/10 text-purple-500 border-purple-500/30";
      case "Crypto":
        return "bg-orange-500/10 text-orange-500 border-orange-500/30";
      case "PayPal":
        return "bg-emerald-500/10 text-emerald-500 border-emerald-500/30";
      default:
        return "bg-gray-500/10 text-gray-500 border-gray-500/30";
    }
  };

  const stats = {
    total: totalCount || deposits.length,
    completed: deposits.filter(d => d.status === "approved" || d.status === "completed").length,
    pending: deposits.filter(d => d.status === "pending").length,
    failed: deposits.filter(d => d.status === "rejected" || d.status === "failed").length,
    totalAmount: deposits.reduce((sum, d) => sum + d.amount, 0),
    pendingAmount: deposits.filter(d => d.status === "pending").reduce((sum, d) => sum + d.amount, 0)
  };

  // Handle scroll to highlighted item
  useEffect(() => {
    if (!searchParams) return;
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
          element.classList.add('ring-2', 'ring-blue-500', 'ring-opacity-50', 'bg-blue-500/10');
          setTimeout(() => {
            element.classList.remove('ring-2', 'ring-blue-500', 'ring-opacity-50', 'bg-blue-500/10');
          }, 3000);
        }
      }, 500);
    }
  }, [searchParams, displayedDeposits]);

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
            <h1 className="text-4xl font-bold text-white bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
              Deposits Management
            </h1>
            <p className="text-gray-400 mt-2">Manage and approve all deposit transactions</p>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" className="border-white/20 text-gray-300 hover:text-white bg-white/10 hover:bg-white/20">
              <Download className="w-4 h-4 mr-2" />
              Export Deposits
            </Button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card className="bg-gradient-to-br from-blue-500/10 to-cyan-500/10 border-blue-500/20 backdrop-blur-sm">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-3xl font-bold text-white">{stats.total}</div>
                  <p className="text-sm text-gray-300">Total Deposits</p>
                </div>
                <div className="w-16 h-16 bg-blue-500/20 rounded-full flex items-center justify-center">
                  <DollarSign className="w-8 h-8 text-blue-400" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-green-500/10 to-emerald-500/10 border-green-500/20 backdrop-blur-sm">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-3xl font-bold text-white">{stats.completed}</div>
                  <p className="text-sm text-gray-300">Approved</p>
                </div>
                <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center">
                  <CheckCircle className="w-8 h-8 text-green-400" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-yellow-500/10 to-orange-500/10 border-yellow-500/20 backdrop-blur-sm">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-3xl font-bold text-white">{stats.pending}</div>
                  <p className="text-sm text-gray-300">Pending</p>
                </div>
                <div className="w-16 h-16 bg-yellow-500/20 rounded-full flex items-center justify-center">
                  <Clock className="w-8 h-8 text-yellow-400" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-red-500/10 to-pink-500/10 border-red-500/20 backdrop-blur-sm">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-3xl font-bold text-white">{stats.failed}</div>
                  <p className="text-sm text-gray-300">Failed</p>
                </div>
                <div className="w-16 h-16 bg-red-500/20 rounded-full flex items-center justify-center">
                  <XCircle className="w-8 h-8 text-red-400" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Bulk Actions for Pending Deposits */}
        {stats.pending > 0 && (
          <Card className="bg-gradient-to-br from-green-500/10 to-emerald-500/10 border-green-500/20 backdrop-blur-sm mb-6">
            <CardContent className="p-6">
              <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                <div>
                  <h3 className="text-lg font-semibold text-white">Pending Deposits</h3>
                  <p className="text-sm text-gray-300">
                    {stats.pending} deposits worth ${stats.pendingAmount.toLocaleString(undefined, { maximumFractionDigits: 2 })} pending approval
                  </p>
                </div>
                <div className="flex gap-3">
                  <Button 
                    onClick={() => handleBulkAction("approved")}
                    disabled={isLoading}
                    className="bg-green-600 hover:bg-green-700 text-white"
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Processing...
                      </>
                    ) : (
                      <>
                        <CheckCircle className="w-4 h-4 mr-2" />
                        Approve All ({stats.pending})
                      </>
                    )}
                  </Button>
                  <Button 
                    onClick={() => handleBulkAction("rejected")}
                    disabled={isLoading}
                    variant="destructive"
                    className="text-white bg-red-600 hover:bg-red-700"
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Processing...
                      </>
                    ) : (
                      <>
                        <XCircle className="w-4 h-4 mr-2" />
                        Reject All ({stats.pending})
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Filters */}
        <Card className="bg-white/5 border-white/10 backdrop-blur-sm mb-6">
          <CardContent className="p-6">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <Input
                    placeholder="Search by user or email..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 bg-white/10 border-white/20 text-white placeholder-gray-400"
                  />
                </div>
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-40 bg-white/10 border-white/20 text-white">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                  <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="approved">Approved</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="rejected">Rejected</SelectItem>
                </SelectContent>
              </Select>
              <Select value={methodFilter} onValueChange={setMethodFilter}>
                <SelectTrigger className="w-40 bg-white/10 border-white/20 text-white">
                  <SelectValue placeholder="Method" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Methods</SelectItem>
                  <SelectItem value="Bank Transfer">Bank Transfer</SelectItem>
                  <SelectItem value="Credit Card">Credit Card</SelectItem>
                  <SelectItem value="Crypto">Crypto</SelectItem>
                  <SelectItem value="PayPal">PayPal</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Deposits Table */}
        <Card className="bg-white/5 border-white/10 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="text-white">Deposits ({displayedDeposits.length})</CardTitle>
            <CardDescription className="text-gray-300">
              {isLoading ? 'Loading...' : `Showing ${displayedDeposits.length} of ${totalCount || deposits.length} deposits`}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow className="border-white/10">
                  <TableHead className="text-white">User</TableHead>
                  <TableHead className="text-white">Amount</TableHead>
                  <TableHead className="text-white">Method</TableHead>
                  <TableHead className="text-white">Status</TableHead>
                  <TableHead className="text-white">Date</TableHead>
                  <TableHead className="text-white">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {displayedDeposits.map((deposit) => (
                  <TableRow key={deposit.id} className="border-white/10 hover:bg-white/5 transition-colors" ref={(el) => { itemRefs.current[deposit.id] = el; }}>
                    <TableCell>
                      <div>
                        <div className="font-medium text-white">{deposit.user}</div>
                        <div className="text-sm text-gray-400">{deposit.userEmail}</div>
                      </div>
                    </TableCell>
                    <TableCell className="text-white font-semibold">
                      {deposit.amount.toLocaleString(undefined, { maximumFractionDigits: 8 })} {deposit.symbol || 'USD'}
                    </TableCell>
                    <TableCell>
                      <Badge className={getMethodColor(deposit.method)}>
                        {deposit.method}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge className={getStatusColor(deposit.status)}>
                        {deposit.status === 'approved' ? 'Approved' : 
                         deposit.status === 'rejected' ? 'Rejected' : 
                         deposit.status.charAt(0).toUpperCase() + deposit.status.slice(1)}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-gray-300">
                      {new Date(deposit.date).toLocaleDateString('en-US', { 
                        year: 'numeric', 
                        month: 'short', 
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        {deposit.status === "pending" ? (
                          <>
                            <Button 
                              variant="ghost" 
                              size="sm" 
                              className="text-green-400 hover:text-green-300 hover:bg-green-500/10"
                              onClick={() => handleStatusChange(deposit.id, "approved")}
                              disabled={processingIds.includes(deposit.id) || processingIds.includes(deposit._id || '')}
                            >
                              {(processingIds.includes(deposit.id) || processingIds.includes(deposit._id || '')) ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                              ) : (
                                <CheckCircle className="w-4 h-4" />
                              )}
                            </Button>
                            <Button 
                              variant="ghost" 
                              size="sm" 
                              className="text-red-400 hover:text-red-300 hover:bg-red-500/10"
                              onClick={() => handleStatusChange(deposit.id, "rejected")}
                              disabled={processingIds.includes(deposit.id) || processingIds.includes(deposit._id || '')}
                            >
                              {(processingIds.includes(deposit.id) || processingIds.includes(deposit._id || '')) ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                              ) : (
                                <XCircle className="w-4 h-4" />
                              )}
                            </Button>
                          </>
                        ) : (
                          <Badge className={getStatusColor(deposit.status)}>
                            {deposit.status === 'approved' ? 'Approved' : 
                             deposit.status === 'rejected' ? 'Rejected' : 
                             deposit.status.charAt(0).toUpperCase() + deposit.status.slice(1)}
                          </Badge>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            
            {isLoading && deposits.length === 0 ? (
              <div className="flex justify-center items-center py-12">
                <Loader2 className="w-8 h-8 animate-spin text-purple-400" />
              </div>
            ) : deposits.length === 0 ? (
              <div className="text-center py-12 text-gray-400">
                <p>No deposits found</p>
              </div>
            ) : (
              <>
                {/* Load More Button */}
                {hasMoreData && (
                  <div className="flex justify-center mt-6">
                    <Button 
                      onClick={loadMore} 
                      disabled={isLoading}
                      className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white"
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
              </>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}

export default function DepositsPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <DepositsContent />
    </Suspense>
  );
} 