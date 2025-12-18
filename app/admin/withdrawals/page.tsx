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
import { adminWithdrawalAPI } from "@/lib/api";
import { webSocketClient } from "@/lib/websocket-client";
import { useToast } from "@/hooks/use-toast";

interface Withdrawal {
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

function WithdrawalsContent() {
  const [withdrawals, setWithdrawals] = useState<Withdrawal[]>([]);
  const [displayedWithdrawals, setDisplayedWithdrawals] = useState<Withdrawal[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(20);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [methodFilter, setMethodFilter] = useState("all");
  const [isLoading, setIsLoading] = useState(true);
  const [processingApproveIds, setProcessingApproveIds] = useState<string[]>([]);
  const [processingDeclineIds, setProcessingDeclineIds] = useState<string[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const scrollRef = useRef<HTMLDivElement>(null);
  const searchParams = useSearchParams();
  const itemRefs = useRef<{ [key: string]: HTMLTableRowElement | null }>({});
  const { toast } = useToast();

  // Fetch withdrawals from API
  useEffect(() => {
    const fetchWithdrawals = async () => {
      try {
        const token = typeof window !== 'undefined' ? localStorage.getItem('adminToken') : null;
        if (!token) {
          setIsLoading(false);
          return;
        }

        // Connect to WebSocket for real-time updates
        await webSocketClient.connect();
        webSocketClient.subscribeToAdminWithdrawals();
        
        // Listen for new withdrawals
        const unsubscribe = webSocketClient.onAdminWithdrawal((data) => {
          const withdrawal = data.withdrawal;
          const newWithdrawal: Withdrawal = {
            id: withdrawal._id,
            _id: withdrawal._id,
            user: `${withdrawal.userId?.firstName || ''} ${withdrawal.userId?.lastName || ''}`.trim() || 'Unknown User',
            userEmail: withdrawal.userId?.email || '',
            amount: withdrawal.amount || 0,
            symbol: withdrawal.symbol,
            method: withdrawal.method || 'Unknown',
            status: withdrawal.status || 'pending',
            date: withdrawal.createdAt || new Date().toISOString(),
            createdAt: withdrawal.createdAt,
            userId: withdrawal.userId
          };

          setWithdrawals(prev => {
            // Check if withdrawal already exists
            const exists = prev.find(w => w._id === withdrawal._id);
            if (exists) {
              return prev.map(w => w._id === withdrawal._id ? newWithdrawal : w);
            }
            return [newWithdrawal, ...prev];
          });
          setTotalCount(prev => prev + 1);
        });

        // Fetch initial withdrawals
        const response = await adminWithdrawalAPI.getWithdrawals(token, { 
          limit: 100,
          page: currentPage,
          status: statusFilter !== 'all' ? statusFilter : undefined
        });

        if (response.withdrawals) {
          const formatted = response.withdrawals.map((w: any) => ({
            id: w._id || w.id,
            _id: w._id || w.id,
            user: `${w.userId?.firstName || ''} ${w.userId?.lastName || ''}`.trim() || 'Unknown User',
            userEmail: w.userId?.email || '',
            amount: w.amount || 0,
            symbol: w.symbol,
            method: w.method || 'Unknown',
            status: w.status || 'pending',
            date: w.createdAt || w.date,
            createdAt: w.createdAt,
            userId: w.userId
          }));
          setWithdrawals(formatted);
          setTotalCount(response.pagination?.total || formatted.length);
        }

        setIsLoading(false);
        
        return () => {
          unsubscribe();
        };
      } catch (error) {
        console.error('Error fetching withdrawals:', error);
        toast({
          title: "Error",
          description: "Failed to fetch withdrawals",
          variant: "destructive"
        });
        setIsLoading(false);
      }
    };

    fetchWithdrawals();
  }, [currentPage, statusFilter, toast]);

  useEffect(() => {
    let filtered = withdrawals;
    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(withdrawal =>
        withdrawal.user.toLowerCase().includes(searchTerm.toLowerCase()) ||
        withdrawal.userEmail.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    // Apply status filter
    if (statusFilter !== "all") {
      if (statusFilter === "approved") {
        filtered = filtered.filter(withdrawal => withdrawal.status === "approved" || withdrawal.status === "completed");
      } else if (statusFilter === "rejected") {
        filtered = filtered.filter(withdrawal => withdrawal.status === "rejected" || withdrawal.status === "failed");
      } else {
        filtered = filtered.filter(withdrawal => withdrawal.status === statusFilter);
      }
    }
    // Apply method filter
    if (methodFilter !== "all") {
      filtered = filtered.filter(withdrawal => withdrawal.method === methodFilter);
    }
    // Sort by date (recent first)
    filtered.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    // Pagination
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    setDisplayedWithdrawals(filtered.slice(startIndex, endIndex));
  }, [withdrawals, searchTerm, statusFilter, methodFilter, currentPage]);

  const loadMore = () => {
    setIsLoading(true);
    setTimeout(() => {
      setCurrentPage(prev => prev + 1);
      setIsLoading(false);
    }, 500);
  };

  const hasMoreData = displayedWithdrawals.length < withdrawals.length;

  const handleStatusChange = async (withdrawalId: string, newStatus: "approved" | "rejected") => {
    if (newStatus === "approved") {
      setProcessingApproveIds(prev => [...prev, withdrawalId]);
    } else {
      setProcessingDeclineIds(prev => [...prev, withdrawalId]);
    }
    
    try {
      const token = typeof window !== 'undefined' ? localStorage.getItem('adminToken') : null;
      if (!token) {
        toast({
          title: "Error",
          description: "Authentication required",
          variant: "destructive"
        });
        if (newStatus === "approved") {
          setProcessingApproveIds(prev => prev.filter(id => id !== withdrawalId));
        } else {
          setProcessingDeclineIds(prev => prev.filter(id => id !== withdrawalId));
        }
        return;
      }

      if (newStatus === "approved") {
        await adminWithdrawalAPI.approveWithdrawal(token, withdrawalId);
      } else {
        await adminWithdrawalAPI.rejectWithdrawal(token, withdrawalId);
      }

      // Update local state
      setWithdrawals(prev => prev.map(withdrawal => 
        withdrawal.id === withdrawalId || withdrawal._id === withdrawalId 
          ? { ...withdrawal, status: newStatus } 
          : withdrawal
      ));

      toast({
        title: "Success",
        description: `Withdrawal ${newStatus} successfully`,
      });
    } catch (error: any) {
      console.error('Error updating withdrawal:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to update withdrawal",
        variant: "destructive"
      });
    } finally {
      if (newStatus === "approved") {
        setProcessingApproveIds(prev => prev.filter(id => id !== withdrawalId));
      } else {
        setProcessingDeclineIds(prev => prev.filter(id => id !== withdrawalId));
      }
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

      const pendingWithdrawals = withdrawals.filter(w => w.status === "pending");
      
      // Process each pending withdrawal
      await Promise.all(
        pendingWithdrawals.map(withdrawal => {
          const withdrawalId = withdrawal._id || withdrawal.id;
          return newStatus === "approved"
            ? adminWithdrawalAPI.approveWithdrawal(token, withdrawalId)
            : adminWithdrawalAPI.rejectWithdrawal(token, withdrawalId);
        })
      );

      // Update local state
      setWithdrawals(prev => prev.map(withdrawal => 
        withdrawal.status === "pending" ? { ...withdrawal, status: newStatus } : withdrawal
      ));

      toast({
        title: "Success",
        description: `${pendingWithdrawals.length} withdrawals ${newStatus} successfully`,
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
      case "Crypto":
        return "bg-orange-500/10 text-orange-500 border-orange-500/30";
      case "PayPal":
        return "bg-emerald-500/10 text-emerald-500 border-emerald-500/30";
      default:
        return "bg-gray-500/10 text-gray-500 border-gray-500/30";
    }
  };

  const stats = {
    total: totalCount || withdrawals.length,
    completed: withdrawals.filter(w => w.status === "approved" || w.status === "completed").length,
    pending: withdrawals.filter(w => w.status === "pending").length,
    failed: withdrawals.filter(w => w.status === "rejected" || w.status === "failed").length,
    totalAmount: withdrawals.reduce((sum, w) => sum + w.amount, 0),
    pendingAmount: withdrawals.filter(w => w.status === "pending").reduce((sum, w) => sum + w.amount, 0)
  };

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
          element.classList.add('ring-2', 'ring-purple-500', 'ring-opacity-50', 'bg-purple-500/10');
          setTimeout(() => {
            element.classList.remove('ring-2', 'ring-purple-500', 'ring-opacity-50', 'bg-purple-500/10');
          }, 3000);
        }
      }, 500);
    }
  }, [searchParams, displayedWithdrawals]);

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
            <h1 className="text-4xl font-bold text-white bg-gradient-to-r from-pink-400 to-purple-400 bg-clip-text text-transparent">
              Withdrawals Management
            </h1>
            <p className="text-gray-400 mt-2">Manage and approve all withdrawal transactions</p>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" className="border-white/20 text-gray-300 hover:text-white bg-white/10 hover:bg-white/20">
              <Download className="w-4 h-4 mr-2" />
              Export Withdrawals
            </Button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card className="bg-gradient-to-br from-purple-500/10 to-pink-500/10 border-purple-500/20 backdrop-blur-sm">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-3xl font-bold text-white">{stats.total}</div>
                  <p className="text-sm text-gray-300">Total Withdrawals</p>
                </div>
                <div className="w-16 h-16 bg-purple-500/20 rounded-full flex items-center justify-center">
                  <DollarSign className="w-8 h-8 text-purple-400" />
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

        {/* Bulk Actions for Pending Withdrawals */}
        {stats.pending > 0 && (
          <Card className="bg-gradient-to-br from-green-500/10 to-emerald-500/10 border-green-500/20 backdrop-blur-sm mb-6">
            <CardContent className="p-6">
              <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                <div>
                  <h3 className="text-lg font-semibold text-white">Pending Withdrawals</h3>
                  <p className="text-sm text-gray-300">
                    {stats.pending} withdrawals worth ${stats.pendingAmount.toLocaleString(undefined, { maximumFractionDigits: 2 })} pending approval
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
                  <SelectItem value="Crypto">Crypto</SelectItem>
                  <SelectItem value="PayPal">PayPal</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Withdrawals Table */}
        <Card className="bg-white/5 border-white/10 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="text-white">Withdrawals ({displayedWithdrawals.length})</CardTitle>
            <CardDescription className="text-gray-300">
              {isLoading ? 'Loading...' : `Showing ${displayedWithdrawals.length} of ${totalCount || withdrawals.length} withdrawals`}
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
                {displayedWithdrawals.map((withdrawal) => (
                  <TableRow key={withdrawal.id} className="border-white/10 hover:bg-white/5 transition-colors" ref={(el) => { itemRefs.current[withdrawal.id] = el; }}>
                    <TableCell>
                      <div>
                        <div className="font-medium text-white">{withdrawal.user}</div>
                        <div className="text-sm text-gray-400">{withdrawal.userEmail}</div>
                      </div>
                    </TableCell>
                    <TableCell className="text-white font-semibold">
                      {withdrawal.amount.toLocaleString(undefined, { maximumFractionDigits: 8 })} {withdrawal.symbol || 'USD'}
                    </TableCell>
                    <TableCell>
                      <Badge className={getMethodColor(withdrawal.method)}>
                        {withdrawal.method}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge className={getStatusColor(withdrawal.status)}>
                        {withdrawal.status === 'approved' ? 'Approved' : 
                         withdrawal.status === 'rejected' ? 'Rejected' : 
                         withdrawal.status.charAt(0).toUpperCase() + withdrawal.status.slice(1)}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-gray-300">
                      {new Date(withdrawal.date).toLocaleDateString('en-US', { 
                        year: 'numeric', 
                        month: 'short', 
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        {withdrawal.status === "pending" ? (
                          <>
                            <Button 
                              variant="ghost" 
                              size="sm" 
                              className="text-green-400 hover:text-green-300 hover:bg-green-500/10"
                              onClick={() => handleStatusChange(withdrawal.id, "approved")}
                              disabled={processingApproveIds.includes(withdrawal.id) || processingApproveIds.includes(withdrawal._id || '')}
                            >
                              {(processingApproveIds.includes(withdrawal.id) || processingApproveIds.includes(withdrawal._id || '')) ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                              ) : (
                                <CheckCircle className="w-4 h-4" />
                              )}
                            </Button>
                            <Button 
                              variant="ghost" 
                              size="sm" 
                              className="text-red-400 hover:text-red-300 hover:bg-red-500/10"
                              onClick={() => handleStatusChange(withdrawal.id, "rejected")}
                              disabled={processingDeclineIds.includes(withdrawal.id) || processingDeclineIds.includes(withdrawal._id || '')}
                            >
                              {(processingDeclineIds.includes(withdrawal.id) || processingDeclineIds.includes(withdrawal._id || '')) ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                              ) : (
                                <XCircle className="w-4 h-4" />
                              )}
                            </Button>
                          </>
                        ) : (
                          <Badge className={getStatusColor(withdrawal.status)}>
                            {withdrawal.status === 'approved' ? 'Approved' : 
                             withdrawal.status === 'rejected' ? 'Rejected' : 
                             withdrawal.status.charAt(0).toUpperCase() + withdrawal.status.slice(1)}
                          </Badge>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            {isLoading && withdrawals.length === 0 ? (
              <div className="flex justify-center items-center py-12">
                <Loader2 className="w-8 h-8 animate-spin text-purple-400" />
              </div>
            ) : withdrawals.length === 0 ? (
              <div className="text-center py-12 text-gray-400">
                <p>No withdrawals found</p>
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

export default function WithdrawalsPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <WithdrawalsContent />
    </Suspense>
  );
} 