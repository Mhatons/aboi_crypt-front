"use client";

import { useState, useEffect } from "react";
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
  AlertCircle,
  Loader2,
  Clock,
  User,
  DollarSign,
  Shield,
  MessageSquare
} from "lucide-react";
import { AdminHeader } from "@/components/admin-header";
import Link from "next/link";

interface PendingAction {
  id: string;
  type: "deposit" | "withdrawal" | "verification" | "support";
  user: string;
  amount?: number;
  description: string;
  status: "pending" | "approved" | "rejected";
  date: string;
  priority: "low" | "medium" | "high";
  userEmail: string;
  method?: string;
}

export default function PendingActionsPage() {
  const [actions, setActions] = useState<PendingAction[]>([]);
  const [displayedActions, setDisplayedActions] = useState<PendingAction[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(20);
  const [searchTerm, setSearchTerm] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [isLoading, setIsLoading] = useState(false);
  const [processingApproveIds, setProcessingApproveIds] = useState<string[]>([]);
  const [processingDeclineIds, setProcessingDeclineIds] = useState<string[]>([]);

  useEffect(() => {
    const mockActions: PendingAction[] = Array.from({ length: 100 }, (_, i) => ({
      id: `action-${i + 1}`,
      type: ["deposit", "withdrawal", "verification", "support"][Math.floor(Math.random() * 4)] as any,
      user: `User ${Math.floor(Math.random() * 100) + 1}`,
      userEmail: `user${Math.floor(Math.random() * 100) + 1}@example.com`,
      amount: Math.random() > 0.3 ? Math.random() * 5000 : undefined,
      description: `Action description ${i + 1}`,
      status: "pending", // Only pending status
      date: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000).toISOString(),
      priority: ["low", "medium", "high"][Math.floor(Math.random() * 3)] as any,
      method: ["Bank Transfer", "Credit Card", "Crypto", "PayPal"][Math.floor(Math.random() * 4)]
    }));
    setActions(mockActions);
  }, []);

  useEffect(() => {
    let filtered = actions.filter(action => action.status === "pending");
    
    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(action =>
        action.user.toLowerCase().includes(searchTerm.toLowerCase()) ||
        action.userEmail.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (action.description && action.description.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }
    
    // Apply priority filter
    if (priorityFilter !== "all") {
      filtered = filtered.filter(action => action.priority === priorityFilter);
    }
    
    // Apply type filter
    if (typeFilter !== "all") {
      filtered = filtered.filter(action => action.type === typeFilter);
    }
    
    // Sort by priority (high first) then by date (recent first)
    filtered.sort((a, b) => {
      const priorityOrder = { high: 3, medium: 2, low: 1 };
      const priorityDiff = priorityOrder[b.priority] - priorityOrder[a.priority];
      if (priorityDiff !== 0) return priorityDiff;
      return new Date(b.date).getTime() - new Date(a.date).getTime();
    });
    
    // Pagination
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    setDisplayedActions(filtered.slice(startIndex, endIndex));
  }, [actions, searchTerm, priorityFilter, typeFilter, currentPage]);

  const loadMore = () => {
    setIsLoading(true);
    setTimeout(() => {
      setCurrentPage(prev => prev + 1);
      setIsLoading(false);
    }, 500);
  };

  const hasMoreData = displayedActions.length < actions.filter(a => a.status === "pending").length;

  const handleAction = async (actionId: string, newStatus: "approved" | "rejected") => {
    if (newStatus === "approved") {
      setProcessingApproveIds(prev => [...prev, actionId]);
    } else {
      setProcessingDeclineIds(prev => [...prev, actionId]);
    }
    await new Promise(resolve => setTimeout(resolve, 1000));
    setActions(prev => prev.map(action => 
      action.id === actionId ? { ...action, status: newStatus } : action
    ));
    if (newStatus === "approved") {
      setProcessingApproveIds(prev => prev.filter(id => id !== actionId));
    } else {
      setProcessingDeclineIds(prev => prev.filter(id => id !== actionId));
    }
  };

  const handleBulkAction = async (newStatus: "approved" | "rejected") => {
    setIsLoading(true);
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    setActions(prev => prev.map(action => 
      action.status === "pending" ? { ...action, status: newStatus } : action
    ));
    
    setIsLoading(false);
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high":
        return "bg-red-500/10 text-red-500 border-red-500/30";
      case "medium":
        return "bg-yellow-500/10 text-yellow-500 border-yellow-500/30";
      case "low":
        return "bg-green-500/10 text-green-500 border-green-500/30";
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
      case "verification":
        return "bg-orange-500/10 text-orange-500 border-orange-500/30";
      case "support":
        return "bg-emerald-500/10 text-emerald-500 border-emerald-500/30";
      default:
        return "bg-gray-500/10 text-gray-500 border-gray-500/30";
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "deposit":
        return <DollarSign className="w-4 h-4" />;
      case "withdrawal":
        return <DollarSign className="w-4 h-4" />;
      case "verification":
        return <Shield className="w-4 h-4" />;
      case "support":
        return <MessageSquare className="w-4 h-4" />;
      default:
        return <AlertCircle className="w-4 h-4" />;
    }
  };

  const pendingCount = actions.filter(a => a.status === "pending").length;
  const highPriorityCount = actions.filter(a => a.status === "pending" && a.priority === "high").length;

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
            <h1 className="text-4xl font-bold text-white bg-gradient-to-r from-yellow-400 to-orange-400 bg-clip-text text-transparent">
              Pending Actions
            </h1>
            <p className="text-gray-400 mt-2">Review and manage all pending platform actions</p>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" className="border-white/20 text-gray-300 hover:text-white bg-white/10 hover:bg-white/20">
              <Download className="w-4 h-4 mr-2" />
              Export Actions
            </Button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="bg-gradient-to-br from-yellow-500/10 to-orange-500/10 border-yellow-500/20 backdrop-blur-sm">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-3xl font-bold text-white">{pendingCount}</div>
                  <p className="text-sm text-gray-300">Total Pending</p>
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
                  <div className="text-3xl font-bold text-white">{highPriorityCount}</div>
                  <p className="text-sm text-gray-300">High Priority</p>
                </div>
                <div className="w-16 h-16 bg-red-500/20 rounded-full flex items-center justify-center">
                  <AlertCircle className="w-8 h-8 text-red-400" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-blue-500/10 to-cyan-500/10 border-blue-500/20 backdrop-blur-sm">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-3xl font-bold text-white">
                    {Math.round((pendingCount / Math.max(actions.length, 1)) * 100)}%
                  </div>
                  <p className="text-sm text-gray-300">Pending Rate</p>
                </div>
                <div className="w-16 h-16 bg-blue-500/20 rounded-full flex items-center justify-center">
                  <User className="w-8 h-8 text-blue-400" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Bulk Actions */}
        {pendingCount > 0 && (
          <Card className="bg-gradient-to-br from-green-500/10 to-emerald-500/10 border-green-500/20 backdrop-blur-sm mb-6">
            <CardContent className="p-6">
              <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                <div>
                  <h3 className="text-lg font-semibold text-white">Bulk Actions</h3>
                  <p className="text-sm text-gray-300">Process multiple pending actions at once</p>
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
                        Approve All ({pendingCount})
                      </>
                    )}
                  </Button>
                  <Button 
                    onClick={() => handleBulkAction("rejected")}
                    disabled={isLoading}
                    variant="destructive"
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Processing...
                      </>
                    ) : (
                      <>
                        <XCircle className="w-4 h-4 mr-2" />
                        Decline All ({pendingCount})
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
                    placeholder="Search by user, email, or description..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 bg-white/10 border-white/20 text-white placeholder-gray-400"
                  />
                </div>
              </div>
              <Select value={priorityFilter} onValueChange={setPriorityFilter}>
                <SelectTrigger className="w-40 bg-white/10 border-white/20 text-white">
                  <SelectValue placeholder="Priority" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Priority</SelectItem>
                  <SelectItem value="high">High Priority</SelectItem>
                  <SelectItem value="medium">Medium Priority</SelectItem>
                  <SelectItem value="low">Low Priority</SelectItem>
                </SelectContent>
              </Select>
              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger className="w-40 bg-white/10 border-white/20 text-white">
                  <SelectValue placeholder="Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="deposit">Deposits</SelectItem>
                  <SelectItem value="withdrawal">Withdrawals</SelectItem>
                  <SelectItem value="verification">Verifications</SelectItem>
                  <SelectItem value="support">Support</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Actions Table */}
        <Card className="bg-white/5 border-white/10 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="text-white">Pending Actions ({displayedActions.length})</CardTitle>
            <CardDescription className="text-gray-300">
              Showing {displayedActions.length} of {pendingCount} pending actions
            </CardDescription>
          </CardHeader>
          <CardContent>
            {displayedActions.length === 0 ? (
              <div className="text-center py-12">
                <Clock className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-white mb-2">No Pending Actions</h3>
                <p className="text-gray-400">All actions have been processed or there are no pending items.</p>
              </div>
            ) : (
              <>
                <Table>
                  <TableHeader>
                    <TableRow className="border-white/10">
                      <TableHead className="text-white">Type</TableHead>
                      <TableHead className="text-white">User</TableHead>
                      <TableHead className="text-white">Amount</TableHead>
                      <TableHead className="text-white">Priority</TableHead>
                      <TableHead className="text-white">Date</TableHead>
                      <TableHead className="text-white">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {displayedActions.map((action) => (
                      <TableRow key={action.id} className="border-white/10 hover:bg-white/5 transition-colors">
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <div className={`p-2 rounded-full ${getTypeColor(action.type)}`}>
                              {getTypeIcon(action.type)}
                            </div>
                            <Badge className={getTypeColor(action.type)}>
                              {action.type}
                            </Badge>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div>
                            <div className="font-medium text-white">{action.user}</div>
                            <div className="text-sm text-gray-400">{action.userEmail}</div>
                          </div>
                        </TableCell>
                        <TableCell className="text-gray-300">
                          {action.amount ? `$${action.amount.toFixed(2)}` : "N/A"}
                        </TableCell>
                        <TableCell>
                          <Badge className={getPriorityColor(action.priority)}>
                            {action.priority}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-gray-300">
                          {new Date(action.date).toLocaleDateString('en-US', { 
                            year: 'numeric', 
                            month: 'short', 
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            <Button 
                              variant="ghost" 
                              size="sm" 
                              className="text-green-400 hover:text-green-300 hover:bg-green-500/10"
                              onClick={() => handleAction(action.id, "approved")}
                              disabled={processingApproveIds.includes(action.id)}
                            >
                              {processingApproveIds.includes(action.id) ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                              ) : (
                                <CheckCircle className="w-4 h-4" />
                              )}
                            </Button>
                            <Button 
                              variant="ghost" 
                              size="sm" 
                              className="text-red-400 hover:text-red-300 hover:bg-red-500/10"
                              onClick={() => handleAction(action.id, "rejected")}
                              disabled={processingDeclineIds.includes(action.id)}
                            >
                              {processingDeclineIds.includes(action.id) ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                              ) : (
                                <XCircle className="w-4 h-4" />
                              )}
                            </Button>
                          </div>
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
              </>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
} 