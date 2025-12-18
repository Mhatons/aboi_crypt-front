"use client"

import { useState } from "react"
import Link from "next/link"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"
import {
  ArrowLeft,
  Shield,
  Bell,
  TrendingUp,
  Key,
  Globe,
  Eye,
  Smartphone,
  Mail,
  Lock,
  Trash2,
  Download,
  CreditCard,
  Menu,
  X,
} from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import BillingPayments from "@/components/billing-payments"

export default function SettingsPage() {
  const { toast } = useToast()
  const [activeTab, setActiveTab] = useState("billing")
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

  // Notification Settings State
  const [notifications, setNotifications] = useState({
    emailNotifications: true,
    pushNotifications: true,
    smsNotifications: false,
    priceAlerts: true,
    tradeConfirmations: true,
    securityAlerts: true,
    marketUpdates: false,
    promotionalEmails: false,
  })

  // Trading Settings State
  const [tradingSettings, setTradingSettings] = useState({
    defaultOrderType: "market",
    confirmTrades: true,
    advancedMode: false,
    autoRefresh: true,
    soundAlerts: true,
    theme: "dark",
    language: "en",
    timezone: "UTC",
  })

  // Security Settings State
  const [securitySettings, setSecuritySettings] = useState({
    twoFactorEnabled: true,
    biometricLogin: false,
    sessionTimeout: "30",
    loginNotifications: true,
    withdrawalConfirmation: true,
  })

  const handleNotificationChange = (key: string, value: boolean) => {
    setNotifications((prev) => ({ ...prev, [key]: value }))
    toast({
      title: "Settings Updated",
      description: "Your notification preferences have been saved.",
    })
  }

  const handleTradingChange = (key: string, value: string | boolean) => {
    setTradingSettings((prev) => ({ ...prev, [key]: value }))
    toast({
      title: "Settings Updated",
      description: "Your trading preferences have been saved.",
    })
  }

  const handleSecurityChange = (key: string, value: string | boolean) => {
    setSecuritySettings((prev) => ({ ...prev, [key]: value }))
    toast({
      title: "Security Settings Updated",
      description: "Your security preferences have been saved.",
    })
  }

  const tabItems = [
    {
      value: "billing",
      icon: CreditCard,
      label: "Billing & Payments",
      mobileLabel: "Billing",
    },
    {
      value: "security",
      icon: Shield,
      label: "Security",
      mobileLabel: "Security",
    },
    {
      value: "notifications",
      icon: Bell,
      label: "Notifications",
      mobileLabel: "Notifications",
    },
    {
      value: "trading",
      icon: TrendingUp,
      label: "Trading",
      mobileLabel: "Trading",
    },
    {
      value: "api",
      icon: Key,
      label: "API",
      mobileLabel: "API",
    },
    {
      value: "privacy",
      icon: Eye,
      label: "Privacy",
      mobileLabel: "Privacy",
    },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-violet-900">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="mb-4 flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between">
            <div className="mb-2 lg:mb-0">
              <Link href="/dashboard">
                <Button variant="ghost" size="sm" className="text-white hover:text-purple-300 hover:bg-white/10">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back to Dashboard
                </Button>
              </Link>
            </div>
            <div className="text-center lg:text-left w-full">
              <h1 className="text-3xl lg:text-4xl font-bold text-white mb-2">Settings</h1>
              <p className="text-gray-300 text-lg">Manage your account preferences and security settings</p>
            </div>
            <Button
              variant="ghost"
              size="sm"
              className="lg:hidden text-white hover:text-purple-300 hover:bg-white/10 absolute top-4 right-4"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              {isMobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </Button>
          </div>
        </div>

        {/* Mobile Menu Overlay */}
        {isMobileMenuOpen && (
          <div className="lg:hidden fixed inset-0 bg-black/50 z-50">
            <div className="absolute top-0 right-0 h-full w-80 bg-gray-900/95 backdrop-blur-sm border-l border-white/10 p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-white">Settings Menu</h2>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="text-white hover:text-purple-300"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
              <div className="space-y-2">
                {tabItems.map((item) => (
                  <Button
                    key={item.value}
                    variant={activeTab === item.value ? "default" : "ghost"}
                    className={`w-full justify-start ${
                      activeTab === item.value
                        ? "bg-gradient-to-r from-purple-500 to-pink-500 text-white"
                        : "text-white hover:bg-white/10"
                    }`}
                    onClick={() => {
                      setActiveTab(item.value)
                      setIsMobileMenuOpen(false)
                    }}
                  >
                    <item.icon className="h-4 w-4 mr-3" />
                    {item.label}
                  </Button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Settings Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          {/* Desktop TabsList */}
          <div className="hidden lg:block">
            <TabsList className="grid w-full grid-cols-6 bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl overflow-hidden shadow-lg">
              {tabItems.map((item) => (
                <TabsTrigger
                  key={item.value}
                  value={item.value}
                  className="flex items-center space-x-2 data-[state=active]:bg-gradient-to-r data-[state=active]:from-purple-500 data-[state=active]:to-pink-500 data-[state=active]:text-white transition-all duration-200"
                >
                  <item.icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </TabsTrigger>
              ))}
            </TabsList>
          </div>

          {/* Mobile TabsList as dropdown */}
          <div className="lg:hidden mb-4">
            <div className="relative">
              <select
                className="w-full rounded-lg bg-white/10 border border-white/20 text-white p-2 focus:outline-none focus:ring-2 focus:ring-purple-500 appearance-none pr-10"
                value={activeTab}
                onChange={e => setActiveTab(e.target.value)}
              >
                {tabItems.map((item) => (
                  <option key={item.value} value={item.value}>{item.label}</option>
                ))}
              </select>
              <span className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-white/60">
                <svg width="20" height="20" fill="none" viewBox="0 0 20 20"><path d="M6 8l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
              </span>
            </div>
          </div>

          {/* Billing & Payments Tab */}
          <TabsContent value="billing" className="space-y-6">
            <BillingPayments />
          </TabsContent>

          {/* Security Settings Tab */}
          <TabsContent value="security" className="space-y-6">
            <Card className="bg-white/5 border-white/10 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-white flex items-center">
                  <Shield className="mr-2 h-5 w-5" />
                  Security Settings
                </CardTitle>
                <CardDescription className="text-gray-300">
                  Manage your account security and authentication preferences
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center justify-between p-4 bg-white/5 rounded-lg">
                  <div>
                    <h4 className="font-medium text-white">Two-Factor Authentication</h4>
                    <p className="text-sm text-gray-400">Secure your account with 2FA</p>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Badge className="bg-green-500/20 text-green-400 border-green-500/30">
                      {securitySettings.twoFactorEnabled ? "Enabled" : "Disabled"}
                    </Badge>
                    <Switch
                      checked={securitySettings.twoFactorEnabled}
                      onCheckedChange={(value) => handleSecurityChange("twoFactorEnabled", value)}
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between p-4 bg-white/5 rounded-lg">
                  <div>
                    <h4 className="font-medium text-white">Biometric Login</h4>
                    <p className="text-sm text-gray-400">Use fingerprint or face recognition</p>
                  </div>
                  <Switch
                    checked={securitySettings.biometricLogin}
                    onCheckedChange={(value) => handleSecurityChange("biometricLogin", value)}
                  />
                </div>

                <div className="flex items-center justify-between p-4 bg-white/5 rounded-lg">
                  <div>
                    <h4 className="font-medium text-white">Login Notifications</h4>
                    <p className="text-sm text-gray-400">Get notified of new login attempts</p>
                  </div>
                  <Switch
                    checked={securitySettings.loginNotifications}
                    onCheckedChange={(value) => handleSecurityChange("loginNotifications", value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-white">Session Timeout (minutes)</Label>
                  <Select
                    value={securitySettings.sessionTimeout}
                    onValueChange={(value) => handleSecurityChange("sessionTimeout", value)}
                  >
                    <SelectTrigger className="bg-white/10 border-white/20 text-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="15">15 minutes</SelectItem>
                      <SelectItem value="30">30 minutes</SelectItem>
                      <SelectItem value="60">1 hour</SelectItem>
                      <SelectItem value="120">2 hours</SelectItem>
                      <SelectItem value="never">Never</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <Separator className="bg-white/10" />

                <div className="space-y-4">
                  <h4 className="font-medium text-white">Security Actions</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Button variant="outline" className="border-white/20 text-white hover:bg-white/10 bg-transparent">
                      <Lock className="mr-2 h-4 w-4" />
                      Change Password
                    </Button>
                    <Button variant="outline" className="border-white/20 text-white hover:bg-white/10 bg-transparent">
                      <Smartphone className="mr-2 h-4 w-4" />
                      Manage Devices
                    </Button>
                    <Button variant="outline" className="border-white/20 text-white hover:bg-white/10 bg-transparent">
                      <Download className="mr-2 h-4 w-4" />
                      Download Backup Codes
                    </Button>
                    <Button variant="outline" className="border-white/20 text-white hover:bg-white/10 bg-transparent">
                      <Eye className="mr-2 h-4 w-4" />
                      View Login History
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Notifications Settings Tab */}
          <TabsContent value="notifications" className="space-y-6">
            <Card className="bg-white/5 border-white/10 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-white flex items-center">
                  <Bell className="mr-2 h-5 w-5" />
                  Notification Preferences
                </CardTitle>
                <CardDescription className="text-gray-300">
                  Choose how you want to receive notifications
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <h4 className="font-medium text-white">Communication Channels</h4>

                  <div className="flex items-center justify-between p-4 bg-white/5 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <Mail className="h-5 w-5 text-blue-400" />
                      <div>
                        <h5 className="font-medium text-white">Email Notifications</h5>
                        <p className="text-sm text-gray-400">Receive notifications via email</p>
                      </div>
                    </div>
                    <Switch
                      checked={notifications.emailNotifications}
                      onCheckedChange={(value) => handleNotificationChange("emailNotifications", value)}
                    />
                  </div>

                  <div className="flex items-center justify-between p-4 bg-white/5 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <Smartphone className="h-5 w-5 text-green-400" />
                      <div>
                        <h5 className="font-medium text-white">Push Notifications</h5>
                        <p className="text-sm text-gray-400">Receive push notifications on your device</p>
                      </div>
                    </div>
                    <Switch
                      checked={notifications.pushNotifications}
                      onCheckedChange={(value) => handleNotificationChange("pushNotifications", value)}
                    />
                  </div>

                  <div className="flex items-center justify-between p-4 bg-white/5 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <Smartphone className="h-5 w-5 text-purple-400" />
                      <div>
                        <h5 className="font-medium text-white">SMS Notifications</h5>
                        <p className="text-sm text-gray-400">Receive notifications via SMS</p>
                      </div>
                    </div>
                    <Switch
                      checked={notifications.smsNotifications}
                      onCheckedChange={(value) => handleNotificationChange("smsNotifications", value)}
                    />
                  </div>
                </div>

                <Separator className="bg-white/10" />

                <div className="space-y-4">
                  <h4 className="font-medium text-white">Notification Types</h4>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                      <span className="text-white text-sm">Price Alerts</span>
                      <Switch
                        checked={notifications.priceAlerts}
                        onCheckedChange={(value) => handleNotificationChange("priceAlerts", value)}
                      />
                    </div>

                    <div className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                      <span className="text-white text-sm">Trade Confirmations</span>
                      <Switch
                        checked={notifications.tradeConfirmations}
                        onCheckedChange={(value) => handleNotificationChange("tradeConfirmations", value)}
                      />
                    </div>

                    <div className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                      <span className="text-white text-sm">Security Alerts</span>
                      <Switch
                        checked={notifications.securityAlerts}
                        onCheckedChange={(value) => handleNotificationChange("securityAlerts", value)}
                      />
                    </div>

                    <div className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                      <span className="text-white text-sm">Market Updates</span>
                      <Switch
                        checked={notifications.marketUpdates}
                        onCheckedChange={(value) => handleNotificationChange("marketUpdates", value)}
                      />
                    </div>

                    <div className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                      <span className="text-white text-sm">Promotional Emails</span>
                      <Switch
                        checked={notifications.promotionalEmails}
                        onCheckedChange={(value) => handleNotificationChange("promotionalEmails", value)}
                      />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Trading Settings Tab */}
          <TabsContent value="trading" className="space-y-6">
            <Card className="bg-white/5 border-white/10 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-white flex items-center">
                  <TrendingUp className="mr-2 h-5 w-5" />
                  Trading Preferences
                </CardTitle>
                <CardDescription className="text-gray-300">
                  Customize your trading experience and interface
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label className="text-white">Default Order Type</Label>
                    <Select
                      value={tradingSettings.defaultOrderType}
                      onValueChange={(value) => handleTradingChange("defaultOrderType", value)}
                    >
                      <SelectTrigger className="bg-white/10 border-white/20 text-white">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="market">Market Order</SelectItem>
                        <SelectItem value="limit">Limit Order</SelectItem>
                        <SelectItem value="stop">Stop Order</SelectItem>
                        <SelectItem value="stop-limit">Stop-Limit Order</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-white">Theme</Label>
                    <Select
                      value={tradingSettings.theme}
                      onValueChange={(value) => handleTradingChange("theme", value)}
                    >
                      <SelectTrigger className="bg-white/10 border-white/20 text-white">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="dark">Dark</SelectItem>
                        <SelectItem value="light">Light</SelectItem>
                        <SelectItem value="auto">Auto</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-white">Language</Label>
                    <Select
                      value={tradingSettings.language}
                      onValueChange={(value) => handleTradingChange("language", value)}
                    >
                      <SelectTrigger className="bg-white/10 border-white/20 text-white">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="en">English</SelectItem>
                        <SelectItem value="es">Español</SelectItem>
                        <SelectItem value="fr">Français</SelectItem>
                        <SelectItem value="de">Deutsch</SelectItem>
                        <SelectItem value="zh">中文</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-white">Timezone</Label>
                    <Select
                      value={tradingSettings.timezone}
                      onValueChange={(value) => handleTradingChange("timezone", value)}
                    >
                      <SelectTrigger className="bg-white/10 border-white/20 text-white">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="UTC">UTC</SelectItem>
                        <SelectItem value="EST">Eastern Time</SelectItem>
                        <SelectItem value="PST">Pacific Time</SelectItem>
                        <SelectItem value="GMT">Greenwich Mean Time</SelectItem>
                        <SelectItem value="JST">Japan Standard Time</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <Separator className="bg-white/10" />

                <div className="space-y-4">
                  <h4 className="font-medium text-white">Trading Options</h4>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                      <span className="text-white text-sm">Confirm All Trades</span>
                      <Switch
                        checked={tradingSettings.confirmTrades}
                        onCheckedChange={(value) => handleTradingChange("confirmTrades", value)}
                      />
                    </div>

                    <div className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                      <span className="text-white text-sm">Advanced Mode</span>
                      <Switch
                        checked={tradingSettings.advancedMode}
                        onCheckedChange={(value) => handleTradingChange("advancedMode", value)}
                      />
                    </div>

                    <div className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                      <span className="text-white text-sm">Auto Refresh Charts</span>
                      <Switch
                        checked={tradingSettings.autoRefresh}
                        onCheckedChange={(value) => handleTradingChange("autoRefresh", value)}
                      />
                    </div>

                    <div className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                      <span className="text-white text-sm">Sound Alerts</span>
                      <Switch
                        checked={tradingSettings.soundAlerts}
                        onCheckedChange={(value) => handleTradingChange("soundAlerts", value)}
                      />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* API Settings Tab */}
          <TabsContent value="api" className="space-y-6">
            <Card className="bg-white/5 border-white/10 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-white flex items-center">
                  <Key className="mr-2 h-5 w-5" />
                  API Management
                </CardTitle>
                <CardDescription className="text-gray-300">
                  Manage your API keys and third-party integrations
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="p-4 bg-yellow-500/10 border border-yellow-500/20 rounded-lg">
                  <div className="flex items-start space-x-3">
                    <Shield className="h-5 w-5 text-yellow-400 mt-0.5" />
                    <div>
                      <h4 className="font-medium text-yellow-400">Security Notice</h4>
                      <p className="text-sm text-yellow-300 mt-1">
                        Keep your API keys secure and never share them with anyone. Only create keys with the minimum
                        required permissions.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="font-medium text-white">Active API Keys</h4>
                    <Button className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600">
                      <Key className="mr-2 h-4 w-4" />
                      Create New Key
                    </Button>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-4 bg-white/5 rounded-lg">
                      <div>
                        <h5 className="font-medium text-white">Trading Bot Key</h5>
                        <p className="text-sm text-gray-400">Created on Dec 15, 2023</p>
                        <div className="flex items-center space-x-2 mt-2">
                          <Badge className="bg-green-500/20 text-green-400 border-green-500/30">Active</Badge>
                          <Badge variant="outline" className="border-white/20 text-white">
                            Read/Trade
                          </Badge>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Button
                          variant="outline"
                          size="sm"
                          className="border-white/20 text-gray-300 hover:text-white bg-white/10 hover:bg-white/20"
                        >
                          Edit
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          className="border-red-500/20 text-red-400 hover:bg-red-500/10 bg-white/10 hover:bg-red-500/20"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>

                    <div className="flex items-center justify-between p-4 bg-white/5 rounded-lg">
                      <div>
                        <h5 className="font-medium text-white">Portfolio Tracker</h5>
                        <p className="text-sm text-gray-400">Created on Nov 28, 2023</p>
                        <div className="flex items-center space-x-2 mt-2">
                          <Badge className="bg-green-500/20 text-green-400 border-green-500/30">Active</Badge>
                          <Badge variant="outline" className="border-white/20 text-white">
                            Read Only
                          </Badge>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Button
                          variant="outline"
                          size="sm"
                          className="border-white/20 text-gray-300 hover:text-white bg-white/10 hover:bg-white/20"
                        >
                          Edit
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          className="border-red-500/20 text-red-400 hover:bg-red-500/10 bg-white/10 hover:bg-red-500/20"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>

                <Separator className="bg-white/10" />

                <div className="space-y-4">
                  <h4 className="font-medium text-white">API Documentation</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Button variant="outline" className="border-white/20 text-white hover:bg-white/10 bg-transparent">
                      <Globe className="mr-2 h-4 w-4" />
                      View API Docs
                    </Button>
                    <Button variant="outline" className="border-white/20 text-white hover:bg-white/10 bg-transparent">
                      <Download className="mr-2 h-4 w-4" />
                      Download Examples
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Privacy Settings Tab */}
          <TabsContent value="privacy" className="space-y-6">
            <Card className="bg-white/5 border-white/10 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-white flex items-center">
                  <Eye className="mr-2 h-5 w-5" />
                  Privacy & Data
                </CardTitle>
                <CardDescription className="text-gray-300">
                  Control your privacy settings and data usage
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <h4 className="font-medium text-white">Data & Privacy Controls</h4>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-4 bg-white/5 rounded-lg">
                      <div>
                        <h5 className="font-medium text-white">Analytics & Performance</h5>
                        <p className="text-sm text-gray-400">Help improve our platform with usage data</p>
                      </div>
                      <Switch defaultChecked />
                    </div>

                    <div className="flex items-center justify-between p-4 bg-white/5 rounded-lg">
                      <div>
                        <h5 className="font-medium text-white">Marketing Communications</h5>
                        <p className="text-sm text-gray-400">Receive personalized offers and updates</p>
                      </div>
                      <Switch />
                    </div>

                    <div className="flex items-center justify-between p-4 bg-white/5 rounded-lg">
                      <div>
                        <h5 className="font-medium text-white">Third-party Data Sharing</h5>
                        <p className="text-sm text-gray-400">Share anonymized data with partners</p>
                      </div>
                      <Switch />
                    </div>
                  </div>
                </div>

                <Separator className="bg-white/10" />

                <div className="space-y-4">
                  <h4 className="font-medium text-white">Data Management</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Button variant="outline" className="border-white/20 text-white hover:bg-white/10 bg-transparent">
                      <Download className="mr-2 h-4 w-4" />
                      Export My Data
                    </Button>
                    <Button variant="outline" className="border-white/20 text-white hover:bg-white/10 bg-transparent">
                      <Eye className="mr-2 h-4 w-4" />
                      Privacy Policy
                    </Button>
                    <Button
                      variant="outline"
                      className="border-red-500/20 text-red-400 hover:bg-red-500/10 bg-transparent"
                    >
                      <Trash2 className="mr-2 h-4 w-4" />
                      Delete Account
                    </Button>
                    <Button variant="outline" className="border-white/20 text-white hover:bg-white/10 bg-transparent">
                      <Globe className="mr-2 h-4 w-4" />
                      Terms of Service
                    </Button>
                  </div>
                </div>

                <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-lg">
                  <div className="flex items-start space-x-3">
                    <Trash2 className="h-5 w-5 text-red-400 mt-0.5" />
                    <div>
                      <h4 className="font-medium text-red-400">Account Deletion</h4>
                      <p className="text-sm text-red-300 mt-1">
                        Deleting your account is permanent and cannot be undone. All your data, including trading
                        history and balances, will be permanently removed.
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
