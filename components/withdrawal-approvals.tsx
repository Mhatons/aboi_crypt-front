"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { CheckCircle, XCircle, ArrowUpRight, Bitcoin, DollarSign } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

const pendingWithdrawals = [
  {
    id: "WTH-001",
    userId: "USR-002",
    userName: "Jane Smith",
    amount: 500,
    currency: "USD",
    address: "user_bank_account_****1234",
    date: "2024-01-20 14:20:00",
    fee: 2.0,
    status: "pending",
  },
  {
    id: "WTH-002",
    userId: "USR-004",
    userName: "Sarah Wilson",
    amount: 0.2,
    currency: "BTC",
    address: "bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh",
    date: "2024-01-20 11:30:00",
    fee: 0.0005,
    status: "pending",
  },
  {
    id: "WTH-003",
    userId: "USR-001",
    userName: "John Doe",
    amount: 1.5,
    currency: "ETH",
    address: "0x742d35Cc6634C0532925a3b8D4C9db96590b5c8e",
    date: "2024-01-19 18:45:00",
    fee: 0.01,
    status: "pending",
  },
]

export function WithdrawalApprovals() {
  const { toast } = useToast()

  const handleApprove = (withdrawalId: string, amount: number, currency: string) => {
    toast({
      title: "Withdrawal Approved",
      description: `Successfully approved withdrawal of ${amount} ${currency}`,
    })
  }

  const handleReject = (withdrawalId: string) => {
    toast({
      title: "Withdrawal Rejected",
      description: "Withdrawal has been rejected and funds returned to user",
      variant: "destructive",
    })
  }

  const getCurrencyIcon = (currency: string) => {
    switch (currency) {
      case "BTC":
        return <Bitcoin className="h-4 w-4 text-orange-400" />
      case "USD":
        return <DollarSign className="h-4 w-4 text-green-400" />
      default:
        return <DollarSign className="h-4 w-4 text-blue-400" />
    }
  }

  const formatAddress = (address: string) => {
    if (address.length > 20) {
      return `${address.slice(0, 10)}...${address.slice(-10)}`
    }
    return address
  }

  return (
    <Card className="bg-white/5 border-white/10 backdrop-blur-sm">
      <CardHeader>
        <CardTitle className="text-white flex items-center">
          <ArrowUpRight className="mr-2 h-5 w-5 text-red-400" />
          Pending Withdrawals
        </CardTitle>
        <CardDescription className="text-gray-300">Review and approve user withdrawal requests</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="rounded-md border border-white/10">
          <Table>
            <TableHeader>
              <TableRow className="border-white/10">
                <TableHead className="text-gray-300">User</TableHead>
                <TableHead className="text-gray-300">Amount</TableHead>
                <TableHead className="text-gray-300">Destination</TableHead>
                <TableHead className="text-gray-300">Date</TableHead>
                <TableHead className="text-gray-300">Fee</TableHead>
                <TableHead className="text-gray-300">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {pendingWithdrawals.map((withdrawal) => (
                <TableRow key={withdrawal.id} className="border-white/10">
                  <TableCell>
                    <div>
                      <p className="font-medium text-white">{withdrawal.userName}</p>
                      <p className="text-sm text-gray-400">{withdrawal.userId}</p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center space-x-2">
                      {getCurrencyIcon(withdrawal.currency)}
                      <span className="font-medium text-white">
                        {withdrawal.amount} {withdrawal.currency}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <p className="text-xs text-gray-400 font-mono">{formatAddress(withdrawal.address)}</p>
                  </TableCell>
                  <TableCell>
                    <p className="text-gray-300">{new Date(withdrawal.date).toLocaleString()}</p>
                  </TableCell>
                  <TableCell>
                    <p className="text-gray-300">
                      {withdrawal.fee} {withdrawal.currency === "USD" ? "USD" : withdrawal.currency}
                    </p>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center space-x-2">
                      <Button
                        size="sm"
                        onClick={() => handleApprove(withdrawal.id, withdrawal.amount, withdrawal.currency)}
                        className="bg-green-500 hover:bg-green-600 text-white"
                      >
                        <CheckCircle className="mr-1 h-3 w-3" />
                        Approve
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleReject(withdrawal.id)}
                        className="border-red-500/30 text-red-400 hover:bg-red-500/10"
                      >
                        <XCircle className="mr-1 h-3 w-3" />
                        Reject
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        {pendingWithdrawals.length === 0 && (
          <div className="text-center py-8">
            <p className="text-gray-400">No pending withdrawals to review</p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
