"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Users, DollarSign, TrendingUp, AlertCircle, Eye } from "lucide-react"
import { AdminHeader } from "@/components/admin-header"
import { UserManagement } from "@/components/user-management"
import { DepositApprovals } from "@/components/deposit-approvals"
import { WithdrawalApprovals } from "@/components/withdrawal-approvals"
import { CoinManagement } from "@/components/coin-management"
import { DepositCoinManagement } from "@/components/deposit-coin-management"
import { TradeManagement } from "@/components/trade-management"
import { DatabaseStats } from "@/components/database-stats"
import Link from "next/link"
import { useUsersData, useRevenueData, usePendingActionsData, useDepositsData, useWithdrawalsData } from "@/hooks/use-admin-dashboard-data"

export default function AdminDashboard() {
  const { users, stats: userStats } = useUsersData();
  const { stats: revenueStats } = useRevenueData();
  const { pendingCount } = usePendingActionsData();
  const { deposits, stats: depositStats } = useDepositsData();
  const { withdrawals, stats: withdrawalStats } = useWithdrawalsData();

  const previewUsers = (users || []).slice(0, 5);
  const previewDeposits = (deposits || []).slice(0, 5);
  const previewWithdrawals = (withdrawals || []).slice(0, 5);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      <AdminHeader />

      <main className="container mx-auto px-4 py-6">
        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="bg-white/5 border-white/10 backdrop-blur-sm">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-300">Total Users</CardTitle>
              <Users className="h-4 w-4 text-purple-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">{userStats.total?.toLocaleString() ?? 0}</div>
              <p className="text-xs text-green-400">+12% from last month</p>
              <div className="mt-3">
                <Link href="/admin/users">
                  <Button size="sm" className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600">
                    View All Users
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white/5 border-white/10 backdrop-blur-sm">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-300">Total Balance</CardTitle>
              <DollarSign className="h-4 w-4 text-green-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">${userStats.totalBalance?.toLocaleString() ?? 0}</div>
              <p className="text-xs text-green-400">+8% from last month</p>
              <div className="mt-3">
                <Link href="/admin/revenue">
                  <Button size="sm" className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600">
                    View Revenue
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white/5 border-white/10 backdrop-blur-sm">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-300">Pending Actions</CardTitle>
              <AlertCircle className="h-4 w-4 text-yellow-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">{pendingCount}</div>
              <p className="text-xs text-yellow-400">
                {depositStats.pending} deposits, {withdrawalStats.pending} withdrawals
              </p>
              <div className="mt-3">
                <Link href="/admin/pending-actions">
                  <Button size="sm" className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600">
                    View All Actions
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white/5 border-white/10 backdrop-blur-sm">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-300">Revenue</CardTitle>
              <TrendingUp className="h-4 w-4 text-blue-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">${revenueStats.total?.toLocaleString() ?? 0}</div>
              <p className="text-xs text-blue-400">+15% from last month</p>
              <div className="mt-3">
                <Link href="/admin/revenue">
                  <Button size="sm" className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600">
                    View Revenue
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Admin Panel */}
        <Tabs defaultValue="users" className="space-y-6">
          <TabsList className="grid w-full grid-cols-8 bg-white/5 border-white/10">
            <TabsTrigger value="users" className="text-white data-[state=active]:bg-purple-500">
              Users
            </TabsTrigger>
            <TabsTrigger value="deposits" className="text-white data-[state=active]:bg-purple-500">
              Deposits
            </TabsTrigger>
            <TabsTrigger value="withdrawals" className="text-white data-[state=active]:bg-purple-500">
              Withdrawals
            </TabsTrigger>
            <TabsTrigger value="coins" className="text-white data-[state=active]:bg-purple-500">
              Coins
            </TabsTrigger>
            <TabsTrigger value="trades" className="text-white data-[state=active]:bg-purple-500">
              Trades
            </TabsTrigger>
            <TabsTrigger value="notifications" className="text-white data-[state=active]:bg-purple-500">
              Notifications
            </TabsTrigger>
            <TabsTrigger value="database" className="text-white data-[state=active]:bg-purple-500">
              Database
            </TabsTrigger>
            <TabsTrigger value="settings" className="text-white data-[state=active]:bg-purple-500">
              Settings
            </TabsTrigger>
          </TabsList>

          <TabsContent value="users">
            <Card className="bg-white/5 border-white/10 backdrop-blur-sm mb-4">
              <CardHeader>
                <CardTitle className="text-white">Users Preview</CardTitle>
                <CardDescription className="text-gray-300">
                  Showing 5 of {userStats.total} users
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="divide-y divide-white/10">
                  {previewUsers.map((user) => (
                    <li key={user.id} className="py-3 flex items-center justify-between">
                      <div>
                        <span className="font-medium text-white">{user.name}</span>
                        <span className="ml-2 text-xs text-gray-400">{user.email}</span>
                      </div>
                      <span className="text-xs text-gray-400">{user.status}</span>
                    </li>
                  ))}
                </ul>
                <div className="flex justify-end mt-4">
                  <Link href="/admin/users">
                    <Button size="sm" className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600">
                      View All Users
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="deposits">
            <Card className="bg-white/5 border-white/10 backdrop-blur-sm mb-4">
              <CardHeader>
                <CardTitle className="text-white">Deposits Preview</CardTitle>
                <CardDescription className="text-gray-300">
                  Showing 5 of {depositStats.total} deposits
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="divide-y divide-white/10">
                  {previewDeposits.map((deposit) => (
                    <li key={deposit.id} className="py-3 flex items-center justify-between">
                      <div>
                        <span className="font-medium text-white">{deposit.user}</span>
                        <span className="ml-2 text-xs text-gray-400">{deposit.userEmail}</span>
                      </div>
                      <span className="text-xs text-gray-400">${deposit.amount.toLocaleString(undefined, { maximumFractionDigits: 2 })}</span>
                    </li>
                  ))}
                </ul>
                <div className="flex justify-end mt-4">
                  <Link href="/admin/deposits">
                    <Button size="sm" className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600">
                      View All Deposits
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="withdrawals">
            <Card className="bg-white/5 border-white/10 backdrop-blur-sm mb-4">
              <CardHeader>
                <CardTitle className="text-white">Withdrawals Preview</CardTitle>
                <CardDescription className="text-gray-300">
                  Showing 5 of {withdrawalStats.total} withdrawals
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="divide-y divide-white/10">
                  {previewWithdrawals.map((withdrawal) => (
                    <li key={withdrawal.id} className="py-3 flex items-center justify-between">
                      <div>
                        <span className="font-medium text-white">{withdrawal.user}</span>
                        <span className="ml-2 text-xs text-gray-400">{withdrawal.userEmail}</span>
                      </div>
                      <span className="text-xs text-gray-400">${withdrawal.amount.toLocaleString(undefined, { maximumFractionDigits: 2 })}</span>
                    </li>
                  ))}
                </ul>
                <div className="flex justify-end mt-4">
                  <Link href="/admin/withdrawals">
                    <Button size="sm" className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600">
                      View All Withdrawals
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="coins">
            <div className="space-y-6">
              <h3 className="text-xl font-semibold text-white mb-4">Trading Coins</h3>
            <CoinManagement />
              
              <div className="border-t border-white/10 pt-6 mt-8">
                <h3 className="text-xl font-semibold text-white mb-4">Deposit Coins</h3>
                <DepositCoinManagement />
              </div>
            </div>
          </TabsContent>

          <TabsContent value="trades">
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="text-lg font-semibold text-white">Recent Trades</h3>
                  <p className="text-gray-400 text-sm">Quick overview of recent trading activity</p>
                </div>
                <Link href="/admin/trades">
                  <Button className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600">
                    View All Trades
                  </Button>
                </Link>
              </div>
              <TradeManagement />
            </div>
          </TabsContent>

          <TabsContent value="notifications">
            <Card className="bg-white/5 border-white/10 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-white">Recent Notifications</CardTitle>
                <CardDescription className="text-gray-300">Quick overview of recent platform activities</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-white/5 rounded-lg border border-white/10">
                    <div className="flex items-center space-x-3">
                      <div className="w-3 h-3 bg-red-400 rounded-full animate-pulse"></div>
                      <div>
                        <p className="text-white font-medium">New Deposit Request</p>
                        <p className="text-gray-400 text-sm">User john.doe@email.com - $2,500 USD</p>
                      </div>
                    </div>
                    <Badge className="bg-red-500/20 text-red-400 border-red-500/30">High Priority</Badge>
                  </div>
                  
                  <div className="flex items-center justify-between p-4 bg-white/5 rounded-lg border border-white/10">
                    <div className="flex items-center space-x-3">
                      <div className="w-3 h-3 bg-yellow-400 rounded-full"></div>
                      <div>
                        <p className="text-white font-medium">Withdrawal Request</p>
                        <p className="text-gray-400 text-sm">User sarah.smith@email.com - $1,200 USD</p>
                      </div>
                    </div>
                    <Badge className="bg-yellow-500/20 text-yellow-400 border-yellow-500/30">Medium Priority</Badge>
                  </div>
                  
                  <div className="flex items-center justify-between p-4 bg-white/5 rounded-lg border border-white/10">
                    <div className="flex items-center space-x-3">
                      <div className="w-3 h-3 bg-blue-400 rounded-full"></div>
                      <div>
                        <p className="text-white font-medium">New User Registration</p>
                        <p className="text-gray-400 text-sm">mike.wilson@email.com completed KYC</p>
                      </div>
                    </div>
                    <Badge className="bg-blue-500/20 text-blue-400 border-blue-500/30">Low Priority</Badge>
                  </div>
                  
                  <div className="text-center pt-4">
                    <Link href="/admin/notifications">
                      <Button className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600">
                        View All Notifications
                      </Button>
                    </Link>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="database">
            <DatabaseStats />
          </TabsContent>

          <TabsContent value="settings">
            <div className="grid gap-6">
              <Card className="bg-white/5 border-white/10 backdrop-blur-sm">
                <CardHeader>
                  <CardTitle className="text-white">Platform Settings</CardTitle>
                  <CardDescription className="text-gray-300">Configure platform-wide settings</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="depositFee" className="text-white">
                        Deposit Fee (%)
                      </Label>
                      <Input id="depositFee" defaultValue="0.1" className="bg-white/10 border-white/20 text-white" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="withdrawalFee" className="text-white">
                        Withdrawal Fee ($)
                      </Label>
                      <Input
                        id="withdrawalFee"
                        defaultValue="2.00"
                        className="bg-white/10 border-white/20 text-white"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="minWithdrawal" className="text-white">
                      Minimum Withdrawal ($)
                    </Label>
                    <Input
                      id="minWithdrawal"
                      defaultValue="100.00"
                      className="bg-white/10 border-white/20 text-white"
                    />
                  </div>
                  <Button className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600">
                    Save Settings
                  </Button>
                </CardContent>
              </Card>

              <Card className="bg-white/5 border-white/10 backdrop-blur-sm">
                <CardHeader>
                  <CardTitle className="text-white">Wallet Addresses</CardTitle>
                  <CardDescription className="text-gray-300">Configure deposit wallet addresses</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="btcAddress" className="text-white">
                      Bitcoin Address
                    </Label>
                    <Input
                      id="btcAddress"
                      defaultValue="1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa"
                      className="bg-white/10 border-white/20 text-white"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="ethAddress" className="text-white">
                      Ethereum Address
                    </Label>
                    <Input
                      id="ethAddress"
                      defaultValue="0x742d35Cc6634C0532925a3b8D4C9db96590b5c8e"
                      className="bg-white/10 border-white/20 text-white"
                    />
                  </div>
                  <Button className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600">
                    Update Addresses
                  </Button>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}
