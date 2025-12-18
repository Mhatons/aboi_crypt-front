"use client";

import { useState, useEffect, useRef, Suspense } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  Users, 
  Search, 
  Download, 
  Eye, 
  Edit, 
  Trash2,
  ArrowLeft,
  Loader2,
  User,
  Shield,
  Clock,
  TrendingUp
} from "lucide-react";
import { AdminHeader } from "@/components/admin-header";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { getAllUsersAdmin } from "@/lib/api";

interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  avatar: string;
  status: "active" | "suspended" | "pending" | "verified";
  joinDate: string;
  lastLogin: string;
  totalTrades: number;
  balance: number;
  kycStatus: "verified" | "pending" | "rejected";
  country: string;
}

function UsersContent() {
  const [users, setUsers] = useState<User[]>([]);
  const [displayedUsers, setDisplayedUsers] = useState<User[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(20);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [kycFilter, setKycFilter] = useState("all");
  const [sortBy, setSortBy] = useState("name");
  const [isLoading, setIsLoading] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const searchParams = useSearchParams();
  const itemRefs = useRef<{ [key: string]: HTMLTableRowElement | null }>({});

  // Fetch backend users (replace mock)
  useEffect(() => {
    async function fetchUsers() {
      setIsLoading(true);
      setApiError(null);
      try {
        const token = typeof window !== 'undefined' ? localStorage.getItem("adminToken") : null;
        if (!token) {
          setApiError("Not authenticated as admin");
          setIsLoading(false);
          return;
        }
        const data = await getAllUsersAdmin(token);
        if (data && Array.isArray(data.users)) {
          setUsers(
            data.users.map((u: any) => ({
              id: u.id,
              name: u.name || `${u.firstName || ''} ${u.lastName || ''}`.trim(),
              email: u.email,
              phone: u.phone || "",
              avatar: u.profilePicture || "/placeholder-user.jpg",
              status: u.status || "active",
              joinDate: u.joinDate || u.createdAt,
              lastLogin: u.lastLogin || "",
              totalTrades: u.trades ?? 0,
              balance: u.balance ?? 0,
              kycStatus: u.kycStatus || "pending",
              country: u.country || "",
            }))
          );
        } else {
          setApiError("No user data found.");
        }
      } catch (e: any) {
        setApiError("Failed to load users from server");
      }
      setIsLoading(false);
    }
    fetchUsers();
  }, []);

  useEffect(() => {
    let filtered = users;
    
    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(user => 
        user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.phone.includes(searchTerm)
      );
    }
    
    // Apply status filter
    if (statusFilter !== "all") {
      filtered = filtered.filter(user => user.status === statusFilter);
    }
    
    // Apply KYC filter
    if (kycFilter !== "all") {
      filtered = filtered.filter(user => user.kycStatus === kycFilter);
    }
    
    // Sort users
    filtered.sort((a, b) => {
      switch (sortBy) {
        case "name":
          return a.name.localeCompare(b.name);
        case "joinDate":
          return new Date(b.joinDate).getTime() - new Date(a.joinDate).getTime();
        case "balance":
          return b.balance - a.balance;
        case "trades":
          return b.totalTrades - a.totalTrades;
        default:
          return 0;
      }
    });
    
    // Pagination
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    setDisplayedUsers(filtered.slice(startIndex, endIndex));
  }, [users, searchTerm, statusFilter, kycFilter, sortBy, currentPage]);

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
          element.classList.add('ring-2', 'ring-blue-500', 'ring-opacity-50', 'bg-blue-500/10');
          setTimeout(() => {
            element.classList.remove('ring-2', 'ring-blue-500', 'ring-opacity-50', 'bg-blue-500/10');
          }, 3000);
        }
      }, 500);
    }
  }, [searchParams, displayedUsers]);

  const loadMore = () => {
    setIsLoading(true);
    setTimeout(() => {
      setCurrentPage(prev => prev + 1);
      setIsLoading(false);
    }, 500);
  };

  const hasMoreData = displayedUsers.length < users.length;

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
      case "verified":
        return "bg-green-500/10 text-green-500 border-green-500/30";
      case "pending":
        return "bg-yellow-500/10 text-yellow-500 border-yellow-500/30";
      case "suspended":
      case "rejected":
        return "bg-red-500/10 text-red-500 border-red-500/30";
      default:
        return "bg-gray-500/10 text-gray-500 border-gray-500/30";
    }
  };

  const stats = {
    total: users.length,
    active: users.filter(u => u.status === "active").length,
    pending: users.filter(u => u.status === "pending").length,
    suspended: users.filter(u => u.status === "suspended").length,
    verified: users.filter(u => u.kycStatus === "verified").length,
    totalBalance: users.reduce((sum, u) => sum + u.balance, 0),
    totalTrades: users.reduce((sum, u) => sum + u.totalTrades, 0)
  };

  if (isLoading) return <div className="px-6 py-12 text-center text-white">Loading users...</div>;
  if (apiError) return <div className="px-6 py-12 text-center text-red-500">{apiError}</div>;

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
              Users Management
            </h1>
            <p className="text-gray-400 mt-2">Manage and view all platform users</p>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" className="border-white/20 text-gray-300 hover:text-white bg-white/10 hover:bg-white/20">
              <Download className="w-4 h-4 mr-2" />
              Export Users
            </Button>
            <Button className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600">
              <Users className="w-4 h-4 mr-2" />
              Add User
            </Button>
          </div>
        </div>

        {/* Enhanced Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card className="bg-gradient-to-br from-blue-500/10 to-cyan-500/10 border-blue-500/20 backdrop-blur-sm hover:scale-105 transition-transform">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-3xl font-bold text-white">{stats.total}</div>
                  <p className="text-sm text-gray-300">Total Users</p>
                  <div className="flex items-center mt-2">
                    <TrendingUp className="w-4 h-4 text-green-400 mr-1" />
                    <span className="text-xs text-green-400">+12% this month</span>
                  </div>
                </div>
                <div className="w-16 h-16 bg-blue-500/20 rounded-full flex items-center justify-center">
                  <Users className="w-8 h-8 text-blue-400" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-green-500/10 to-emerald-500/10 border-green-500/20 backdrop-blur-sm hover:scale-105 transition-transform">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-3xl font-bold text-white">{stats.active}</div>
                  <p className="text-sm text-gray-300">Active Users</p>
                  <div className="text-xs text-green-400 mt-2">
                    {Math.round((stats.active / stats.total) * 100)}% of total
                  </div>
                </div>
                <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center">
                  <User className="w-8 h-8 text-green-400" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-yellow-500/10 to-orange-500/10 border-yellow-500/20 backdrop-blur-sm hover:scale-105 transition-transform">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-3xl font-bold text-white">{stats.pending}</div>
                  <p className="text-sm text-gray-300">Pending Users</p>
                  <div className="text-xs text-yellow-400 mt-2">
                    {Math.round((stats.pending / stats.total) * 100)}% of total
                  </div>
                </div>
                <div className="w-16 h-16 bg-yellow-500/20 rounded-full flex items-center justify-center">
                  <Clock className="w-8 h-8 text-yellow-400" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-purple-500/10 to-pink-500/10 border-purple-500/20 backdrop-blur-sm hover:scale-105 transition-transform">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-3xl font-bold text-white">{stats.verified}</div>
                  <p className="text-sm text-gray-300">KYC Verified</p>
                  <div className="text-xs text-purple-400 mt-2">
                    {Math.round((stats.verified / stats.total) * 100)}% of total
                  </div>
                </div>
                <div className="w-16 h-16 bg-purple-500/20 rounded-full flex items-center justify-center">
                  <Shield className="w-8 h-8 text-purple-400" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Additional Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <Card className="bg-white/5 border-white/10 backdrop-blur-sm">
            <CardContent className="p-6">
              <div className="text-center">
                <div className="text-2xl font-bold text-white">${stats.totalBalance.toLocaleString(undefined, { maximumFractionDigits: 0 })}</div>
                <p className="text-sm text-gray-400">Total User Balance</p>
                <div className="mt-2 text-xs text-blue-400">Across all users</div>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-white/5 border-white/10 backdrop-blur-sm">
            <CardContent className="p-6">
              <div className="text-center">
                <div className="text-2xl font-bold text-white">{stats.totalTrades.toLocaleString()}</div>
                <p className="text-sm text-gray-400">Total Trades</p>
                <div className="mt-2 text-xs text-green-400">All user transactions</div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Enhanced Filters and Search */}
        <Card className="bg-white/5 border-white/10 backdrop-blur-sm mb-6">
          <CardContent className="p-6">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <Input
                    placeholder="Search users by name, email, or phone..."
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
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="suspended">Suspended</SelectItem>
                  <SelectItem value="verified">Verified</SelectItem>
                </SelectContent>
              </Select>
              <Select value={kycFilter} onValueChange={setKycFilter}>
                <SelectTrigger className="w-40 bg-white/10 border-white/20 text-white">
                  <SelectValue placeholder="KYC Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All KYC</SelectItem>
                  <SelectItem value="verified">Verified</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="rejected">Rejected</SelectItem>
                </SelectContent>
              </Select>
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-40 bg-white/10 border-white/20 text-white">
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="name">Name</SelectItem>
                  <SelectItem value="joinDate">Join Date</SelectItem>
                  <SelectItem value="balance">Balance</SelectItem>
                  <SelectItem value="trades">Total Trades</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Enhanced Users Table */}
        <Card className="bg-white/5 border-white/10 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="text-white">Users ({displayedUsers.length})</CardTitle>
            <CardDescription className="text-gray-300">
              Showing {displayedUsers.length} of {users.length} users
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow className="border-white/10">
                  <TableHead className="text-white">User</TableHead>
                  <TableHead className="text-white">Status</TableHead>
                  <TableHead className="text-white">KYC</TableHead>
                  <TableHead className="text-white">Join Date</TableHead>
                  <TableHead className="text-white">Last Login</TableHead>
                  <TableHead className="text-white">Total Trades</TableHead>
                  <TableHead className="text-white">Balance</TableHead>
                  <TableHead className="text-white">Country</TableHead>
                  <TableHead className="text-white">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {displayedUsers.map((user) => (
                  <TableRow key={user.id} className="border-white/10 hover:bg-white/5 transition-colors" ref={(el) => { itemRefs.current[user.id] = el; }}>
                    <TableCell>
                      <div className="flex items-center space-x-3">
                        <Avatar className="w-10 h-10">
                          <AvatarImage src={user.avatar} />
                          <AvatarFallback className="bg-purple-500 text-white">
                            {user.name[0]}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <div className="font-medium text-white">{user.name}</div>
                          <div className="text-sm text-gray-400">{user.email}</div>
                          <div className="text-xs text-gray-500">{user.phone}</div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge className={getStatusColor(user.status)}>
                        {user.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge className={getStatusColor(user.kycStatus)}>
                        {user.kycStatus}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-gray-300">
                      {new Date(user.joinDate).toLocaleDateString('en-US', { 
                        year: 'numeric', 
                        month: 'short', 
                        day: 'numeric'
                      })}
                    </TableCell>
                    <TableCell className="text-gray-300">
                      {new Date(user.lastLogin).toLocaleDateString('en-US', { 
                        year: 'numeric', 
                        month: 'short', 
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </TableCell>
                    <TableCell className="text-gray-300">
                      {user.totalTrades.toLocaleString()}
                    </TableCell>
                    <TableCell className="text-white font-semibold">
                      ${user.balance.toFixed(2)}
                    </TableCell>
                    <TableCell className="text-gray-300">
                      {user.country}
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        <Button variant="ghost" size="sm" className="text-blue-400 hover:text-blue-300 hover:bg-blue-500/10">
                          <Eye className="w-4 h-4" />
                        </Button>
                        <Button variant="ghost" size="sm" className="text-green-400 hover:text-green-300 hover:bg-green-500/10">
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button variant="ghost" size="sm" className="text-red-400 hover:text-red-300 hover:bg-red-500/10">
                          <Trash2 className="w-4 h-4" />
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
          </CardContent>
        </Card>
      </main>
    </div>
  );
}

export default function AdminUsers() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <UsersContent />
    </Suspense>
  );
} 