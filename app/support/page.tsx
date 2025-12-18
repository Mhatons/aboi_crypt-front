"use client"

import { useState, useRef, useEffect } from "react"
import { DashboardHeader } from "@/components/dashboard-header"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  MessageCircle,
  Bot,
  Send,
  Search,
  FileText,
  Phone,
  Mail,
  Clock,
  CheckCircle,
  ArrowRight,
  Star,
  ThumbsUp,
  ThumbsDown,
  Plus,
} from "lucide-react"
import { useAuth } from "@/components/auth-provider"

interface ChatMessage {
  id: string
  sender: "user" | "admin" | "ai"
  content: string
  timestamp: string
  type: "text" | "image" | "file"
  status?: "sent" | "delivered" | "read"
}

interface SupportTicket {
  id: string
  subject: string
  category: string
  priority: "low" | "medium" | "high" | "urgent"
  status: "open" | "in_progress" | "resolved" | "closed"
  createdAt: string
  lastUpdate: string
}

interface GuideStep {
  id: string
  title: string
  description: string
  image?: string
  video?: string
  completed?: boolean
}

interface Guide {
  id: string
  title: string
  description: string
  category: string
  difficulty: "beginner" | "intermediate" | "advanced"
  estimatedTime: string
  steps: GuideStep[]
  tags: string[]
}

export default function SupportPage() {
  const { user } = useAuth()
  const [liveChatMessages, setLiveChatMessages] = useState<ChatMessage[]>([
    {
      id: "1",
      sender: "admin",
      content: "Hello! I'm Sarah from CryptoTrade Pro support. How can I help you today?",
      timestamp: new Date().toISOString(),
      type: "text",
      status: "read",
    },
  ])

  const [aiChatMessages, setAiChatMessages] = useState<ChatMessage[]>([
    {
      id: "1",
      sender: "ai",
      content:
        "Hi! I'm your AI assistant. I can help you with common questions about trading, deposits, withdrawals, and account settings. What would you like to know?",
      timestamp: new Date().toISOString(),
      type: "text",
    },
  ])

  const [liveChatInput, setLiveChatInput] = useState("")
  const [aiChatInput, setAiChatInput] = useState("")
  const [isLiveChatConnected, setIsLiveChatConnected] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const liveChatEndRef = useRef<HTMLDivElement>(null)
  const aiChatEndRef = useRef<HTMLDivElement>(null)

  const guides: Guide[] = [
    {
      id: "guide_001",
      title: "How to Make Your First Trade",
      description: "Step-by-step guide to executing your first cryptocurrency trade",
      category: "Trading",
      difficulty: "beginner",
      estimatedTime: "10 minutes",
      tags: ["trading", "beginner", "buy", "sell"],
      steps: [
        {
          id: "step_1",
          title: "Navigate to Trading Page",
          description: "Click on 'Trade' in the main navigation menu to access the trading interface.",
        },
        {
          id: "step_2",
          title: "Select Trading Pair",
          description: "Choose the cryptocurrency pair you want to trade (e.g., BTC/USD, ETH/USD).",
        },
        {
          id: "step_3",
          title: "Choose Order Type",
          description: "Select between Market Order (instant) or Limit Order (set your price).",
        },
        {
          id: "step_4",
          title: "Enter Amount",
          description: "Specify how much you want to buy or sell.",
        },
        {
          id: "step_5",
          title: "Review and Confirm",
          description: "Double-check your order details and click 'Buy' or 'Sell' to execute.",
        },
      ],
    },
    {
      id: "guide_002",
      title: "How to Deposit Funds",
      description: "Learn how to add funds to your CryptoTrade Pro account",
      category: "Deposits",
      difficulty: "beginner",
      estimatedTime: "5 minutes",
      tags: ["deposit", "funding", "bank", "crypto"],
      steps: [
        {
          id: "step_1",
          title: "Go to Deposit Page",
          description: "Click on 'Deposit' in the navigation menu.",
        },
        {
          id: "step_2",
          title: "Choose Deposit Method",
          description: "Select between Bank Transfer, Credit Card, or Cryptocurrency deposit.",
        },
        {
          id: "step_3",
          title: "Enter Amount",
          description: "Specify the amount you want to deposit.",
        },
        {
          id: "step_4",
          title: "Complete Payment",
          description: "Follow the payment instructions for your chosen method.",
        },
        {
          id: "step_5",
          title: "Wait for Confirmation",
          description: "Your deposit will be processed and added to your account balance.",
        },
      ],
    },
    {
      id: "guide_003",
      title: "How to Withdraw Funds",
      description: "Step-by-step guide to withdrawing your funds safely",
      category: "Withdrawals",
      difficulty: "beginner",
      estimatedTime: "8 minutes",
      tags: ["withdrawal", "bank", "crypto", "security"],
      steps: [
        {
          id: "step_1",
          title: "Navigate to Withdraw Page",
          description: "Click on 'Withdraw' in the main navigation.",
        },
        {
          id: "step_2",
          title: "Select Withdrawal Method",
          description: "Choose between Bank Transfer or Cryptocurrency withdrawal.",
        },
        {
          id: "step_3",
          title: "Enter Withdrawal Details",
          description: "Provide the destination address or bank account details.",
        },
        {
          id: "step_4",
          title: "Verify with 2FA",
          description: "Complete two-factor authentication for security.",
        },
        {
          id: "step_5",
          title: "Confirm Withdrawal",
          description: "Review details and confirm your withdrawal request.",
        },
      ],
    },
    {
      id: "guide_004",
      title: "Setting Up Two-Factor Authentication",
      description: "Secure your account with 2FA protection",
      category: "Security",
      difficulty: "intermediate",
      estimatedTime: "15 minutes",
      tags: ["security", "2fa", "authentication", "protection"],
      steps: [
        {
          id: "step_1",
          title: "Go to Security Settings",
          description: "Navigate to Settings > Security in your account.",
        },
        {
          id: "step_2",
          title: "Download Authenticator App",
          description: "Install Google Authenticator or Authy on your mobile device.",
        },
        {
          id: "step_3",
          title: "Scan QR Code",
          description: "Use your authenticator app to scan the QR code displayed.",
        },
        {
          id: "step_4",
          title: "Enter Verification Code",
          description: "Input the 6-digit code from your authenticator app.",
        },
        {
          id: "step_5",
          title: "Save Backup Codes",
          description: "Download and securely store your backup recovery codes.",
        },
      ],
    },
    {
      id: "guide_005",
      title: "Understanding Trading Charts",
      description: "Learn how to read and analyze cryptocurrency trading charts",
      category: "Trading",
      difficulty: "intermediate",
      estimatedTime: "20 minutes",
      tags: ["charts", "analysis", "trading", "technical"],
      steps: [
        {
          id: "step_1",
          title: "Chart Basics",
          description: "Understand candlesticks, time frames, and price movements.",
        },
        {
          id: "step_2",
          title: "Technical Indicators",
          description: "Learn about moving averages, RSI, and MACD indicators.",
        },
        {
          id: "step_3",
          title: "Support and Resistance",
          description: "Identify key price levels that act as support or resistance.",
        },
        {
          id: "step_4",
          title: "Volume Analysis",
          description: "Understand how trading volume affects price movements.",
        },
        {
          id: "step_5",
          title: "Practice Analysis",
          description: "Apply your knowledge to analyze real market data.",
        },
      ],
    },
  ]

  const faqs = [
    {
      question: "How long does it take to verify my account?",
      answer:
        "Account verification typically takes 24-48 hours during business days. You'll receive an email notification once your verification is complete.",
    },
    {
      question: "What are the trading fees?",
      answer:
        "Our trading fees start at 0.1% for makers and 0.15% for takers. Fees decrease based on your 30-day trading volume and VIP level.",
    },
    {
      question: "How do I reset my password?",
      answer:
        "Click 'Forgot Password' on the login page, enter your email address, and follow the instructions in the reset email we send you.",
    },
    {
      question: "What cryptocurrencies can I trade?",
      answer:
        "We support over 100 cryptocurrencies including Bitcoin, Ethereum, Litecoin, and many altcoins. Check our trading page for the full list.",
    },
    {
      question: "Is my money safe on CryptoTrade Pro?",
      answer:
        "Yes, we use industry-leading security measures including cold storage, multi-signature wallets, and regular security audits to protect your funds.",
    },
    {
      question: "How do I contact customer support?",
      answer:
        "You can reach us through live chat, email at support@cryptotrade.com, or by creating a support ticket in your account dashboard.",
    },
  ]

  const tickets: SupportTicket[] = [
    {
      id: "TICKET-001",
      subject: "Withdrawal not received",
      category: "Financial",
      priority: "high",
      status: "in_progress",
      createdAt: "2024-01-20T10:00:00Z",
      lastUpdate: "2024-01-20T14:30:00Z",
    },
    {
      id: "TICKET-002",
      subject: "2FA setup issue",
      category: "Security",
      priority: "medium",
      status: "resolved",
      createdAt: "2024-01-19T15:30:00Z",
      lastUpdate: "2024-01-19T16:45:00Z",
    },
  ]

  const sendLiveMessage = () => {
    if (!liveChatInput.trim()) return

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      sender: "user",
      content: liveChatInput,
      timestamp: new Date().toISOString(),
      type: "text",
      status: "sent",
    }

    setLiveChatMessages([...liveChatMessages, userMessage])
    setLiveChatInput("")

    // Simulate admin response
    setTimeout(() => {
      const adminResponse: ChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: "admin",
        content: "Thank you for your message. I'm looking into this for you and will have an answer shortly.",
        timestamp: new Date().toISOString(),
        type: "text",
        status: "read",
      }
      setLiveChatMessages((prev) => [...prev, adminResponse])
    }, 2000)
  }

  const sendAiMessage = () => {
    if (!aiChatInput.trim()) return

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      sender: "user",
      content: aiChatInput,
      timestamp: new Date().toISOString(),
      type: "text",
    }

    setAiChatMessages([...aiChatMessages, userMessage])
    const userInput = aiChatInput
    setAiChatInput("")

    // Simulate AI response
    setTimeout(() => {
      let aiResponse = "I understand you're asking about: " + userInput + ". "

      if (userInput.toLowerCase().includes("deposit")) {
        aiResponse =
          "To make a deposit, go to the Deposit page and choose your preferred method (bank transfer, credit card, or crypto). The minimum deposit is $10 and funds typically arrive within 1-24 hours depending on the method."
      } else if (userInput.toLowerCase().includes("withdraw")) {
        aiResponse =
          "For withdrawals, visit the Withdraw page, select your method, and enter the amount. Withdrawals require 2FA verification and typically process within 1-3 business days."
      } else if (
        userInput.toLowerCase().includes("trade") ||
        userInput.toLowerCase().includes("buy") ||
        userInput.toLowerCase().includes("sell")
      ) {
        aiResponse =
          "To start trading, go to the Trade page, select your trading pair, choose between market or limit orders, enter your amount, and confirm. Always review your order details before executing."
      } else if (userInput.toLowerCase().includes("fee")) {
        aiResponse =
          "Our trading fees start at 0.1% for makers and 0.15% for takers. Deposit fees vary by method (bank transfers are free, credit cards have a 3.5% fee). Withdrawal fees depend on the cryptocurrency or method used."
      } else if (userInput.toLowerCase().includes("security") || userInput.toLowerCase().includes("2fa")) {
        aiResponse =
          "For account security, enable 2FA in Settings > Security. We also recommend using a strong password, enabling email notifications, and never sharing your login credentials."
      } else {
        aiResponse +=
          "Could you provide more specific details so I can give you a more targeted answer? You can also check our guides section for step-by-step instructions."
      }

      const aiMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: "ai",
        content: aiResponse,
        timestamp: new Date().toISOString(),
        type: "text",
      }
      setAiChatMessages((prev) => [...prev, aiMessage])
    }, 1500)
  }

  const connectLiveChat = () => {
    setIsLiveChatConnected(true)
    const connectMessage: ChatMessage = {
      id: Date.now().toString(),
      sender: "admin",
      content: "You're now connected to live support. How can I help you today?",
      timestamp: new Date().toISOString(),
      type: "text",
      status: "read",
    }
    setLiveChatMessages([...liveChatMessages, connectMessage])
  }

  const filteredGuides = guides.filter(
    (guide) =>
      searchTerm === "" ||
      guide.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      guide.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      guide.tags.some((tag) => tag.toLowerCase().includes(searchTerm.toLowerCase())),
  )

  useEffect(() => {
    liveChatEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [liveChatMessages])

  useEffect(() => {
    aiChatEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [aiChatMessages])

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
        return <Badge className="bg-blue-600">Open</Badge>
      case "in_progress":
        return <Badge className="bg-yellow-600">In Progress</Badge>
      case "resolved":
        return <Badge className="bg-green-600">Resolved</Badge>
      case "closed":
        return <Badge className="bg-gray-600">Closed</Badge>
      default:
        return <Badge variant="outline">Unknown</Badge>
    }
  }

  const getDifficultyBadge = (difficulty: string) => {
    switch (difficulty) {
      case "beginner":
        return <Badge className="bg-green-600">Beginner</Badge>
      case "intermediate":
        return <Badge className="bg-yellow-600">Intermediate</Badge>
      case "advanced":
        return <Badge className="bg-red-600">Advanced</Badge>
      default:
        return <Badge variant="outline">Unknown</Badge>
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-purple-800 to-indigo-900">
      <DashboardHeader />

      <div className="p-6">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">Support Center</h1>
          <p className="text-purple-200">Get help with your CryptoTrade Pro account and trading</p>
        </div>

        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="bg-purple-800/30 border-purple-700">
            <TabsTrigger value="overview" className="data-[state=active]:bg-purple-600">
              Overview
            </TabsTrigger>
            <TabsTrigger value="live-chat" className="data-[state=active]:bg-purple-600">
              Live Chat
            </TabsTrigger>
            <TabsTrigger value="ai-chat" className="data-[state=active]:bg-purple-600">
              AI Assistant
            </TabsTrigger>
            <TabsTrigger value="guides" className="data-[state=active]:bg-purple-600">
              Guides
            </TabsTrigger>
            <TabsTrigger value="faq" className="data-[state=active]:bg-purple-600">
              FAQ
            </TabsTrigger>
            <TabsTrigger value="tickets" className="data-[state=active]:bg-purple-600">
              My Tickets
            </TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Quick Actions */}
              <Card className="bg-purple-800/30 border-purple-700">
                <CardHeader>
                  <CardTitle className="text-white">Quick Actions</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Button className="w-full justify-start bg-purple-600 hover:bg-purple-700" onClick={connectLiveChat}>
                    <MessageCircle className="mr-2 h-4 w-4" />
                    Start Live Chat
                  </Button>
                  <Button className="w-full justify-start bg-blue-600 hover:bg-blue-700">
                    <Bot className="mr-2 h-4 w-4" />
                    Ask AI Assistant
                  </Button>
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button className="w-full justify-start bg-green-600 hover:bg-green-700">
                        <FileText className="mr-2 h-4 w-4" />
                        Create Support Ticket
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="bg-purple-900 border-purple-700">
                      <DialogHeader>
                        <DialogTitle className="text-white">Create Support Ticket</DialogTitle>
                      </DialogHeader>
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <label className="text-sm text-purple-200">Subject</label>
                          <Input
                            placeholder="Brief description of your issue"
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
                              <SelectItem value="technical">Technical Issue</SelectItem>
                              <SelectItem value="billing">Billing</SelectItem>
                              <SelectItem value="security">Security</SelectItem>
                              <SelectItem value="trading">Trading</SelectItem>
                              <SelectItem value="account">Account</SelectItem>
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
                          <label className="text-sm text-purple-200">Description</label>
                          <Textarea
                            placeholder="Please provide detailed information about your issue..."
                            className="bg-purple-900/50 border-purple-600 text-white"
                            rows={4}
                          />
                        </div>
                        <Button className="w-full bg-purple-600 hover:bg-purple-700">Create Ticket</Button>
                      </div>
                    </DialogContent>
                  </Dialog>
                  <Button className="w-full justify-start bg-transparent" variant="outline">
                    <Phone className="mr-2 h-4 w-4" />
                    Schedule Call
                  </Button>
                </CardContent>
              </Card>

              {/* Contact Information */}
              <Card className="bg-purple-800/30 border-purple-700">
                <CardHeader>
                  <CardTitle className="text-white">Contact Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center space-x-3">
                    <Mail className="h-5 w-5 text-purple-400" />
                    <div>
                      <div className="text-white font-medium">Email Support</div>
                      <div className="text-sm text-purple-300">support@cryptotrade.com</div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <Phone className="h-5 w-5 text-purple-400" />
                    <div>
                      <div className="text-white font-medium">Phone Support</div>
                      <div className="text-sm text-purple-300">+1 (555) 123-4567</div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <Clock className="h-5 w-5 text-purple-400" />
                    <div>
                      <div className="text-white font-medium">Business Hours</div>
                      <div className="text-sm text-purple-300">24/7 Live Chat</div>
                      <div className="text-sm text-purple-300">Mon-Fri 9AM-6PM EST (Phone)</div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Popular Guides */}
              <Card className="bg-purple-800/30 border-purple-700">
                <CardHeader>
                  <CardTitle className="text-white">Popular Guides</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {guides.slice(0, 4).map((guide) => (
                    <div key={guide.id} className="flex items-center justify-between p-2 bg-purple-900/30 rounded">
                      <div className="flex-1">
                        <div className="text-sm font-medium text-white">{guide.title}</div>
                        <div className="text-xs text-purple-300">{guide.estimatedTime}</div>
                      </div>
                      <ArrowRight className="h-4 w-4 text-purple-400" />
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Live Chat Tab */}
          <TabsContent value="live-chat">
            <Card className="bg-purple-800/30 border-purple-700 h-[600px] flex flex-col">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-white flex items-center space-x-2">
                    <MessageCircle className="h-5 w-5" />
                    <span>Live Chat Support</span>
                  </CardTitle>
                  <div className="flex items-center space-x-2">
                    <div className={`h-2 w-2 rounded-full ${isLiveChatConnected ? "bg-green-400" : "bg-yellow-400"}`} />
                    <span className="text-sm text-purple-200">
                      {isLiveChatConnected ? "Connected" : "Connecting..."}
                    </span>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="flex-1 flex flex-col">
                <div className="flex-1 overflow-y-auto mb-4 space-y-4">
                  {liveChatMessages.map((message) => (
                    <div
                      key={message.id}
                      className={`flex ${message.sender === "user" ? "justify-end" : "justify-start"}`}
                    >
                      <div
                        className={`flex items-start space-x-2 max-w-[70%] ${message.sender === "user" ? "flex-row-reverse space-x-reverse" : ""}`}
                      >
                        <Avatar className="h-8 w-8">
                          <AvatarFallback className={message.sender === "admin" ? "bg-blue-600" : "bg-purple-600"}>
                            {message.sender === "admin" ? "S" : user?.name?.charAt(0) || "U"}
                          </AvatarFallback>
                        </Avatar>
                        <div
                          className={`rounded-lg p-3 ${
                            message.sender === "user"
                              ? "bg-purple-600 text-white"
                              : "bg-blue-900/50 text-white border border-blue-700"
                          }`}
                        >
                          <p className="text-sm">{message.content}</p>
                          <div className="flex items-center justify-between mt-1">
                            <span className="text-xs opacity-70">
                              {new Date(message.timestamp).toLocaleTimeString()}
                            </span>
                            {message.sender === "user" && message.status && (
                              <CheckCircle className="h-3 w-3 text-green-400" />
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                  <div ref={liveChatEndRef} />
                </div>

                {!isLiveChatConnected && (
                  <div className="text-center mb-4">
                    <Button onClick={connectLiveChat} className="bg-green-600 hover:bg-green-700">
                      Connect to Live Support
                    </Button>
                  </div>
                )}

                <div className="flex items-center space-x-2">
                  <Input
                    placeholder="Type your message..."
                    value={liveChatInput}
                    onChange={(e) => setLiveChatInput(e.target.value)}
                    onKeyPress={(e) => e.key === "Enter" && sendLiveMessage()}
                    className="flex-1 bg-purple-900/50 border-purple-600 text-white"
                    disabled={!isLiveChatConnected}
                  />
                  <Button
                    onClick={sendLiveMessage}
                    disabled={!liveChatInput.trim() || !isLiveChatConnected}
                    className="bg-purple-600 hover:bg-purple-700"
                  >
                    <Send className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* AI Chat Tab */}
          <TabsContent value="ai-chat">
            <Card className="bg-purple-800/30 border-purple-700 h-[600px] flex flex-col">
              <CardHeader>
                <CardTitle className="text-white flex items-center space-x-2">
                  <Bot className="h-5 w-5" />
                  <span>AI Assistant</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="flex-1 flex flex-col">
                <div className="flex-1 overflow-y-auto mb-4 space-y-4">
                  {aiChatMessages.map((message) => (
                    <div
                      key={message.id}
                      className={`flex ${message.sender === "user" ? "justify-end" : "justify-start"}`}
                    >
                      <div
                        className={`flex items-start space-x-2 max-w-[70%] ${message.sender === "user" ? "flex-row-reverse space-x-reverse" : ""}`}
                      >
                        <Avatar className="h-8 w-8">
                          <AvatarFallback className={message.sender === "ai" ? "bg-green-600" : "bg-purple-600"}>
                            {message.sender === "ai" ? <Bot className="h-4 w-4" /> : user?.name?.charAt(0) || "U"}
                          </AvatarFallback>
                        </Avatar>
                        <div
                          className={`rounded-lg p-3 ${
                            message.sender === "user"
                              ? "bg-purple-600 text-white"
                              : "bg-green-900/50 text-white border border-green-700"
                          }`}
                        >
                          <p className="text-sm">{message.content}</p>
                          <span className="text-xs opacity-70">{new Date(message.timestamp).toLocaleTimeString()}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                  <div ref={aiChatEndRef} />
                </div>

                <div className="mb-4">
                  <div className="text-sm text-purple-300 mb-2">Quick questions:</div>
                  <div className="flex flex-wrap gap-2">
                    {[
                      "How to deposit funds?",
                      "What are the trading fees?",
                      "How to enable 2FA?",
                      "Withdrawal process?",
                    ].map((question) => (
                      <Button
                        key={question}
                        size="sm"
                        variant="outline"
                        onClick={() => setAiChatInput(question)}
                        className="border-purple-600 text-purple-200 bg-transparent text-xs"
                      >
                        {question}
                      </Button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <Input
                    placeholder="Ask me anything about CryptoTrade Pro..."
                    value={aiChatInput}
                    onChange={(e) => setAiChatInput(e.target.value)}
                    onKeyPress={(e) => e.key === "Enter" && sendAiMessage()}
                    className="flex-1 bg-purple-900/50 border-purple-600 text-white"
                  />
                  <Button
                    onClick={sendAiMessage}
                    disabled={!aiChatInput.trim()}
                    className="bg-green-600 hover:bg-green-700"
                  >
                    <Send className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Guides Tab */}
          <TabsContent value="guides">
            <div className="space-y-6">
              {/* Search */}
              <Card className="bg-purple-800/30 border-purple-700">
                <CardContent className="p-4">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-purple-400" />
                    <Input
                      placeholder="Search guides..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10 bg-purple-900/50 border-purple-600 text-white"
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Guides Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredGuides.map((guide) => (
                  <Card key={guide.id} className="bg-purple-800/30 border-purple-700">
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <CardTitle className="text-white text-lg mb-2">{guide.title}</CardTitle>
                          <p className="text-purple-300 text-sm">{guide.description}</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2 mt-3">
                        {getDifficultyBadge(guide.difficulty)}
                        <Badge variant="outline" className="text-xs">
                          {guide.category}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center space-x-2 text-sm text-purple-300">
                          <Clock className="h-4 w-4" />
                          <span>{guide.estimatedTime}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Star className="h-4 w-4 text-yellow-400 fill-current" />
                          <span className="text-sm text-purple-300">4.8</span>
                        </div>
                      </div>

                      <Dialog>
                        <DialogTrigger asChild>
                          <Button className="w-full bg-purple-600 hover:bg-purple-700">Start Guide</Button>
                        </DialogTrigger>
                        <DialogContent className="bg-purple-900 border-purple-700 max-w-4xl max-h-[80vh] overflow-y-auto">
                          <DialogHeader>
                            <DialogTitle className="text-white">{guide.title}</DialogTitle>
                          </DialogHeader>
                          <div className="space-y-6">
                            <div className="flex items-center space-x-4">
                              {getDifficultyBadge(guide.difficulty)}
                              <div className="flex items-center space-x-2 text-sm text-purple-300">
                                <Clock className="h-4 w-4" />
                                <span>{guide.estimatedTime}</span>
                              </div>
                            </div>

                            <p className="text-purple-200">{guide.description}</p>

                            <div className="space-y-4">
                              {guide.steps.map((step, index) => (
                                <div key={step.id} className="bg-purple-800/30 rounded-lg p-4">
                                  <div className="flex items-start space-x-4">
                                    <div className="h-8 w-8 rounded-full bg-purple-600 flex items-center justify-center text-white font-medium text-sm">
                                      {index + 1}
                                    </div>
                                    <div className="flex-1">
                                      <h4 className="font-medium text-white mb-2">{step.title}</h4>
                                      <p className="text-purple-300 text-sm">{step.description}</p>
                                      {step.completed && (
                                        <div className="flex items-center space-x-2 mt-2">
                                          <CheckCircle className="h-4 w-4 text-green-400" />
                                          <span className="text-green-400 text-sm">Completed</span>
                                        </div>
                                      )}
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>

                            <div className="flex items-center justify-between pt-4 border-t border-purple-700">
                              <div className="flex items-center space-x-4">
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="border-purple-600 text-purple-200 bg-transparent"
                                >
                                  <ThumbsUp className="h-4 w-4 mr-1" />
                                  Helpful
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="border-purple-600 text-purple-200 bg-transparent"
                                >
                                  <ThumbsDown className="h-4 w-4 mr-1" />
                                  Not Helpful
                                </Button>
                              </div>
                              <Button className="bg-green-600 hover:bg-green-700">Mark as Complete</Button>
                            </div>
                          </div>
                        </DialogContent>
                      </Dialog>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </TabsContent>

          {/* FAQ Tab */}
          <TabsContent value="faq">
            <Card className="bg-purple-800/30 border-purple-700">
              <CardHeader>
                <CardTitle className="text-white">Frequently Asked Questions</CardTitle>
              </CardHeader>
              <CardContent>
                <Accordion type="single" collapsible className="space-y-2">
                  {faqs.map((faq, index) => (
                    <AccordionItem key={index} value={`item-${index}`} className="border-purple-700">
                      <AccordionTrigger className="text-white hover:text-purple-200">{faq.question}</AccordionTrigger>
                      <AccordionContent className="text-purple-300">{faq.answer}</AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Tickets Tab */}
          <TabsContent value="tickets">
            <Card className="bg-purple-800/30 border-purple-700">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-white">My Support Tickets</CardTitle>
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button className="bg-purple-600 hover:bg-purple-700">
                        <Plus className="mr-2 h-4 w-4" />
                        New Ticket
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="bg-purple-900 border-purple-700">
                      <DialogHeader>
                        <DialogTitle className="text-white">Create Support Ticket</DialogTitle>
                      </DialogHeader>
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <label className="text-sm text-purple-200">Subject</label>
                          <Input
                            placeholder="Brief description of your issue"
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
                              <SelectItem value="technical">Technical Issue</SelectItem>
                              <SelectItem value="billing">Billing</SelectItem>
                              <SelectItem value="security">Security</SelectItem>
                              <SelectItem value="trading">Trading</SelectItem>
                              <SelectItem value="account">Account</SelectItem>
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
                          <label className="text-sm text-purple-200">Description</label>
                          <Textarea
                            placeholder="Please provide detailed information about your issue..."
                            className="bg-purple-900/50 border-purple-600 text-white"
                            rows={4}
                          />
                        </div>
                        <Button className="w-full bg-purple-600 hover:bg-purple-700">Create Ticket</Button>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {tickets.map((ticket) => (
                    <div key={ticket.id} className="bg-purple-900/30 rounded-lg p-4">
                      <div className="flex items-center justify-between mb-3">
                        <div>
                          <h4 className="font-medium text-white">{ticket.subject}</h4>
                          <p className="text-sm text-purple-300">Ticket ID: {ticket.id}</p>
                        </div>
                        <div className="flex items-center space-x-2">
                          {getStatusBadge(ticket.status)}
                          {getPriorityBadge(ticket.priority)}
                        </div>
                      </div>
                      <div className="flex items-center justify-between text-sm text-purple-400">
                        <span>Category: {ticket.category}</span>
                        <span>Created: {new Date(ticket.createdAt).toLocaleDateString()}</span>
                        <span>Updated: {new Date(ticket.lastUpdate).toLocaleDateString()}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
