"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu"
import { Bell, DollarSign, Wallet, Users, Shield, TrendingUp, Settings } from "lucide-react"
import Link from "next/link"
import { useToast } from "@/hooks/use-toast"
import { webSocketClient } from "@/lib/websocket-client"

interface Notification {
  id: string
  type: "deposit" | "withdrawal" | "user" | "security" | "system" | "trading"
  title: string
  message: string
  time: string
  read: boolean
  priority: "high" | "medium" | "low"
}

export function AdminNotificationBell() {
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [unreadCount, setUnreadCount] = useState(0)
  const { toast } = useToast()

  // Real-time notifications via WebSocket
  useEffect(() => {
    const initializeNotifications = async () => {
      try {
        // Connect to WebSocket
        await webSocketClient.connect();
        webSocketClient.subscribeToAdminDeposits();
        
        // Listen for new deposits
        const unsubscribe = webSocketClient.onAdminDeposit((data) => {
          const deposit = data.deposit;
          const newNotification: Notification = {
            id: deposit._id || `deposit_${Date.now()}`,
            type: "deposit",
            title: "New Deposit Request",
            message: `${deposit.userId?.firstName || ''} ${deposit.userId?.lastName || ''} - ${deposit.amount} ${deposit.symbol}`,
            time: new Date().toISOString(),
            read: false,
            priority: "high"
          };

          setNotifications(prev => [newNotification, ...prev.slice(0, 9)]) // Keep max 10 notifications
          setUnreadCount(prev => prev + 1);

          // Show toast for new deposits
          toast({
            title: "New Deposit Request",
            description: newNotification.message,
          });
        });

        return () => {
          unsubscribe();
        };
      } catch (error) {
        console.error('Error initializing notifications:', error);
      }
    };

    const cleanup = initializeNotifications();
    return () => {
      cleanup.then(fn => fn && fn());
    };
  }, [toast])

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case "deposit":
        return <DollarSign className="h-4 w-4 text-green-400" />
      case "withdrawal":
        return <Wallet className="h-4 w-4 text-orange-400" />
      case "user":
        return <Users className="h-4 w-4 text-blue-400" />
      case "security":
        return <Shield className="h-4 w-4 text-red-400" />
      case "system":
        return <Settings className="h-4 w-4 text-purple-400" />
      case "trading":
        return <TrendingUp className="h-4 w-4 text-yellow-400" />
      default:
        return <Bell className="h-4 w-4 text-gray-400" />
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

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp)
    const now = new Date()
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60))

    if (diffInMinutes < 1) return "Just now"
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`
    
    const diffInHours = Math.floor(diffInMinutes / 60)
    if (diffInHours < 24) return `${diffInHours}h ago`
    
    const diffInDays = Math.floor(diffInHours / 24)
    return `${diffInDays}d ago`
  }

  const markAsRead = (id: string) => {
    setNotifications(prev => 
      prev.map(notification => 
        notification.id === id ? { ...notification, read: true } : notification
      )
    )
    setUnreadCount(prev => Math.max(0, prev - 1))
  }

  const markAllAsRead = () => {
    setNotifications(prev => prev.map(notification => ({ ...notification, read: true })))
    setUnreadCount(0)
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="text-white hover:bg-white/10 relative">
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && (
            <Badge className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-red-500 text-xs flex items-center justify-center">
              {unreadCount > 9 ? "9+" : unreadCount}
            </Badge>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-80 bg-slate-800 border-white/10" align="end" forceMount>
        <DropdownMenuLabel className="font-normal">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium leading-none text-white">Notifications</p>
              <p className="text-xs leading-none text-gray-400">{unreadCount} unread</p>
            </div>
            {unreadCount > 0 && (
              <Button
                size="sm"
                variant="ghost"
                onClick={markAllAsRead}
                className="text-xs text-purple-400 hover:text-purple-300"
              >
                Mark all read
              </Button>
            )}
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator className="bg-white/10" />
        
        {notifications.length === 0 ? (
          <div className="p-4 text-center">
            <p className="text-gray-400 text-sm">No notifications</p>
          </div>
        ) : (
          <div className="max-h-64 overflow-y-auto">
            {notifications.slice(0, 5).map((notification) => (
              <DropdownMenuItem
                key={notification.id}
                className="p-3 hover:bg-white/10 cursor-pointer"
                onClick={() => markAsRead(notification.id)}
              >
                <div className="flex items-start space-x-3 w-full">
                  <div className="flex-shrink-0 mt-0.5">
                    {getNotificationIcon(notification.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center space-x-2 mb-1">
                      <p className="text-sm font-medium text-white truncate">{notification.title}</p>
                      <Badge className={`text-xs ${getPriorityColor(notification.priority)}`}>
                        {notification.priority}
                      </Badge>
                      {!notification.read && (
                        <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
                      )}
                    </div>
                    <p className="text-xs text-gray-400 truncate">{notification.message}</p>
                    <p className="text-xs text-gray-500 mt-1">{formatTime(notification.time)}</p>
                  </div>
                </div>
              </DropdownMenuItem>
            ))}
          </div>
        )}
        
        <DropdownMenuSeparator className="bg-white/10" />
        <DropdownMenuItem asChild>
          <Link href="/admin/notifications" className="text-purple-400 hover:text-purple-300">
            View all notifications
          </Link>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
} 