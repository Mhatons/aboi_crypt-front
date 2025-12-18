"use client"

import Link from "next/link"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Bell, CheckCircle, AlertCircle, Info, X, ExternalLink } from "lucide-react"

const notifications = [
  {
    id: "1",
    type: "success",
    title: "Trade Executed",
    message: "Your buy order for 0.5 BTC has been successfully executed at $42,500.00",
    time: "2 minutes ago",
    read: false,
  },
  {
    id: "2",
    type: "warning",
    title: "Deposit Pending",
    message: "Your deposit of $1,000 USD is pending admin approval. This usually takes 1-2 hours.",
    time: "1 hour ago",
    read: false,
  },
  {
    id: "3",
    type: "info",
    title: "Price Alert",
    message: "Bitcoin has reached your target price of $43,000. Consider reviewing your positions.",
    time: "3 hours ago",
    read: true,
  },
  {
    id: "4",
    type: "success",
    title: "Withdrawal Approved",
    message: "Your withdrawal request of $500 USD has been approved and processed.",
    time: "1 day ago",
    read: true,
  },
  {
    id: "5",
    type: "info",
    title: "Security Update",
    message: "We've updated our security protocols. Please review your account settings.",
    time: "2 days ago",
    read: true,
  },
]

export function NotificationPanel() {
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

  return (
    <Card className="bg-white/5 border-white/10 backdrop-blur-sm">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-white">Notifications</CardTitle>
            <CardDescription className="text-gray-300">Stay updated with your account activity</CardDescription>
          </div>
          <div className="flex items-center space-x-2">
            <Button variant="outline" size="sm" className="border-purple-500/50 text-purple-300 hover:bg-purple-500/20 hover:text-purple-200 hover:border-purple-400/70 bg-purple-500/10">
              Mark All Read
            </Button>
            <Link href="/notifications">
              <Button
                variant="outline"
                size="sm"
                className="border-purple-500/50 text-purple-300 hover:bg-purple-500/20 hover:text-purple-200 hover:border-purple-400/70 bg-purple-500/10"
              >
                <ExternalLink className="h-4 w-4 mr-2" />
                View All
              </Button>
            </Link>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {notifications.map((notification) => (
            <div
              key={notification.id}
              className={`p-4 bg-white/5 rounded-lg border-l-4 ${getNotificationColor(notification.type)} ${
                !notification.read ? "bg-white/10" : ""
              }`}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-start space-x-3">
                  {getNotificationIcon(notification.type)}
                  <div className="flex-1">
                    <div className="flex items-center space-x-2">
                      <h4 className="font-medium text-white">{notification.title}</h4>
                      {!notification.read && (
                        <Badge className="bg-purple-500/20 text-purple-400 border-purple-500/30 text-xs">New</Badge>
                      )}
                    </div>
                    <p className="text-sm text-gray-300 mt-1">{notification.message}</p>
                    <p className="text-xs text-gray-500 mt-2">{notification.time}</p>
                  </div>
                </div>
                <Button variant="outline" size="sm" className="border-red-500/50 text-red-300 hover:bg-red-500/20 hover:text-red-200 hover:border-red-400/70 bg-red-500/10">
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-4 pt-4 border-t border-white/10">
          <Link href="/notifications">
            <Button variant="ghost" className="w-full text-purple-400 hover:text-purple-300 hover:bg-purple-500/10">
              View All Notifications →
            </Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  )
}
