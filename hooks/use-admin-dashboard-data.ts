import { useState, useEffect } from "react";
import { getAllUsersAdmin, adminDepositAPI, adminWithdrawalAPI } from "@/lib/api";
import { webSocketClient } from "@/lib/websocket-client";

interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  avatar: string;
  status: string;
  joinDate: string;
  lastLogin: string;
  totalTrades: number;
  balance: number;
  kycStatus: string;
  country: string;
}

interface Revenue {
  id: string;
  date: string;
  type: string;
  amount: number;
  user: string;
  method: string;
  status: string;
}

interface PendingAction {
  id: string;
  type: string;
  user: string;
  userEmail: string;
  amount?: number;
  description: string;
  status: string;
  date: string;
  priority: string;
  method: string;
}

interface Deposit {
  id: string;
  user: string;
  userEmail: string;
  amount: number;
  method: string;
  status: string;
  date: string;
}

interface Withdrawal {
  id: string;
  user: string;
  userEmail: string;
  amount: number;
  method: string;
  status: string;
  date: string;
}

// User logic (from users page)
export function useUsersData() {
  const [users, setUsers] = useState<User[]>([]);
  useEffect(() => {
    async function fetchUsers() {
      try {
        const token = typeof window !== 'undefined' ? localStorage.getItem('adminToken') : null;
        if (!token) return;
        const resp = await getAllUsersAdmin(token);
        if (resp && Array.isArray(resp.users)) {
          const mapped = resp.users.map((u: any) => ({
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
          }));
          setUsers(mapped);
        }
      } catch (e) {
        // ignore for dashboard summary
      }
    }
    fetchUsers();
  }, []);
  const stats = {
    total: users.length,
    active: users.filter(u => u.status === "active").length,
    pending: users.filter(u => u.status === "pending").length,
    suspended: users.filter(u => u.status === "suspended").length,
    verified: users.filter(u => u.kycStatus === "verified").length,
    totalBalance: users.reduce((sum, u) => sum + (u.balance || 0), 0),
    totalTrades: users.reduce((sum, u) => sum + (u.totalTrades || 0), 0)
  };
  return { users, stats };
}

// Revenue logic (from revenue page)
export function useRevenueData() {
  const [revenue, setRevenue] = useState<Revenue[]>([]);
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
    const mockRevenue: Revenue[] = Array.from({ length: 200 }, (_, i) => ({
      id: `rev-${i + 1}`,
      date: new Date(Date.now() - Math.random() * 90 * 24 * 60 * 60 * 1000).toISOString(),
      type: ["deposit", "withdrawal", "fee", "trading"][Math.floor(Math.random() * 4)],
      amount: Math.random() * 15000 + 100,
      user: `User ${Math.floor(Math.random() * 100) + 1}`,
      method: ["Bank Transfer", "Credit Card", "Crypto", "PayPal"][Math.floor(Math.random() * 4)],
      status: ["completed", "pending", "failed"][Math.floor(Math.random() * 3)]
    }));
    setRevenue(mockRevenue);
    const total = mockRevenue.reduce((sum, r) => sum + r.amount, 0);
    const monthly = mockRevenue.filter(r => new Date(r.date) > new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)).reduce((sum, r) => sum + r.amount, 0);
    const weekly = mockRevenue.filter(r => new Date(r.date) > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)).reduce((sum, r) => sum + r.amount, 0);
    const daily = mockRevenue.filter(r => new Date(r.date) > new Date(Date.now() - 24 * 60 * 60 * 1000)).reduce((sum, r) => sum + r.amount, 0);
    const totalTransactions = mockRevenue.length;
    const averageTransaction = total / totalTransactions;
    const typeCounts: Record<string, number> = mockRevenue.reduce((acc, r) => {
      acc[r.type] = (acc[r.type] || 0) + r.amount;
      return acc;
    }, {} as Record<string, number>);
    const topRevenueSource = Object.entries(typeCounts).sort(([,a], [,b]) => (b as number) - (a as number))[0]?.[0] || "deposits";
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
  return { revenue, stats };
}

// Pending actions logic (from pending actions page)
export function usePendingActionsData() {
  const [actions, setActions] = useState<PendingAction[]>([]);
  useEffect(() => {
    const mockActions: PendingAction[] = Array.from({ length: 100 }, (_, i) => ({
      id: `action-${i + 1}`,
      type: ["deposit", "withdrawal", "verification", "support"][Math.floor(Math.random() * 4)],
      user: `User ${Math.floor(Math.random() * 100) + 1}`,
      userEmail: `user${Math.floor(Math.random() * 100) + 1}@example.com`,
      amount: Math.random() > 0.3 ? Math.random() * 5000 : undefined,
      description: `Action description ${i + 1}`,
      status: "pending",
      date: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000).toISOString(),
      priority: ["low", "medium", "high"][Math.floor(Math.random() * 3)],
      method: ["Bank Transfer", "Credit Card", "Crypto", "PayPal"][Math.floor(Math.random() * 4)]
    }));
    setActions(mockActions);
  }, []);
  const pendingCount = actions.filter(a => a.status === "pending").length;
  const highPriorityCount = actions.filter(a => a.status === "pending" && a.priority === "high").length;
  return { actions, pendingCount, highPriorityCount };
}

// Deposits logic (from deposits page) with real-time updates
export function useDepositsData() {
  const [deposits, setDeposits] = useState<Deposit[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  useEffect(() => {
    const fetchDeposits = async () => {
      try {
        const token = typeof window !== 'undefined' ? localStorage.getItem('adminToken') : null;
        if (!token) return;

        // Connect to WebSocket
        await webSocketClient.connect();
        webSocketClient.subscribeToAdminDeposits();
        
        // Listen for new deposits
        const unsubscribe = webSocketClient.onAdminDeposit((data) => {
          const deposit = data.deposit;
          setDeposits(prev => [{
            id: deposit._id || deposit.id,
            user: `${deposit.userId?.firstName || ''} ${deposit.userId?.lastName || ''}`.trim() || 'Unknown User',
            userEmail: deposit.userId?.email || '',
            amount: deposit.amount || 0,
            method: deposit.method || 'Unknown',
            status: deposit.status || 'pending',
            date: deposit.createdAt || new Date().toISOString(),
          }, ...prev]);
        });

        // Fetch initial deposits
        const response = await adminDepositAPI.getDeposits(token, { limit: 100 });
        if (response.deposits) {
          const formatted = response.deposits.map((d: any) => ({
            id: d._id || d.id,
            user: `${d.userId?.firstName || ''} ${d.userId?.lastName || ''}`.trim() || 'Unknown User',
            userEmail: d.userId?.email || '',
            amount: d.amount || 0,
            method: d.method || 'Unknown',
            status: d.status || 'pending',
            date: d.createdAt || d.date,
          }));
          setDeposits(formatted);
        }

        setIsLoading(false);
        
        return () => {
          unsubscribe();
        };
      } catch (error) {
        console.error('Error fetching deposits:', error);
        setIsLoading(false);
      }
    };

    fetchDeposits();
  }, []);
  
  const stats = {
    total: deposits.length,
    completed: deposits.filter(d => d.status === "approved").length,
    pending: deposits.filter(d => d.status === "pending").length,
    failed: deposits.filter(d => d.status === "failed").length,
    totalAmount: deposits.reduce((sum, d) => sum + d.amount, 0),
    pendingAmount: deposits.filter(d => d.status === "pending").reduce((sum, d) => sum + d.amount, 0)
  };
  return { deposits, stats };
}

// Withdrawals logic (from withdrawals page) with real-time updates
export function useWithdrawalsData() {
  const [withdrawals, setWithdrawals] = useState<Withdrawal[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  useEffect(() => {
    const fetchWithdrawals = async () => {
      try {
        const token = typeof window !== 'undefined' ? localStorage.getItem('adminToken') : null;
        if (!token) return;

        // Connect to WebSocket
        await webSocketClient.connect();
        webSocketClient.subscribeToAdminWithdrawals();
        
        // Listen for new withdrawals
        const unsubscribe = webSocketClient.onAdminWithdrawal((data) => {
          const withdrawal = data.withdrawal;
          setWithdrawals(prev => [{
            id: withdrawal._id || withdrawal.id,
            user: `${withdrawal.userId?.firstName || ''} ${withdrawal.userId?.lastName || ''}`.trim() || 'Unknown User',
            userEmail: withdrawal.userId?.email || '',
            amount: withdrawal.amount || 0,
            method: withdrawal.method || 'Unknown',
            status: withdrawal.status || 'pending',
            date: withdrawal.createdAt || new Date().toISOString(),
          }, ...prev]);
        });

        // Fetch initial withdrawals
        const response = await adminWithdrawalAPI.getWithdrawals(token, { limit: 100 });
        if (response.withdrawals) {
          const formatted = response.withdrawals.map((w: any) => ({
            id: w._id || w.id,
            user: `${w.userId?.firstName || ''} ${w.userId?.lastName || ''}`.trim() || 'Unknown User',
            userEmail: w.userId?.email || '',
            amount: w.amount || 0,
            method: w.method || 'Unknown',
            status: w.status || 'pending',
            date: w.createdAt || w.date,
          }));
          setWithdrawals(formatted);
        }

        setIsLoading(false);
        
        return () => {
          unsubscribe();
        };
      } catch (error) {
        console.error('Error fetching withdrawals:', error);
        setIsLoading(false);
      }
    };

    fetchWithdrawals();
  }, []);
  
  const stats = {
    total: withdrawals.length,
    completed: withdrawals.filter(w => w.status === "approved" || w.status === "completed").length,
    pending: withdrawals.filter(w => w.status === "pending").length,
    failed: withdrawals.filter(w => w.status === "rejected" || w.status === "failed").length,
    totalAmount: withdrawals.reduce((sum, w) => sum + w.amount, 0),
    pendingAmount: withdrawals.filter(w => w.status === "pending").reduce((sum, w) => sum + w.amount, 0)
  };
  return { withdrawals, stats };
} 