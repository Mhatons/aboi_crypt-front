"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { 
  Bell, 
  CheckCircle, 
  AlertCircle, 
  Info, 
  Search, 
  Filter, 
  Settings, 
  Trash2, 
  DollarSign,
  Users,
  Shield,
  TrendingUp,
  Clock,
  Eye,
  EyeOff,
  RefreshCw,
  Zap,
  UserCheck,
  UserX,
  Coins,
  Wallet,
  ArrowLeft,
  ExternalLink
} from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { AdminHeader } from "@/components/admin-header"

interface AdminNotification {
  id: string
  type: "deposit" | "withdrawal" | "user" | "security" | "system" | "trading"
  priority: "high" | "medium" | "low"
  title: string
  message: string
  time: string
  read: boolean
  actionRequired: boolean
  userId?: string
  amount?: number
  currency?: string
  transactionId?: string
  status?: "pending" | "approved" | "rejected" | "completed"
}

// Simulated real-time notifications
const generateNotifications = (): AdminNotification[] => [
  {
    id: "1",
    type: "deposit",
    priority: "high",
    title: "New Deposit Request",
    message: "User john.doe@email.com has requested a deposit of $2,500 USD",
    time: new Date(Date.now() - 5 * 60 * 1000).toISOString(), // 5 minutes ago
    read: false,
    actionRequired: true,
    userId: "user_123",
    amount: 2500,
    currency: "USD",
    transactionId: "TXN_001",
    status: "pending"
  },
  {
    id: "2",
    type: "withdrawal",
    priority: "high",
    title: "Withdrawal Request",
    message: "User sarah.smith@email.com wants to withdraw $1,200 USD",
    time: new Date(Date.now() - 15 * 60 * 1000).toISOString(), // 15 minutes ago
    read: false,
    actionRequired: true,
    userId: "user_456",
    amount: 1200,
    currency: "USD",
    transactionId: "TXN_002",
    status: "pending"
  },
  {
    id: "3",
    type: "user",
    priority: "medium",
    title: "New User Registration",
    message: "New user mike.wilson@email.com has completed KYC verification",
    time: new Date(Date.now() - 30 * 60 * 1000).toISOString(), // 30 minutes ago
    read: false,
    actionRequired: false,
    userId: "user_789"
  },
  {
    id: "4",
    type: "security",
    priority: "high",
    title: "Suspicious Activity Detected",
    message: "Multiple failed login attempts detected for user account",
    time: new Date(Date.now() - 45 * 60 * 1000).toISOString(), // 45 minutes ago
    read: false,
    actionRequired: true,
    userId: "user_101"
  },
  {
    id: "5",
    type: "deposit",
    priority: "medium",
    title: "Large Deposit Alert",
    message: "User crypto.trader@email.com deposited $50,000 USD",
    time: new Date(Date.now() - 60 * 60 * 1000).toISOString(), // 1 hour ago
    read: true,
    actionRequired: false,
    userId: "user_202",
    amount: 50000,
    currency: "USD",
    transactionId: "TXN_003",
    status: "completed"
  },
  {
    id: "6",
    type: "system",
    priority: "low",
    title: "System Maintenance",
    message: "Scheduled maintenance completed successfully",
    time: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), // 2 hours ago
    read: true,
    actionRequired: false
  },
  {
    id: "7",
    type: "trading",
    priority: "medium",
    title: "High Volume Trading",
    message: "Unusual trading volume detected in BTC/USD pair",
    time: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(), // 3 hours ago
    read: true,
    actionRequired: false
  },
  {
    id: "8",
    type: "withdrawal",
    priority: "high",
    title: "Large Withdrawal Request",
    message: "User vip.trader@email.com requests $25,000 USD withdrawal",
    time: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(), // 4 hours ago
    read: false,
    actionRequired: true,
    userId: "user_303",
    amount: 25000,
    currency: "USD",
    transactionId: "TXN_004",
    status: "pending"
  },
  {
    id: "9",
    type: "security",
    priority: "high",
    title: "Account Locked",
    message: "User account locked due to suspicious activity",
    time: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(), // 5 hours ago
    read: false,
    actionRequired: true,
    userId: "user_404"
  },
  {
    id: "10",
    type: "user",
    priority: "medium",
    title: "KYC Verification Pending",
    message: "User jane.doe@email.com KYC documents need review",
    time: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(), // 6 hours ago
    read: false,
    actionRequired: true,
    userId: "user_505"
  }
]

export default function AdminNotificationsPage() {
  const [notifications, setNotifications] = useState<AdminNotification[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [filterType, setFilterType] = useState("all")
  const [filterPriority, setFilterPriority] = useState("all")
  const [filterRead, setFilterRead] = useState("all")
  const [filterAction, setFilterAction] = useState("all")
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [selectedNotifications, setSelectedNotifications] = useState<string[]>([])
  const [showBulkActions, setShowBulkActions] = useState(false)
  const [autoRefresh, setAutoRefresh] = useState(true)
  const [notificationSound, setNotificationSound] = useState(true)
  const { toast } = useToast()
  const router = useRouter()

  // Initialize notifications
  useEffect(() => {
    setNotifications(generateNotifications())
  }, [])

  // Simulate real-time updates
  useEffect(() => {
    if (!autoRefresh) return

    const interval = setInterval(() => {
      const newNotification: AdminNotification = {
        id: `new_${Date.now()}`,
        type: ["deposit", "withdrawal", "user", "security"][Math.floor(Math.random() * 4)] as any,
        priority: ["high", "medium", "low"][Math.floor(Math.random() * 3)] as any,
        title: "New Activity Detected",
        message: "New user activity requires attention",
        time: new Date().toISOString(),
        read: false,
        actionRequired: Math.random() > 0.5,
        userId: `user_${Math.floor(Math.random() * 1000)}`,
        amount: Math.floor(Math.random() * 10000) + 100,
        currency: "USD",
        transactionId: `TXN_${Math.floor(Math.random() * 1000)}`,
        status: "pending"
      }
      
      setNotifications(prev => [newNotification, ...prev.slice(0, 19)]) // Keep max 20 notifications
      
      // Play notification sound for high priority notifications
      if (notificationSound && newNotification.priority === "high") {
        playNotificationSound()
      }
    }, 120000) // Changed from 30000ms to 120000ms (2 minutes)

    return () => clearInterval(interval)
  }, [autoRefresh, notificationSound])

  // Update bulk actions visibility
  useEffect(() => {
    setShowBulkActions(selectedNotifications.length > 0)
  }, [selectedNotifications])

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case "deposit":
        return <DollarSign className="h-5 w-5 text-green-400" />
      case "withdrawal":
        return <Wallet className="h-5 w-5 text-orange-400" />
      case "user":
        return <Users className="h-5 w-5 text-blue-400" />
      case "security":
        return <Shield className="h-5 w-5 text-red-400" />
      case "system":
        return <Settings className="h-5 w-5 text-purple-400" />
      case "trading":
        return <TrendingUp className="h-5 w-5 text-yellow-400" />
      default:
        return <Bell className="h-5 w-5 text-gray-400" />
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high":
        return "bg-red-500/20 text-red-400 border-red-500/30"
      case "medium":
        return "bg-yellow-500/20 text-yellow-400 border-yellow-500/30"
      case "low":
        return "bg-green-500/20 text-green-400 border-green-500/30"
      default:
        return "bg-gray-500/20 text-gray-400 border-gray-500/30"
    }
  }

  const getTypeColor = (type: string) => {
    switch (type) {
      case "deposit":
        return "border-l-green-500"
      case "withdrawal":
        return "border-l-orange-500"
      case "user":
        return "border-l-blue-500"
      case "security":
        return "border-l-red-500"
      case "system":
        return "border-l-purple-500"
      case "trading":
        return "border-l-yellow-500"
      default:
        return "border-l-gray-500"
    }
  }

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp)
    const now = new Date()
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60))

    if (diffInMinutes < 1) return "Just now"
    if (diffInMinutes < 60) return `${diffInMinutes} minutes ago`
    
    const diffInHours = Math.floor(diffInMinutes / 60)
    if (diffInHours < 24) return `${diffInHours} hours ago`
    
    const diffInDays = Math.floor(diffInHours / 24)
    return `${diffInDays} days ago`
  }

  const filteredNotifications = notifications.filter((notification) => {
    const matchesSearch = notification.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         notification.message.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesType = filterType === "all" || notification.type === filterType
    const matchesPriority = filterPriority === "all" || notification.priority === filterPriority
    const matchesRead = filterRead === "all" || 
                       (filterRead === "read" && notification.read) ||
                       (filterRead === "unread" && !notification.read)
    const matchesAction = filterAction === "all" || 
                         (filterAction === "action" && notification.actionRequired) ||
                         (filterAction === "no-action" && !notification.actionRequired)

    return matchesSearch && matchesType && matchesPriority && matchesRead && matchesAction
  })

  const handleSelectAll = () => {
    if (selectedNotifications.length === filteredNotifications.length) {
      setSelectedNotifications([])
    } else {
      setSelectedNotifications(filteredNotifications.map(n => n.id))
    }
  }

  const handleSelectNotification = (id: string) => {
    setSelectedNotifications(prev => 
      prev.includes(id) 
        ? prev.filter(n => n !== id)
        : [...prev, id]
    )
  }

  const bulkMarkAsRead = () => {
    setNotifications(prev => 
      prev.map(notification => 
        selectedNotifications.includes(notification.id) 
          ? { ...notification, read: true }
          : notification
      )
    )
    setSelectedNotifications([])
    toast({
      title: "Bulk action completed",
      description: `${selectedNotifications.length} notifications marked as read.`,
    })
  }

  const bulkDelete = () => {
    setNotifications(prev => prev.filter(notification => !selectedNotifications.includes(notification.id)))
    setSelectedNotifications([])
    toast({
      title: "Bulk action completed",
      description: `${selectedNotifications.length} notifications deleted.`,
    })
  }

  const exportNotifications = () => {
    const data = filteredNotifications.map(n => ({
      id: n.id,
      type: n.type,
      priority: n.priority,
      title: n.title,
      message: n.message,
      time: n.time,
      read: n.read,
      actionRequired: n.actionRequired,
      userId: n.userId,
      amount: n.amount,
      currency: n.currency,
      transactionId: n.transactionId,
      status: n.status
    }))

    const csv = [
      Object.keys(data[0]).join(','),
      ...data.map(row => Object.values(row).join(','))
    ].join('\n')

    const blob = new Blob([csv], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `notifications_${new Date().toISOString().split('T')[0]}.csv`
    a.click()
    window.URL.revokeObjectURL(url)

    toast({
      title: "Export completed",
      description: "Notifications exported to CSV file.",
    })
  }

  const unreadCount = notifications.filter(n => !n.read).length
  const actionRequiredCount = notifications.filter(n => n.actionRequired).length

  const playNotificationSound = () => {
    try {
      const audio = new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBSuBzvLZiTYIG2m98OScTgwOUarm7blmGgU7k9n1unEiBC13yO/eizEIHWq+8+OWT')
      audio.volume = 0.3
      audio.play()
    } catch (error) {
      console.log('Audio playback failed:', error)
    }
  }

  const refreshNotifications = () => {
    setIsRefreshing(true)
    setTimeout(() => {
      setNotifications(generateNotifications())
      setIsRefreshing(false)
      toast({
        title: "Notifications refreshed",
        description: "All notifications have been refreshed.",
      })
    }, 1000)
  }

  // Navigation functions for notification actions
  const handleNotificationClick = (notification: AdminNotification) => {
    // Mark as read when clicked
    if (!notification.read) {
      markAsRead(notification.id)
    }

    // Navigate based on notification type
    switch (notification.type) {
      case "deposit":
        router.push(`/admin/deposits?highlight=${notification.transactionId || notification.id}`)
        break
      case "withdrawal":
        router.push(`/admin/withdrawals?highlight=${notification.transactionId || notification.id}`)
        break
      case "user":
        router.push(`/admin/users?highlight=${notification.userId || notification.id}`)
        break
      case "security":
        router.push(`/admin/users?highlight=${notification.userId || notification.id}&tab=security`)
        break
      case "trading":
        router.push(`/admin/trades?highlight=${notification.transactionId || notification.id}`)
        break
      case "system":
        // System notifications don't have specific pages, just mark as read
        toast({
          title: "System Notification",
          description: notification.message,
        })
        break
      default:
        // Default to dashboard
        router.push("/admin/dashboard")
    }
  }

  const getNavigationUrl = (notification: AdminNotification) => {
    switch (notification.type) {
      case "deposit":
        return `/admin/deposits?highlight=${notification.transactionId || notification.id}`
      case "withdrawal":
        return `/admin/withdrawals?highlight=${notification.transactionId || notification.id}`
      case "user":
        return `/admin/users?highlight=${notification.userId || notification.id}`
      case "security":
        return `/admin/users?highlight=${notification.userId || notification.id}&tab=security`
      case "trading":
        return `/admin/trades?highlight=${notification.transactionId || notification.id}`
      default:
        return "/admin/dashboard"
    }
  }

  const canNavigate = (notification: AdminNotification) => {
    return notification.type !== "system" && notification.actionRequired
  }

  const markAsRead = (id: string) => {
    setNotifications(prev => 
      prev.map(notification => 
        notification.id === id 
          ? { ...notification, read: true }
          : notification
      )
    )
    toast({
      title: "Notification marked as read",
      description: "The notification has been marked as read.",
    })
  }

  const markAsUnread = (id: string) => {
    setNotifications(prev => 
      prev.map(notification => 
        notification.id === id 
          ? { ...notification, read: false }
          : notification
      )
    )
    toast({
      title: "Notification marked as unread",
      description: "The notification has been marked as unread.",
    })
  }

  const deleteNotification = (id: string) => {
    setNotifications(prev => prev.filter(notification => notification.id !== id))
    setSelectedNotifications(prev => prev.filter(selectedId => selectedId !== id))
    toast({
      title: "Notification deleted",
      description: "The notification has been deleted.",
    })
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      <AdminHeader />
      <main className="container mx-auto px-4 py-6">
        {/* Header */}
        <div className="mb-8">
          {/* Top row with back button and export */}
          <div className="flex justify-between items-center mb-4">
            <Link href="/admin/dashboard">
              <Button variant="ghost" size="sm" className="text-white hover:bg-white/10">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Dashboard
              </Button>
            </Link>
            <Button
              onClick={exportNotifications}
              className="bg-purple-600 hover:bg-purple-700"
            >
              Export Notifications
            </Button>
          </div>
          
          {/* Title and other action buttons */}
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-4xl font-bold text-white bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                Admin Notifications
              </h1>
              <p className="text-gray-400 mt-2">Monitor and manage all platform activities</p>
            </div>
            <div className="flex items-center space-x-4">
              <Button
                variant="outline"
                onClick={refreshNotifications}
                disabled={isRefreshing}
                className="border-white/20 text-gray-300 hover:text-white bg-white/10 hover:bg-white/20"
              >
                <RefreshCw className={`h-4 w-4 mr-2 ${isRefreshing ? 'animate-spin' : ''}`} />
                Refresh
              </Button>
              {/* <Button
                variant={autoRefresh ? "default" : "outline"}
                onClick={() => setAutoRefresh(!autoRefresh)}
                className={autoRefresh ? "bg-green-600 hover:bg-green-700" : "border-white/20 text-gray-300 hover:text-white bg-white/10 hover:bg-white/20"}
              >
                Auto Refresh {autoRefresh ? "ON" : "OFF"}
              </Button> */}
              {/* <Button
                variant={notificationSound ? "default" : "outline"}
                onClick={() => setNotificationSound(!notificationSound)}
                className={notificationSound ? "bg-blue-600 hover:bg-blue-700" : "border-white/20 text-gray-300 hover:text-white bg-white/10 hover:bg-white/20"}
              >
                Sound {notificationSound ? "ON" : "OFF"}
              </Button> */}
              <Button
                onClick={() => {
                  setSelectedNotifications([])
                  setShowBulkActions(false)
                }}
                className="bg-purple-600 hover:bg-purple-700"
              >
                Clear Selection
              </Button>
              <Button
                onClick={bulkMarkAsRead}
                className="bg-purple-600 hover:bg-purple-700"
              >
                Bulk Mark as Read
              </Button>
              <Button
                onClick={bulkDelete}
                className="bg-purple-600 hover:bg-purple-700"
              >
                Bulk Delete
              </Button>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card className="bg-white/5 border-white/10 backdrop-blur-sm">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-300">Total Notifications</p>
                  <p className="text-2xl font-bold text-white">{notifications.length}</p>
                </div>
                <Bell className="h-8 w-8 text-purple-400" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white/5 border-white/10 backdrop-blur-sm">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-300">Unread</p>
                  <p className="text-2xl font-bold text-yellow-400">{unreadCount}</p>
                </div>
                <EyeOff className="h-8 w-8 text-yellow-400" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white/5 border-white/10 backdrop-blur-sm">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-300">Action Required</p>
                  <p className="text-2xl font-bold text-red-400">{actionRequiredCount}</p>
                </div>
                <AlertCircle className="h-8 w-8 text-red-400" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white/5 border-white/10 backdrop-blur-sm">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-300">High Priority</p>
                  <p className="text-2xl font-bold text-red-400">
                    {notifications.filter(n => n.priority === "high").length}
                  </p>
                </div>
                <Zap className="h-8 w-8 text-red-400" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <Card className="bg-white/5 border-white/10 backdrop-blur-sm mb-6">
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
              <div>
                <Input
                  placeholder="Search notifications..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="bg-white/10 border-white/20 text-white placeholder:text-gray-400"
                />
              </div>
              <Select value={filterType} onValueChange={setFilterType}>
                <SelectTrigger className="bg-white/10 border-white/20 text-white">
                  <SelectValue placeholder="Type" />
                </SelectTrigger>
                <SelectContent className="bg-slate-800 border-white/10">
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="deposit">Deposits</SelectItem>
                  <SelectItem value="withdrawal">Withdrawals</SelectItem>
                  <SelectItem value="user">Users</SelectItem>
                  <SelectItem value="security">Security</SelectItem>
                  <SelectItem value="system">System</SelectItem>
                  <SelectItem value="trading">Trading</SelectItem>
                </SelectContent>
              </Select>
              <Select value={filterPriority} onValueChange={setFilterPriority}>
                <SelectTrigger className="bg-white/10 border-white/20 text-white">
                  <SelectValue placeholder="Priority" />
                </SelectTrigger>
                <SelectContent className="bg-slate-800 border-white/10">
                  <SelectItem value="all">All Priorities</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="low">Low</SelectItem>
                </SelectContent>
              </Select>
              <Select value={filterRead} onValueChange={setFilterRead}>
                <SelectTrigger className="bg-white/10 border-white/20 text-white">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent className="bg-slate-800 border-white/10">
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="unread">Unread</SelectItem>
                  <SelectItem value="read">Read</SelectItem>
                </SelectContent>
              </Select>
              <Select value={filterAction} onValueChange={setFilterAction}>
                <SelectTrigger className="bg-white/10 border-white/20 text-white">
                  <SelectValue placeholder="Action" />
                </SelectTrigger>
                <SelectContent className="bg-slate-800 border-white/10">
                  <SelectItem value="all">All</SelectItem>
                  <SelectItem value="action">Action Required</SelectItem>
                  <SelectItem value="no-action">No Action</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Notifications List */}
        <div className="space-y-4">
          {filteredNotifications.length === 0 ? (
            <Card className="bg-white/5 border-white/10 backdrop-blur-sm">
              <CardContent className="p-12 text-center">
                <Bell className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-white mb-2">No notifications found</h3>
                <p className="text-gray-400">Try adjusting your filters or search terms</p>
              </CardContent>
            </Card>
          ) : (
            filteredNotifications.map((notification) => (
              <Card 
                key={notification.id} 
                className={`bg-white/5 border-white/10 backdrop-blur-sm transition-all duration-200 hover:bg-white/10 cursor-pointer ${
                  !notification.read ? 'ring-2 ring-purple-500/50' : ''
                } ${canNavigate(notification) ? 'hover:ring-2 hover:ring-blue-500/50' : ''}`}
                onClick={() => handleNotificationClick(notification)}
              >
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start space-x-4 flex-1">
                      <div className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          checked={selectedNotifications.includes(notification.id)}
                          onChange={(e) => {
                            e.stopPropagation()
                            handleSelectNotification(notification.id)
                          }}
                          className="rounded border-white/20 bg-white/10 text-purple-600 focus:ring-purple-500"
                        />
                        <div className={`p-2 rounded-full ${getTypeColor(notification.type)}`}>
                          {getNotificationIcon(notification.type)}
                        </div>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center space-x-2 mb-2">
                          <h3 className={`text-lg font-semibold ${!notification.read ? 'text-white' : 'text-gray-300'}`}>
                            {notification.title}
                          </h3>
                          <Badge variant={notification.priority === "high" ? "destructive" : "secondary"} className={getPriorityColor(notification.priority)}>
                            {notification.priority}
                          </Badge>
                          {notification.actionRequired && (
                            <Badge variant="destructive" className="bg-red-600 text-white">
                              Action Required
                            </Badge>
                          )}
                          {!notification.read && (
                            <Badge variant="secondary" className="bg-purple-600 text-white">
                              New
                            </Badge>
                          )}
                          {canNavigate(notification) && (
                            <Badge variant="outline" className="border-blue-500/50 text-blue-400 bg-blue-500/10">
                              <ExternalLink className="w-3 h-3 mr-1" />
                              Click to View
                            </Badge>
                          )}
                        </div>
                        <p className="text-gray-400 mb-3">{notification.message}</p>
                        <div className="flex items-center space-x-4 text-sm text-gray-500">
                          <span>{formatTime(notification.time)}</span>
                          {notification.userId && (
                            <span>User: {notification.userId}</span>
                          )}
                          {notification.amount && (
                            <span>Amount: ${notification.amount.toLocaleString()} {notification.currency}</span>
                          )}
                          {notification.transactionId && (
                            <span>TX: {notification.transactionId}</span>
                          )}
                          {notification.status && (
                            <Badge variant="outline" className="border-white/20 text-white">
                              {notification.status}
                            </Badge>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2 ml-4">
                      {!notification.read && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation()
                            markAsRead(notification.id)
                          }}
                          className="text-gray-400 hover:text-white hover:bg-white/10"
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                      )}
                      {notification.read && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation()
                            markAsUnread(notification.id)
                          }}
                          className="text-gray-400 hover:text-white hover:bg-white/10"
                        >
                          <EyeOff className="h-4 w-4" />
                        </Button>
                      )}
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation()
                          deleteNotification(notification.id)
                        }}
                        className="text-red-400 hover:text-red-300 hover:bg-red-500/10"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </main>
    </div>
  )
} 