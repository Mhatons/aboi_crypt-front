"use client"

import { useState, useRef, useEffect } from "react"
import { DashboardHeader } from "@/components/dashboard-header"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import {
  MessageCircle,
  Send,
  Search,
  Plus,
  Paperclip,
  MoreVertical,
  Clock,
  CheckCircle2,
  User,
  Shield,
} from "lucide-react"
import { useAuth } from "@/components/auth-provider"

interface Message {
  id: string
  conversationId: string
  senderId: string
  senderName: string
  senderRole: "user" | "admin" | "support"
  content: string
  timestamp: string
  type: "text" | "image" | "file"
  status: "sent" | "delivered" | "read"
  attachments?: Array<{
    id: string
    name: string
    type: string
    size: number
    url: string
  }>
}

interface Conversation {
  id: string
  participants: Array<{
    id: string
    name: string
    email: string
    role: "user" | "admin" | "support"
    avatar?: string
  }>
  subject: string
  lastMessage: Message
  unreadCount: number
  status: "open" | "closed" | "pending"
  priority: "low" | "medium" | "high" | "urgent"
  category: "general" | "technical" | "billing" | "security" | "trading"
  createdAt: string
  updatedAt: string
}

export default function MessagesPage() {
  const { user } = useAuth()
  const [conversations, setConversations] = useState<Conversation[]>([
    {
      id: "conv_001",
      participants: [
        {
          id: "user_123",
          name: "John Doe",
          email: "john@example.com",
          role: "user",
          avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=john",
        },
        {
          id: "admin_001",
          name: "Support Agent",
          email: "support@cryptotrade.com",
          role: "admin",
          avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=support",
        },
      ],
      subject: "Withdrawal Issue - Transaction Stuck",
      lastMessage: {
        id: "msg_001",
        conversationId: "conv_001",
        senderId: "user_123",
        senderName: "John Doe",
        senderRole: "user",
        content: "My withdrawal has been pending for 3 hours. Can you please check the status?",
        timestamp: "2024-01-20T15:30:00Z",
        type: "text",
        status: "read",
      },
      unreadCount: 2,
      status: "open",
      priority: "high",
      category: "technical",
      createdAt: "2024-01-20T10:00:00Z",
      updatedAt: "2024-01-20T15:30:00Z",
    },
    {
      id: "conv_002",
      participants: [
        {
          id: "user_456",
          name: "Jane Smith",
          email: "jane@example.com",
          role: "user",
          avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=jane",
        },
        {
          id: "admin_002",
          name: "Billing Support",
          email: "billing@cryptotrade.com",
          role: "admin",
          avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=billing",
        },
      ],
      subject: "Subscription Upgrade Question",
      lastMessage: {
        id: "msg_002",
        conversationId: "conv_002",
        senderId: "admin_002",
        senderName: "Billing Support",
        senderRole: "admin",
        content: "I've processed your upgrade to Pro plan. You should see the new features within 24 hours.",
        timestamp: "2024-01-20T14:15:00Z",
        type: "text",
        status: "delivered",
      },
      unreadCount: 0,
      status: "closed",
      priority: "medium",
      category: "billing",
      createdAt: "2024-01-19T16:00:00Z",
      updatedAt: "2024-01-20T14:15:00Z",
    },
  ])

  const [messages, setMessages] = useState<Message[]>([
    {
      id: "msg_001",
      conversationId: "conv_001",
      senderId: "user_123",
      senderName: "John Doe",
      senderRole: "user",
      content: "Hello, I'm having trouble with my withdrawal. It's been pending for several hours.",
      timestamp: "2024-01-20T10:00:00Z",
      type: "text",
      status: "read",
    },
    {
      id: "msg_002",
      conversationId: "conv_001",
      senderId: "admin_001",
      senderName: "Support Agent",
      senderRole: "admin",
      content: "Hi John, I'm looking into your withdrawal issue. Can you please provide the transaction ID?",
      timestamp: "2024-01-20T10:15:00Z",
      type: "text",
      status: "read",
    },
    {
      id: "msg_003",
      conversationId: "conv_001",
      senderId: "user_123",
      senderName: "John Doe",
      senderRole: "user",
      content: "The transaction ID is: TXN_ABC123456789",
      timestamp: "2024-01-20T10:20:00Z",
      type: "text",
      status: "read",
    },
    {
      id: "msg_004",
      conversationId: "conv_001",
      senderId: "admin_001",
      senderName: "Support Agent",
      senderRole: "admin",
      content:
        "Thank you. I can see the transaction is in our processing queue. It should be completed within the next hour. I'll keep you updated.",
      timestamp: "2024-01-20T10:25:00Z",
      type: "text",
      status: "read",
    },
    {
      id: "msg_005",
      conversationId: "conv_001",
      senderId: "user_123",
      senderName: "John Doe",
      senderRole: "user",
      content: "My withdrawal has been pending for 3 hours. Can you please check the status?",
      timestamp: "2024-01-20T15:30:00Z",
      type: "text",
      status: "read",
    },
  ])

  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(conversations[0])
  const [newMessage, setNewMessage] = useState("")
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [priorityFilter, setPriorityFilter] = useState("all")
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages, selectedConversation])

  const filteredConversations = conversations.filter((conv) => {
    const matchesSearch =
      searchTerm === "" ||
      conv.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
      conv.participants.some((p) => p.name.toLowerCase().includes(searchTerm.toLowerCase()))

    const matchesStatus = statusFilter === "all" || conv.status === statusFilter
    const matchesPriority = priorityFilter === "all" || conv.priority === priorityFilter

    return matchesSearch && matchesStatus && matchesPriority
  })

  const conversationMessages = messages.filter((msg) => msg.conversationId === selectedConversation?.id)

  const sendMessage = () => {
    if (!newMessage.trim() || !selectedConversation) return

    const message: Message = {
      id: `msg_${Date.now()}`,
      conversationId: selectedConversation.id,
      senderId: user?.id || "current_user",
      senderName: user?.name || "Current User",
      senderRole: user?.role || "user",
      content: newMessage,
      timestamp: new Date().toISOString(),
      type: "text",
      status: "sent",
    }

    setMessages([...messages, message])
    setNewMessage("")

    // Update conversation's last message
    setConversations(
      conversations.map((conv) =>
        conv.id === selectedConversation.id ? { ...conv, lastMessage: message, updatedAt: message.timestamp } : conv,
      ),
    )
  }

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case "urgent":
        return <Badge className="bg-red-600">Urgent</Badge>
      case "high":
        return <Badge className="bg-orange-600">High</Badge>
      case "medium":
        return <Badge className="bg-yellow-600">Medium</Badge>
      case "low":
        return <Badge className="bg-green-600">Low</Badge>
      default:
        return <Badge variant="outline">Unknown</Badge>
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "open":
        return <Badge className="bg-green-600">Open</Badge>
      case "closed":
        return <Badge className="bg-gray-600">Closed</Badge>
      case "pending":
        return <Badge className="bg-yellow-600">Pending</Badge>
      default:
        return <Badge variant="outline">Unknown</Badge>
    }
  }

  const getMessageStatusIcon = (status: string) => {
    switch (status) {
      case "sent":
        return <CheckCircle2 className="h-3 w-3 text-gray-400" />
      case "delivered":
        return <CheckCircle2 className="h-3 w-3 text-blue-400" />
      case "read":
        return <CheckCircle2 className="h-3 w-3 text-green-400" />
      default:
        return <Clock className="h-3 w-3 text-gray-400" />
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-purple-800 to-indigo-900">
      <DashboardHeader />

      <div className="p-6">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-white mb-2">Messages</h1>
          <p className="text-purple-200">Communicate with support and other users</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-200px)]">
          {/* Conversations List */}
          <Card className="bg-purple-800/30 border-purple-700 flex flex-col">
            <CardHeader className="pb-4">
              <div className="flex items-center justify-between">
                <CardTitle className="text-white">Conversations</CardTitle>
                <Dialog>
                  <DialogTrigger asChild>
                    <Button size="sm" className="bg-purple-600 hover:bg-purple-700">
                      <Plus className="h-4 w-4 mr-1" />
                      New
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="bg-purple-900 border-purple-700">
                    <DialogHeader>
                      <DialogTitle className="text-white">Start New Conversation</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <label className="text-sm text-purple-200">Subject</label>
                        <Input
                          placeholder="Enter conversation subject"
                          className="bg-purple-900/50 border-purple-600 text-white"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm text-purple-200">Category</label>
                        <Select>
                          <SelectTrigger className="bg-purple-900/50 border-purple-600 text-white">
                            <SelectValue placeholder="Select category" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="general">General</SelectItem>
                            <SelectItem value="technical">Technical</SelectItem>
                            <SelectItem value="billing">Billing</SelectItem>
                            <SelectItem value="security">Security</SelectItem>
                            <SelectItem value="trading">Trading</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm text-purple-200">Priority</label>
                        <Select>
                          <SelectTrigger className="bg-purple-900/50 border-purple-600 text-white">
                            <SelectValue placeholder="Select priority" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="low">Low</SelectItem>
                            <SelectItem value="medium">Medium</SelectItem>
                            <SelectItem value="high">High</SelectItem>
                            <SelectItem value="urgent">Urgent</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm text-purple-200">Message</label>
                        <Textarea
                          placeholder="Type your message..."
                          className="bg-purple-900/50 border-purple-600 text-white"
                          rows={4}
                        />
                      </div>
                      <Button className="w-full bg-purple-600 hover:bg-purple-700">Start Conversation</Button>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>

              {/* Search and Filters */}
              <div className="space-y-3">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-purple-400" />
                  <Input
                    placeholder="Search conversations..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 bg-purple-900/50 border-purple-600 text-white"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="bg-purple-900/50 border-purple-600 text-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Status</SelectItem>
                      <SelectItem value="open">Open</SelectItem>
                      <SelectItem value="closed">Closed</SelectItem>
                      <SelectItem value="pending">Pending</SelectItem>
                    </SelectContent>
                  </Select>
                  <Select value={priorityFilter} onValueChange={setPriorityFilter}>
                    <SelectTrigger className="bg-purple-900/50 border-purple-600 text-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Priority</SelectItem>
                      <SelectItem value="urgent">Urgent</SelectItem>
                      <SelectItem value="high">High</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="low">Low</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardHeader>

            <CardContent className="flex-1 overflow-y-auto">
              <div className="space-y-2">
                {filteredConversations.map((conversation) => (
                  <div
                    key={conversation.id}
                    onClick={() => setSelectedConversation(conversation)}
                    className={`p-3 rounded-lg cursor-pointer transition-colors ${
                      selectedConversation?.id === conversation.id
                        ? "bg-purple-600/50 border border-purple-500"
                        : "bg-purple-900/30 hover:bg-purple-800/50"
                    }`}
                  >
                    <div className="flex items-start space-x-3">
                      <Avatar className="h-10 w-10">
                        <AvatarImage
                          src={conversation.participants.find((p) => p.role === "user")?.avatar || "/placeholder.svg"}
                        />
                        <AvatarFallback className="bg-purple-600">
                          {conversation.participants.find((p) => p.role === "user")?.name.charAt(0)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-1">
                          <h4 className="text-sm font-medium text-white truncate">{conversation.subject}</h4>
                          {conversation.unreadCount > 0 && (
                            <Badge className="bg-red-600 text-xs">{conversation.unreadCount}</Badge>
                          )}
                        </div>
                        <p className="text-xs text-purple-300 truncate">{conversation.lastMessage.content}</p>
                        <div className="flex items-center justify-between mt-2">
                          <div className="flex items-center space-x-2">
                            {getStatusBadge(conversation.status)}
                            {getPriorityBadge(conversation.priority)}
                          </div>
                          <span className="text-xs text-purple-400">
                            {new Date(conversation.updatedAt).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Chat Area */}
          <div className="lg:col-span-2 flex flex-col">
            {selectedConversation ? (
              <>
                {/* Chat Header */}
                <Card className="bg-purple-800/30 border-purple-700 mb-4">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <Avatar className="h-10 w-10">
                          <AvatarImage
                            src={
                              selectedConversation.participants.find((p) => p.role === "user")?.avatar ||
                              "/placeholder.svg"
                            }
                          />
                          <AvatarFallback className="bg-purple-600">
                            {selectedConversation.participants.find((p) => p.role === "user")?.name.charAt(0)}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <h3 className="font-medium text-white">{selectedConversation.subject}</h3>
                          <div className="flex items-center space-x-2 text-sm text-purple-300">
                            <span>{selectedConversation.participants.map((p) => p.name).join(", ")}</span>
                            <span>•</span>
                            <span className="capitalize">{selectedConversation.category}</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        {getStatusBadge(selectedConversation.status)}
                        {getPriorityBadge(selectedConversation.priority)}
                        <Button
                          size="sm"
                          variant="outline"
                          className="border-purple-600 text-purple-200 bg-transparent"
                        >
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Messages */}
                <Card className="bg-purple-800/30 border-purple-700 flex-1 flex flex-col">
                  <CardContent className="flex-1 overflow-y-auto p-4">
                    <div className="space-y-4">
                      {conversationMessages.map((message) => {
                        const isCurrentUser = message.senderId === user?.id
                        const participant = selectedConversation.participants.find((p) => p.id === message.senderId)

                        return (
                          <div key={message.id} className={`flex ${isCurrentUser ? "justify-end" : "justify-start"}`}>
                            <div
                              className={`flex items-start space-x-2 max-w-[70%] ${isCurrentUser ? "flex-row-reverse space-x-reverse" : ""}`}
                            >
                              <Avatar className="h-8 w-8">
                                <AvatarImage src={participant?.avatar || "/placeholder.svg"} />
                                <AvatarFallback
                                  className={`text-xs ${participant?.role === "admin" ? "bg-red-600" : "bg-purple-600"}`}
                                >
                                  {participant?.role === "admin" ? (
                                    <Shield className="h-4 w-4" />
                                  ) : (
                                    <User className="h-4 w-4" />
                                  )}
                                </AvatarFallback>
                              </Avatar>
                              <div
                                className={`rounded-lg p-3 ${
                                  isCurrentUser
                                    ? "bg-purple-600 text-white"
                                    : participant?.role === "admin"
                                      ? "bg-blue-900/50 text-white border border-blue-700"
                                      : "bg-purple-900/50 text-white"
                                }`}
                              >
                                <div className="flex items-center space-x-2 mb-1">
                                  <span className="text-xs font-medium">{message.senderName}</span>
                                  {participant?.role === "admin" && <Badge className="bg-red-600 text-xs">Admin</Badge>}
                                </div>
                                <p className="text-sm">{message.content}</p>
                                <div className="flex items-center justify-between mt-2">
                                  <span className="text-xs opacity-70">
                                    {new Date(message.timestamp).toLocaleTimeString()}
                                  </span>
                                  {isCurrentUser && getMessageStatusIcon(message.status)}
                                </div>
                              </div>
                            </div>
                          </div>
                        )
                      })}
                      <div ref={messagesEndRef} />
                    </div>
                  </CardContent>

                  {/* Message Input */}
                  <div className="p-4 border-t border-purple-700">
                    <div className="flex items-center space-x-2">
                      <Button size="sm" variant="outline" className="border-purple-600 text-purple-200 bg-transparent">
                        <Paperclip className="h-4 w-4" />
                      </Button>
                      <Input
                        placeholder="Type your message..."
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        onKeyPress={(e) => e.key === "Enter" && sendMessage()}
                        className="flex-1 bg-purple-900/50 border-purple-600 text-white"
                      />
                      <Button
                        onClick={sendMessage}
                        disabled={!newMessage.trim()}
                        className="bg-purple-600 hover:bg-purple-700"
                      >
                        <Send className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </Card>
              </>
            ) : (
              <Card className="bg-purple-800/30 border-purple-700 flex-1 flex items-center justify-center">
                <div className="text-center">
                  <MessageCircle className="h-16 w-16 text-purple-400 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-white mb-2">Select a Conversation</h3>
                  <p className="text-purple-300">Choose a conversation from the list to start messaging</p>
                </div>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
