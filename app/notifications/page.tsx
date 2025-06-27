"use client"

import { useState } from "react"
import Link from "next/link"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Bell, CheckCircle, AlertCircle, Info, Search, Filter, ArrowLeft, Settings, Trash2 } from "lucide-react"

const allNotifications = [
  {
    id: "1",
    type: "success",
    title: "Trade Executed",
    message: "Your buy order for 0.5 BTC has been successfully executed at $42,500.00",
    time: "2024-01-15T10:30:00Z",
    read: false,
    category: "trading",
  },
  {
    id: "2",
    type: "warning",
    title: "Deposit Pending",
    message: "Your deposit of $1,000 USD is pending admin approval. This usually takes 1-2 hours.",
    time: "2024-01-15T09:15:00Z",
    read: false,
    category: "account",
  },
  {
    id: "3",
    type: "info",
    title: "Price Alert",
    message: "Bitcoin has reached your target price of $43,000. Consider reviewing your positions.",
    time: "2024-01-15T07:45:00Z",
    read: true,
    category: "alerts",
  },
  {
    id: "4",
    type: "success",
    title: "Withdrawal Approved",
    message: "Your withdrawal request of $500 USD has been approved and processed.",
    time: "2024-01-14T16:20:00Z",
    read: true,
    category: "account",
  },
  {
    id: "5",
    type: "info",
    title: "Security Update",
    message: "We've updated our security protocols. Please review your account settings.",
    time: "2024-01-14T14:30:00Z",
    read: true,
    category: "security",
  },
  {
    id: "6",
    type: "success",
    title: "Trade Executed",
    message: "Your sell order for 1.2 ETH has been successfully executed at $2,850.00",
    time: "2024-01-14T12:15:00Z",
    read: true,
    category: "trading",
  },
  {
    id: "7",
    type: "warning",
    title: "Low Balance Alert",
    message: "Your USD balance is running low. Consider depositing funds to continue trading.",
    time: "2024-01-14T10:45:00Z",
    read: false,
    category: "alerts",
  },
  {
    id: "8",
    type: "info",
    title: "Market Update",
    message: "Ethereum has shown strong bullish momentum. Check out the latest market analysis.",
    time: "2024-01-14T08:30:00Z",
    read: true,
    category: "market",
  },
  {
    id: "9",
    type: "success",
    title: "KYC Verification Complete",
    message: "Your identity verification has been completed successfully. You can now access all features.",
    time: "2024-01-13T15:20:00Z",
    read: true,
    category: "security",
  },
  {
    id: "10",
    type: "warning",
    title: "Unusual Activity Detected",
    message: "We detected a login from a new device. If this wasn't you, please secure your account.",
    time: "2024-01-13T13:10:00Z",
    read: false,
    category: "security",
  },
  {
    id: "11",
    type: "info",
    title: "New Feature Available",
    message: "Portfolio analytics is now available! Track your performance with detailed insights.",
    time: "2024-01-13T11:00:00Z",
    read: true,
    category: "updates",
  },
  {
    id: "12",
    type: "success",
    title: "Deposit Confirmed",
    message: "Your deposit of $2,500 USD has been confirmed and added to your account.",
    time: "2024-01-13T09:30:00Z",
    read: true,
    category: "account",
  },
  {
    id: "13",
    type: "warning",
    title: "Price Alert Triggered",
    message: "Ethereum has dropped below your alert threshold of $2,800. Current price: $2,750.",
    time: "2024-01-12T18:45:00Z",
    read: false,
    category: "alerts",
  },
  {
    id: "14",
    type: "info",
    title: "Maintenance Scheduled",
    message: "Scheduled maintenance on Jan 20th from 2:00 AM to 4:00 AM UTC. Trading will be temporarily unavailable.",
    time: "2024-01-12T16:15:00Z",
    read: true,
    category: "updates",
  },
  {
    id: "15",
    type: "success",
    title: "Trade Executed",
    message: "Your limit order for 0.8 BTC at $41,000 has been filled successfully.",
    time: "2024-01-12T14:20:00Z",
    read: true,
    category: "trading",
  },
]

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState(allNotifications)
  const [searchTerm, setSearchTerm] = useState("")
  const [filterType, setFilterType] = useState("all")
  const [filterCategory, setFilterCategory] = useState("all")
  const [filterRead, setFilterRead] = useState("all")

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case "success":
        return <CheckCircle className="h-5 w-5 text-green-400" />
      case "warning":
        return <AlertCircle className="h-5 w-5 text-yellow-400" />
      case "info":
        return <Info className="h-5 w-5 text-blue-400" />
      default:
        return <Bell className="h-5 w-5 text-gray-400" />
    }
  }

  const getNotificationColor = (type: string) => {
    switch (type) {
      case "success":
        return "border-l-green-500"
      case "warning":
        return "border-l-yellow-500"
      case "info":
        return "border-l-blue-500"
      default:
        return "border-l-gray-500"
    }
  }

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp)
    const now = new Date()
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60))

    if (diffInHours < 1) {
      const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60))
      return `${diffInMinutes} minutes ago`
    } else if (diffInHours < 24) {
      return `${diffInHours} hours ago`
    } else {
      const diffInDays = Math.floor(diffInHours / 24)
      return `${diffInDays} days ago`
    }
  }

  const filteredNotifications = notifications.filter((notification) => {
    const matchesSearch =
      notification.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      notification.message.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesType = filterType === "all" || notification.type === filterType
    const matchesCategory = filterCategory === "all" || notification.category === filterCategory
    const matchesRead =
      filterRead === "all" ||
      (filterRead === "read" && notification.read) ||
      (filterRead === "unread" && !notification.read)

    return matchesSearch && matchesType && matchesCategory && matchesRead
  })

  const markAsRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((notification) => (notification.id === id ? { ...notification, read: true } : notification)),
    )
  }

  const markAllAsRead = () => {
    setNotifications((prev) => prev.map((notification) => ({ ...notification, read: true })))
  }

  const deleteNotification = (id: string) => {
    setNotifications((prev) => prev.filter((notification) => notification.id !== id))
  }

  const unreadCount = notifications.filter((n) => !n.read).length

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-violet-900">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center space-x-4">
            <Link href="/dashboard">
              <Button
                variant="outline"
                size="sm"
                className="border-white/20 text-white hover:bg-white/10 bg-transparent"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Dashboard
              </Button>
            </Link>
            <div>
              <h1 className="text-3xl font-bold text-white">Notifications</h1>
              <p className="text-gray-300">
                {unreadCount > 0 ? `${unreadCount} unread notifications` : "All notifications read"}
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <Button
              onClick={markAllAsRead}
              variant="outline"
              size="sm"
              className="border-white/20 text-white hover:bg-white/10 bg-transparent"
              disabled={unreadCount === 0}
            >
              Mark All Read
            </Button>
            <Link href="/settings">
            <Button variant="outline" size="sm" className="border-white/20 text-white hover:bg-white/10 bg-transparent">
              <Settings className="h-4 w-4 mr-2" />
              Settings
            </Button>
            </Link>
          </div>
        </div>

        {/* Filters */}
        <Card className="bg-white/5 border-white/10 backdrop-blur-sm mb-6">
          <CardHeader>
            <CardTitle className="text-white flex items-center">
              <Filter className="h-5 w-5 mr-2" />
              Filters
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search notifications..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 bg-white/10 border-white/20 text-white placeholder:text-gray-400"
                />
              </div>
              <Select value={filterType} onValueChange={setFilterType}>
                <SelectTrigger className="bg-white/10 border-white/20 text-white">
                  <SelectValue placeholder="Filter by type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="success">Success</SelectItem>
                  <SelectItem value="warning">Warning</SelectItem>
                  <SelectItem value="info">Info</SelectItem>
                </SelectContent>
              </Select>
              <Select value={filterCategory} onValueChange={setFilterCategory}>
                <SelectTrigger className="bg-white/10 border-white/20 text-white">
                  <SelectValue placeholder="Filter by category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  <SelectItem value="trading">Trading</SelectItem>
                  <SelectItem value="account">Account</SelectItem>
                  <SelectItem value="alerts">Alerts</SelectItem>
                  <SelectItem value="security">Security</SelectItem>
                  <SelectItem value="market">Market</SelectItem>
                  <SelectItem value="updates">Updates</SelectItem>
                </SelectContent>
              </Select>
              <Select value={filterRead} onValueChange={setFilterRead}>
                <SelectTrigger className="bg-white/10 border-white/20 text-white">
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="unread">Unread</SelectItem>
                  <SelectItem value="read">Read</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Notifications List */}
        <Card className="bg-white/5 border-white/10 backdrop-blur-sm">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-white">All Notifications ({filteredNotifications.length})</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            {filteredNotifications.length === 0 ? (
              <div className="text-center py-12">
                <Bell className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-400 text-lg">No notifications found</p>
                <p className="text-gray-500 text-sm">Try adjusting your filters</p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredNotifications.map((notification) => (
                  <div
                    key={notification.id}
                    className={`p-4 bg-white/5 rounded-lg border-l-4 ${getNotificationColor(notification.type)} ${
                      !notification.read ? "bg-white/10" : ""
                    } hover:bg-white/10 transition-colors`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-start space-x-3 flex-1">
                        {getNotificationIcon(notification.type)}
                        <div className="flex-1">
                          <div className="flex items-center space-x-2 mb-1">
                            <h4 className="font-medium text-white">{notification.title}</h4>
                            {!notification.read && (
                              <Badge className="bg-purple-500/20 text-purple-400 border-purple-500/30 text-xs">
                                New
                              </Badge>
                            )}
                            <Badge variant="outline" className="text-xs border-white/20 text-gray-400">
                              {notification.category}
                            </Badge>
                          </div>
                          <p className="text-sm text-gray-300 mb-2">{notification.message}</p>
                          <p className="text-xs text-gray-500">{formatTime(notification.time)}</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2 ml-4">
                        {!notification.read && (
                          <Button
                            onClick={() => markAsRead(notification.id)}
                            variant="ghost"
                            size="sm"
                            className="text-gray-400 hover:text-white"
                          >
                            <CheckCircle className="h-4 w-4" />
                          </Button>
                        )}
                        <Button
                          onClick={() => deleteNotification(notification.id)}
                          variant="ghost"
                          size="sm"
                          className="text-gray-400 hover:text-red-400"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
