"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Users, DollarSign, TrendingUp, AlertCircle } from "lucide-react"
import { AdminHeader } from "@/components/admin-header"
import { UserManagement } from "@/components/user-management"
import { DepositApprovals } from "@/components/deposit-approvals"
import { WithdrawalApprovals } from "@/components/withdrawal-approvals"
import { CoinManagement } from "@/components/coin-management"

export default function AdminDashboard() {
  const [stats] = useState({
    totalUsers: 1247,
    totalBalance: 2450000,
    pendingDeposits: 15,
    pendingWithdrawals: 8,
    totalTrades: 3421,
    revenue: 45000,
  })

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
              <div className="text-2xl font-bold text-white">{stats.totalUsers.toLocaleString()}</div>
              <p className="text-xs text-green-400">+12% from last month</p>
            </CardContent>
          </Card>

          <Card className="bg-white/5 border-white/10 backdrop-blur-sm">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-300">Total Balance</CardTitle>
              <DollarSign className="h-4 w-4 text-green-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">${stats.totalBalance.toLocaleString()}</div>
              <p className="text-xs text-green-400">+8% from last month</p>
            </CardContent>
          </Card>

          <Card className="bg-white/5 border-white/10 backdrop-blur-sm">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-300">Pending Actions</CardTitle>
              <AlertCircle className="h-4 w-4 text-yellow-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">{stats.pendingDeposits + stats.pendingWithdrawals}</div>
              <p className="text-xs text-yellow-400">
                {stats.pendingDeposits} deposits, {stats.pendingWithdrawals} withdrawals
              </p>
            </CardContent>
          </Card>

          <Card className="bg-white/5 border-white/10 backdrop-blur-sm">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-300">Revenue</CardTitle>
              <TrendingUp className="h-4 w-4 text-blue-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">${stats.revenue.toLocaleString()}</div>
              <p className="text-xs text-blue-400">+15% from last month</p>
            </CardContent>
          </Card>
        </div>

        {/* Main Admin Panel */}
        <Tabs defaultValue="users" className="space-y-6">
          <TabsList className="grid w-full grid-cols-6 bg-white/5 border-white/10">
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
            <TabsTrigger value="settings" className="text-white data-[state=active]:bg-purple-500">
              Settings
            </TabsTrigger>
          </TabsList>

          <TabsContent value="users">
            <UserManagement />
          </TabsContent>

          <TabsContent value="deposits">
            <DepositApprovals />
          </TabsContent>

          <TabsContent value="withdrawals">
            <WithdrawalApprovals />
          </TabsContent>

          <TabsContent value="coins">
            <CoinManagement />
          </TabsContent>

          <TabsContent value="trades">
            <Card className="bg-white/5 border-white/10 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-white">Trade Management</CardTitle>
                <CardDescription className="text-gray-300">Monitor and manage all user trades</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-gray-400">Trade management panel would be implemented here.</p>
              </CardContent>
            </Card>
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
