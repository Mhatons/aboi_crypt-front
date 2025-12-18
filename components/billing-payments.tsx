"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import {
    CreditCard,
    Wallet,
    Receipt,
    Download,
    Plus,
    Edit,
    Trash2,
    Shield,
    CheckCircle,
    AlertCircle,
    DollarSign,
    Calendar,
    Clock,
    Star,
    Zap,
    Crown,
    Users,
    TrendingUp,
    BarChart3,
    Settings,
    RefreshCw,
    Eye,
    Copy,
    ExternalLink,
    ChevronRight,
    CreditCard as CreditCardIcon,
    Banknote,
    Bitcoin,
    //   Ethereum,
} from "lucide-react"
import { useToast } from "@/hooks/use-toast"

export default function BillingPayments() {
    const { toast } = useToast()
    const [activeTab, setActiveTab] = useState("overview")

    // Payment Methods State
    const [paymentMethods, setPaymentMethods] = useState([
        {
            id: "1",
            type: "card",
            name: "Visa ending in 4242",
            last4: "4242",
            expiry: "12/25",
            isDefault: true,
            brand: "visa",
        },
        {
            id: "2",
            type: "card",
            name: "Mastercard ending in 8888",
            last4: "8888",
            expiry: "08/26",
            isDefault: false,
            brand: "mastercard",
        },
        {
            id: "3",
            type: "crypto",
            name: "Bitcoin Wallet",
            address: "bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh",
            isDefault: false,
            brand: "bitcoin",
        },
    ])

    // Billing History State
    const [billingHistory] = useState([
        {
            id: "INV-001",
            date: "2024-01-15",
            amount: 29.99,
            status: "paid",
            description: "Premium Plan - Monthly",
            invoiceUrl: "#",
        },
        {
            id: "INV-002",
            date: "2023-12-15",
            amount: 29.99,
            status: "paid",
            description: "Premium Plan - Monthly",
            invoiceUrl: "#",
        },
        {
            id: "INV-003",
            date: "2023-11-15",
            amount: 19.99,
            status: "paid",
            description: "Basic Plan - Monthly",
            invoiceUrl: "#",
        },
    ])

    // Subscription Plans State
    const [currentPlan] = useState("premium")
    const [plans] = useState([
        {
            id: "basic",
            name: "Basic",
            price: 19.99,
            period: "month",
            features: [
                "Up to 10 trades per day",
                "Basic market data",
                "Email support",
                "Mobile app access",
            ],
            popular: false,
        },
        {
            id: "premium",
            name: "Premium",
            price: 29.99,
            period: "month",
            features: [
                "Unlimited trades",
                "Advanced market data",
                "Priority support",
                "API access",
                "Portfolio analytics",
                "Custom alerts",
            ],
            popular: true,
        },
        {
            id: "pro",
            name: "Pro",
            price: 99.99,
            period: "month",
            features: [
                "Everything in Premium",
                "White-label solutions",
                "Dedicated account manager",
                "Custom integrations",
                "Advanced reporting",
                "Multi-user access",
            ],
            popular: false,
        },
    ])

    const handleAddPaymentMethod = () => {
        toast({
            title: "Add Payment Method",
            description: "Payment method form will open in a modal.",
        })
    }

    const handleEditPaymentMethod = (id: string) => {
        toast({
            title: "Edit Payment Method",
            description: `Editing payment method ${id}`,
        })
    }

    const handleDeletePaymentMethod = (id: string) => {
        setPaymentMethods(prev => prev.filter(method => method.id !== id))
        toast({
            title: "Payment Method Removed",
            description: "Payment method has been successfully removed.",
        })
    }

    const handleDownloadInvoice = (invoiceId: string) => {
        toast({
            title: "Download Invoice",
            description: `Downloading invoice ${invoiceId}`,
        })
    }

    const handleUpgradePlan = (planId: string) => {
        toast({
            title: "Upgrade Plan",
            description: `Upgrading to ${planId} plan`,
        })
    }

    const getCardIcon = (brand: string) => {
        switch (brand) {
            case "visa":
                return <CreditCardIcon className="h-5 w-5 text-blue-600" />
            case "mastercard":
                return <CreditCardIcon className="h-5 w-5 text-red-600" />
            case "bitcoin":
                return <Bitcoin className="h-5 w-5 text-orange-500" />
            default:
                return <CreditCardIcon className="h-5 w-5 text-gray-400" />
        }
    }

    const getStatusBadge = (status: string) => {
        switch (status) {
            case "paid":
                return <Badge className="bg-green-500/20 text-green-400 border-green-500/30">Paid</Badge>
            case "pending":
                return <Badge className="bg-yellow-500/20 text-yellow-400 border-yellow-500/30">Pending</Badge>
            case "failed":
                return <Badge className="bg-red-500/20 text-red-400 border-red-500/30">Failed</Badge>
            default:
                return <Badge variant="outline" className="border-white/20 text-white">Unknown</Badge>
        }
    }

    return (
        <div className="space-y-6">
            {/* Overview Card */}
            <Card className="bg-gradient-to-r from-purple-500/10 to-pink-500/10 border-purple-500/20 backdrop-blur-sm bg-black">
                <CardHeader>
                    <CardTitle className="text-white flex items-center">
                        <DollarSign className="mr-2 h-5 w-5" />
                        Billing Overview
                    </CardTitle>
                    <CardDescription className="text-gray-300">
                        Manage your subscription, payment methods, and billing history
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="bg-white/5 rounded-lg p-4">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-gray-400 text-sm">Current Plan</p>
                                    <p className="text-white font-semibold">Premium</p>
                                </div>
                                <Crown className="h-8 w-8 text-yellow-400" />
                            </div>
                        </div>
                        <div className="bg-white/5 rounded-lg p-4">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-gray-400 text-sm">Next Billing</p>
                                    <p className="text-white font-semibold">Feb 15, 2024</p>
                                </div>
                                <Calendar className="h-8 w-8 text-blue-400" />
                            </div>
                        </div>
                        <div className="bg-white/5 rounded-lg p-4">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-gray-400 text-sm">Amount Due</p>
                                    <p className="text-white font-semibold">$29.99</p>
                                </div>
                                <Wallet className="h-8 w-8 text-green-400" />
                            </div>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Tabs */}
            <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
                <TabsList className="grid w-full grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 bg-white/10 backdrop-blur-sm">
                    <TabsTrigger value="overview" className="flex items-center space-x-2">
                        <BarChart3 className="h-4 w-4" />
                        <span>Overview</span>
                    </TabsTrigger>
                    <TabsTrigger value="payment-methods" className="flex items-center space-x-2">
                        <CreditCard className="h-4 w-4" />
                        <span>Payment Methods</span>
                    </TabsTrigger>
                    <TabsTrigger value="billing-history" className="flex items-center space-x-2">
                        <Receipt className="h-4 w-4" />
                        <span>Billing History</span>
                    </TabsTrigger>
                    <TabsTrigger value="plans" className="flex items-center space-x-2">
                        <Star className="h-4 w-4" />
                        <span>Plans</span>
                    </TabsTrigger>
                </TabsList>

                {/* Overview Tab */}
                <TabsContent value="overview" className="space-y-6">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {/* Current Usage */}
                        <Card className="bg-white/5 border-white/10 backdrop-blur-sm">
                            <CardHeader>
                                <CardTitle className="text-white">Current Usage</CardTitle>
                                <CardDescription className="text-gray-300">
                                    Your usage statistics for the current billing period
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="space-y-3">
                                    <div className="flex items-center justify-between">
                                        <span className="text-gray-300">Trades Used</span>
                                        <span className="text-white font-semibold">156 / Unlimited</span>
                                    </div>
                                    <div className="w-full bg-white/10 rounded-full h-2">
                                        <div className="bg-gradient-to-r from-blue-500 to-purple-500 h-2 rounded-full" style={{ width: "45%" }}></div>
                                    </div>
                                </div>
                                <div className="space-y-3">
                                    <div className="flex items-center justify-between">
                                        <span className="text-gray-300">API Calls</span>
                                        <span className="text-white font-semibold">2,847 / 10,000</span>
                                    </div>
                                    <div className="w-full bg-white/10 rounded-full h-2">
                                        <div className="bg-gradient-to-r from-green-500 to-blue-500 h-2 rounded-full" style={{ width: "28%" }}></div>
                                    </div>
                                </div>
                                <div className="space-y-3">
                                    <div className="flex items-center justify-between">
                                        <span className="text-gray-300">Storage Used</span>
                                        <span className="text-white font-semibold">1.2 GB / 5 GB</span>
                                    </div>
                                    <div className="w-full bg-white/10 rounded-full h-2">
                                        <div className="bg-gradient-to-r from-purple-500 to-pink-500 h-2 rounded-full" style={{ width: "24%" }}></div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Quick Actions */}
                        <Card className="bg-white/5 border-white/10 backdrop-blur-sm">
                            <CardHeader>
                                <CardTitle className="text-white">Quick Actions</CardTitle>
                                <CardDescription className="text-gray-300">
                                    Common billing and payment tasks
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                <Button className="w-full justify-start bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600">
                                    <Plus className="mr-2 h-4 w-4" />
                                    Add Payment Method
                                </Button>
                                <Button className="w-full justify-start bg-blue-500/20 hover:bg-blue-500/30 text-blue-400 border border-blue-500/30 hover:border-blue-500/50 backdrop-blur-sm transition-all duration-200">
                                    <Download className="mr-2 h-4 w-4" />
                                    Download Latest Invoice
                                </Button>
                                <Button className="w-full justify-start bg-green-500/20 hover:bg-green-500/30 text-green-400 border border-green-500/30 hover:border-green-500/50 backdrop-blur-sm transition-all duration-200">
                                    <Settings className="mr-2 h-4 w-4" />
                                    Billing Settings
                                </Button>
                                <Button className="w-full justify-start bg-orange-500/20 hover:bg-orange-500/30 text-orange-400 border border-orange-500/30 hover:border-orange-500/50 backdrop-blur-sm transition-all duration-200">
                                    <RefreshCw className="mr-2 h-4 w-4" />
                                    Update Billing Info
                                </Button>
                            </CardContent>
                        </Card>
                    </div>
                </TabsContent>

                {/* Payment Methods Tab */}
                <TabsContent value="payment-methods" className="space-y-6">
                    <Card className="bg-white/5 border-white/10 backdrop-blur-sm">
                        <CardHeader>
                            <div className="flex items-center justify-between">
                                <div>
                                    <CardTitle className="text-white">Payment Methods</CardTitle>
                                    <CardDescription className="text-gray-300">
                                        Manage your payment methods and billing information
                                    </CardDescription>
                                </div>
                                <Button onClick={handleAddPaymentMethod} className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600">
                                    <Plus className="mr-2 h-4 w-4" />
                                    Add Payment Method
                                </Button>
                            </div>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {paymentMethods.map((method) => (
                                <div key={method.id} className="flex items-center justify-between p-4 bg-white/5 rounded-lg">
                                    <div className="flex items-center space-x-4">
                                        {getCardIcon(method.brand)}
                                        <div>
                                            <h4 className="font-medium text-white">{method.name}</h4>
                                            {method.type === "card" && (
                                                <p className="text-sm text-gray-400">Expires {method.expiry}</p>
                                            )}
                                            {method.type === "crypto" && typeof method.address === "string" && (
                                                <p className="text-sm text-gray-400">
                                                    {method.address.slice(0, 8)}...{method.address.slice(-8)}
                                                </p>
                                            )}
                                        </div>
                                        {method.isDefault && (
                                            <Badge className="bg-green-500/20 text-green-400 border-green-500/30">Default</Badge>
                                        )}
                                    </div>
                                    <div className="flex items-center space-x-2">
                                        <Button
                                            className="bg-blue-500/20 hover:bg-blue-500/30 text-blue-400 border border-blue-500/30 hover:border-blue-500/50 backdrop-blur-sm transition-all duration-200"
                                            size="sm"
                                            onClick={() => handleEditPaymentMethod(method.id)}
                                        >
                                            <Edit className="h-4 w-4" />
                                        </Button>
                                        <Button
                                            className="bg-red-500/20 hover:bg-red-500/30 text-red-400 border border-red-500/30 hover:border-red-500/50 backdrop-blur-sm transition-all duration-200"
                                            size="sm"
                                            onClick={() => handleDeletePaymentMethod(method.id)}
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </Button>
                                    </div>
                                </div>
                            ))}
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* Billing History Tab */}
                <TabsContent value="billing-history" className="space-y-6">
                    <Card className="bg-white/5 border-white/10 backdrop-blur-sm">
                        <CardHeader>
                            <CardTitle className="text-white">Billing History</CardTitle>
                            <CardDescription className="text-gray-300">
                                View and download your past invoices
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                {billingHistory.map((invoice) => (
                                    <div key={invoice.id} className="flex items-center justify-between p-4 bg-white/5 rounded-lg">
                                        <div className="flex items-center space-x-4">
                                            <Receipt className="h-5 w-5 text-blue-400" />
                                            <div>
                                                <h4 className="font-medium text-white">{invoice.description}</h4>
                                                <p className="text-sm text-gray-400">Invoice #{invoice.id} • {invoice.date}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center space-x-4">
                                            <span className="text-white font-semibold">${invoice.amount}</span>
                                            {getStatusBadge(invoice.status)}
                                            <Button
                                                className="bg-blue-500/20 hover:bg-blue-500/30 text-blue-400 border border-blue-500/30 hover:border-blue-500/50 backdrop-blur-sm transition-all duration-200"
                                                size="sm"
                                                onClick={() => handleDownloadInvoice(invoice.id)}
                                            >
                                                <Download className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* Plans Tab */}
                <TabsContent value="plans" className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {plans.map((plan) => (
                            <Card
                                key={plan.id}
                                className={`relative bg-white/5 border-white/10 backdrop-blur-sm ${plan.popular ? "border-purple-500/50 bg-purple-500/5" : ""
                                    }`}
                            >
                                {plan.popular && (
                                    <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                                        <Badge className="bg-gradient-to-r from-purple-500 to-pink-500 text-white">
                                            Most Popular
                                        </Badge>
                                    </div>
                                )}
                                <CardHeader>
                                    <CardTitle className="text-white flex items-center justify-between">
                                        {plan.name}
                                        {plan.id === "basic" && <Zap className="h-5 w-5 text-blue-400" />}
                                        {plan.id === "premium" && <Star className="h-5 w-5 text-yellow-400" />}
                                        {plan.id === "pro" && <Crown className="h-5 w-5 text-purple-400" />}
                                    </CardTitle>
                                    <div className="flex items-baseline space-x-1">
                                        <span className="text-3xl font-bold text-white">${plan.price}</span>
                                        <span className="text-gray-400">/{plan.period}</span>
                                    </div>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <ul className="space-y-2">
                                        {plan.features.map((feature, index) => (
                                            <li key={index} className="flex items-center space-x-2">
                                                <CheckCircle className="h-4 w-4 text-green-400" />
                                                <span className="text-gray-300 text-sm">{feature}</span>
                                            </li>
                                        ))}
                                    </ul>
                                    <Button
                                        className={`w-full ${currentPlan === plan.id
                                            ? "bg-gray-500 cursor-not-allowed"
                                            : "bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600"
                                            }`}
                                        disabled={currentPlan === plan.id}
                                        onClick={() => handleUpgradePlan(plan.id)}
                                    >
                                        {currentPlan === plan.id ? "Current Plan" : "Choose Plan"}
                                    </Button>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                </TabsContent>
            </Tabs>
        </div>
    )
} 