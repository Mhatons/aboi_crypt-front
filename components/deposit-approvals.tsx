"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { CheckCircle, XCircle, Clock, Bitcoin, DollarSign } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

const pendingDeposits = [
  {
    id: "DEP-001",
    userId: "USR-001",
    userName: "John Doe",
    amount: 1000,
    currency: "USD",
    method: "Bank Transfer",
    date: "2024-01-20 10:30:00",
    txHash: "0x1234...5678",
    status: "pending",
  },
  {
    id: "DEP-002",
    userId: "USR-003",
    userName: "Mike Johnson",
    amount: 0.5,
    currency: "BTC",
    method: "Wallet Transfer",
    date: "2024-01-20 09:15:00",
    txHash: "bc1q...xyz789",
    status: "pending",
  },
  {
    id: "DEP-003",
    userId: "USR-005",
    userName: "David Brown",
    amount: 2.5,
    currency: "ETH",
    method: "Wallet Transfer",
    date: "2024-01-19 16:45:00",
    txHash: "0xabcd...ef12",
    status: "pending",
  },
]

export function DepositApprovals() {
  const { toast } = useToast()

  const handleApprove = (depositId: string, amount: number, currency: string) => {
    toast({
      title: "Deposit Approved",
      description: `Successfully approved deposit of ${amount} ${currency}`,
    })
  }

  const handleReject = (depositId: string) => {
    toast({
      title: "Deposit Rejected",
      description: "Deposit has been rejected and user will be notified",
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

  return (
    <Card className="bg-white/5 border-white/10 backdrop-blur-sm">
      <CardHeader>
        <CardTitle className="text-white flex items-center">
          <Clock className="mr-2 h-5 w-5 text-yellow-400" />
          Pending Deposits
        </CardTitle>
        <CardDescription className="text-gray-300">Review and approve user deposit requests</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="rounded-md border border-white/10">
          <Table>
            <TableHeader>
              <TableRow className="border-white/10">
                <TableHead className="text-gray-300">User</TableHead>
                <TableHead className="text-gray-300">Amount</TableHead>
                <TableHead className="text-gray-300">Method</TableHead>
                <TableHead className="text-gray-300">Date</TableHead>
                <TableHead className="text-gray-300">Transaction</TableHead>
                <TableHead className="text-gray-300">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {pendingDeposits.map((deposit) => (
                <TableRow key={deposit.id} className="border-white/10">
                  <TableCell>
                    <div>
                      <p className="font-medium text-white">{deposit.userName}</p>
                      <p className="text-sm text-gray-400">{deposit.userId}</p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center space-x-2">
                      {getCurrencyIcon(deposit.currency)}
                      <span className="font-medium text-white">
                        {deposit.amount} {deposit.currency}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <p className="text-gray-300">{deposit.method}</p>
                  </TableCell>
                  <TableCell>
                    <p className="text-gray-300">{new Date(deposit.date).toLocaleString()}</p>
                  </TableCell>
                  <TableCell>
                    <p className="text-xs text-gray-400 font-mono">{deposit.txHash}</p>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center space-x-2">
                      <Button
                        size="sm"
                        onClick={() => handleApprove(deposit.id, deposit.amount, deposit.currency)}
                        className="bg-green-500 hover:bg-green-600 text-white"
                      >
                        <CheckCircle className="mr-1 h-3 w-3" />
                        Approve
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleReject(deposit.id)}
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

        {pendingDeposits.length === 0 && (
          <div className="text-center py-8">
            <p className="text-gray-400">No pending deposits to review</p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
