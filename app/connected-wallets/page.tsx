"use client";

import React, { useState } from 'react';
import { DashboardHeader } from "@/components/dashboard-header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  FaWallet, 
  FaArrowLeft, 
  FaCopy, 
  FaTrash, 
  FaEye, 
  FaEyeSlash,
  FaLink,
  FaShieldAlt,
  FaExchangeAlt,
  FaKey,
  FaDownload,
  FaUpload,
  FaQrcode,
  FaChartLine,
  FaHistory,
  FaCog
} from 'react-icons/fa';
import Link from 'next/link';

// Simulate admin check (replace with real auth in production)
const isAdmin = true;

// Mock connected wallets data (replace with real data from your backend)
const mockConnectedWallets = [
  {
    id: 1,
    name: 'MetaMask',
    icon: <FaWallet />,
    type: 'software',
    address: '0x742d35Cc6634C0532925a3b8D4C9db96C4b4d8b6',
    balance: '2.45 ETH',
    network: 'Ethereum',
    connectedAt: '2024-01-15 14:30:00',
    lastUsed: '2024-01-20 09:15:00',
    status: 'connected',
    seed: isAdmin ? 'abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about' : null,
    apiKey: null,
    transactions: 15,
    totalValue: '$4,250.00'
  },
  {
    id: 2,
    name: 'Ledger',
    icon: <FaShieldAlt />,
    type: 'hardware',
    address: '0x8ba1f109551bD432803012645Hac136c772c3',
    balance: '1.2 BTC',
    network: 'Bitcoin',
    connectedAt: '2024-01-10 11:20:00',
    lastUsed: '2024-01-19 16:45:00',
    status: 'connected',
    seed: null,
    apiKey: null,
    transactions: 8,
    totalValue: '$48,000.00'
  },
  {
    id: 3,
    name: 'Binance Wallet',
    icon: <FaExchangeAlt />,
    type: 'exchange',
    address: 'BNB1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh',
    balance: '5.5 BNB',
    network: 'Binance Smart Chain',
    connectedAt: '2024-01-12 13:45:00',
    lastUsed: '2024-01-20 10:30:00',
    status: 'connected',
    seed: null,
    apiKey: isAdmin ? 'binance_api_key_123456789' : null,
    transactions: 23,
    totalValue: '$1,650.00'
  }
];

export default function ConnectedWalletsPage() {
  const [connectedWallets, setConnectedWallets] = useState(mockConnectedWallets);
  const [showSensitiveData, setShowSensitiveData] = useState(false);
  const [selectedWallet, setSelectedWallet] = useState<any>(null);
  const [activeTab, setActiveTab] = useState('overview');

  const handleRemove = (walletId: number) => {
    setConnectedWallets(prev => prev.filter(w => w.id !== walletId));
  };

  const handleDisconnect = (walletId: number) => {
    setConnectedWallets(prev => 
      prev.map(w => w.id === walletId ? { ...w, status: 'disconnected' } : w)
    );
  };

  const handleReconnect = (walletId: number) => {
    setConnectedWallets(prev => 
      prev.map(w => w.id === walletId ? { ...w, status: 'connected' } : w)
    );
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'connected': return 'bg-green-500/20 text-green-400 border-green-500/30';
      case 'disconnected': return 'bg-red-500/20 text-red-400 border-red-500/30';
      case 'pending': return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
      default: return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'hardware': return <FaShieldAlt />;
      case 'exchange': return <FaExchangeAlt />;
      case 'software': return <FaWallet />;
      default: return <FaWallet />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      <DashboardHeader />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <Link href="/wallet-connect">
              <Button variant="ghost" className="text-white hover:text-purple-300">
                <FaArrowLeft className="mr-2" />
                Back to Wallet Connect
              </Button>
            </Link>
            <div className="flex items-center space-x-4">
              {isAdmin && (
                <Button 
                  variant="outline" 
                  className="border-purple-500/30 text-purple-300 hover:bg-purple-500/20"
                  onClick={() => setShowSensitiveData(!showSensitiveData)}
                >
                  {showSensitiveData ? <FaEyeSlash className="mr-2" /> : <FaEye className="mr-2" />}
                  {showSensitiveData ? 'Hide' : 'Show'} Sensitive Data
                </Button>
              )}
              <Button className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700">
                <FaCog className="mr-2" />
                Settings
              </Button>
            </div>
          </div>
          
          <div className="text-center">
            <h1 className="text-4xl font-bold mb-4 text-white flex items-center justify-center">
              <FaLink className="mr-3 text-purple-400" />
              Connected Wallets
            </h1>
            <p className="text-gray-300 max-w-2xl mx-auto">
              Manage your connected wallets, view balances, and access detailed information about your connections.
            </p>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card className="bg-white/5 border-white/10 backdrop-blur-md">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm">Total Wallets</p>
                  <p className="text-2xl font-bold text-white">{connectedWallets.length}</p>
                </div>
                <FaWallet className="text-3xl text-purple-400" />
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-white/5 border-white/10 backdrop-blur-md">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm">Connected</p>
                  <p className="text-2xl font-bold text-green-400">
                    {connectedWallets.filter(w => w.status === 'connected').length}
                  </p>
                </div>
                <FaLink className="text-3xl text-green-400" />
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-white/5 border-white/10 backdrop-blur-md">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm">Total Value</p>
                  <p className="text-2xl font-bold text-white">
                    ${connectedWallets.reduce((sum, w) => sum + parseFloat(w.totalValue.replace('$', '').replace(',', '')), 0).toLocaleString()}
                  </p>
                </div>
                <FaChartLine className="text-3xl text-blue-400" />
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-white/5 border-white/10 backdrop-blur-md">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm">Total Transactions</p>
                  <p className="text-2xl font-bold text-white">
                    {connectedWallets.reduce((sum, w) => sum + w.transactions, 0)}
                  </p>
                </div>
                <FaHistory className="text-3xl text-orange-400" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-3 bg-white/10 border-white/20">
            <TabsTrigger value="overview" className="text-white data-[state=active]:bg-purple-600">Overview</TabsTrigger>
            <TabsTrigger value="details" className="text-white data-[state=active]:bg-purple-600">Details</TabsTrigger>
            <TabsTrigger value="security" className="text-white data-[state=active]:bg-purple-600">Security</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
              {connectedWallets.map((wallet) => (
                <Card key={wallet.id} className="bg-white/5 border-white/10 backdrop-blur-md hover:bg-white/10 transition-all duration-200">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        <span className="text-2xl mr-3 text-purple-400">{wallet.icon}</span>
                        <div>
                          <CardTitle className="text-white">{wallet.name}</CardTitle>
                          <CardDescription className="text-gray-400 capitalize">{wallet.type} wallet</CardDescription>
                        </div>
                      </div>
                      <Badge className={getStatusColor(wallet.status)}>
                        {wallet.status}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-gray-400 text-sm">Address:</span>
                        <div className="flex items-center">
                          <span className="font-mono text-white text-xs truncate max-w-32">
                            {wallet.address}
                          </span>
                          <Button 
                            size="icon" 
                            variant="ghost" 
                            className="ml-1 h-6 w-6 text-gray-400 hover:text-white"
                            onClick={() => copyToClipboard(wallet.address)}
                          >
                            <FaCopy className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                      
                      <div className="flex justify-between">
                        <span className="text-gray-400 text-sm">Balance:</span>
                        <span className="text-white font-semibold">{wallet.balance}</span>
                      </div>
                      
                      <div className="flex justify-between">
                        <span className="text-gray-400 text-sm">Network:</span>
                        <span className="text-white">{wallet.network}</span>
                      </div>
                      
                      <div className="flex justify-between">
                        <span className="text-gray-400 text-sm">Total Value:</span>
                        <span className="text-green-400 font-semibold">{wallet.totalValue}</span>
                      </div>
                      
                      <div className="flex justify-between">
                        <span className="text-gray-400 text-sm">Transactions:</span>
                        <span className="text-white">{wallet.transactions}</span>
                      </div>
                    </div>

                    <div className="flex space-x-2 pt-2">
                      {wallet.status === 'connected' ? (
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="flex-1 border-red-500/30 text-red-400 hover:bg-red-500/20"
                          onClick={() => handleDisconnect(wallet.id)}
                        >
                          Disconnect
                        </Button>
                      ) : (
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="flex-1 border-green-500/30 text-green-400 hover:bg-green-500/20"
                          onClick={() => handleReconnect(wallet.id)}
                        >
                          Reconnect
                        </Button>
                      )}
                      <Button 
                        variant="destructive" 
                        size="sm" 
                        className="flex-1"
                        onClick={() => handleRemove(wallet.id)}
                      >
                        <FaTrash className="mr-1 h-3 w-3" />
                        Remove
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="details" className="space-y-6">
            <Card className="bg-white/5 border-white/10 backdrop-blur-md">
              <CardHeader>
                <CardTitle className="text-white">Detailed Wallet Information</CardTitle>
                <CardDescription className="text-gray-300">
                  View detailed information about each connected wallet including connection history and usage statistics.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  {connectedWallets.map((wallet) => (
                    <div key={wallet.id} className="border border-white/10 rounded-lg p-6">
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center">
                          <span className="text-3xl mr-4 text-purple-400">{wallet.icon}</span>
                          <div>
                            <h3 className="text-xl font-bold text-white">{wallet.name}</h3>
                            <p className="text-gray-400 capitalize">{wallet.type} wallet</p>
                          </div>
                        </div>
                        <Badge className={getStatusColor(wallet.status)}>
                          {wallet.status}
                        </Badge>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-3">
                          <div className="flex justify-between">
                            <span className="text-gray-400">Wallet Address:</span>
                            <div className="flex items-center">
                              <span className="font-mono text-white text-sm">{wallet.address}</span>
                              <Button 
                                size="icon" 
                                variant="ghost" 
                                className="ml-2 h-6 w-6 text-gray-400 hover:text-white"
                                onClick={() => copyToClipboard(wallet.address)}
                              >
                                <FaCopy className="h-3 w-3" />
                              </Button>
                            </div>
                          </div>
                          
                          <div className="flex justify-between">
                            <span className="text-gray-400">Current Balance:</span>
                            <span className="text-white font-semibold">{wallet.balance}</span>
                          </div>
                          
                          <div className="flex justify-between">
                            <span className="text-gray-400">Network:</span>
                            <span className="text-white">{wallet.network}</span>
                          </div>
                          
                          <div className="flex justify-between">
                            <span className="text-gray-400">Total Value (USD):</span>
                            <span className="text-green-400 font-semibold">{wallet.totalValue}</span>
                          </div>
                        </div>
                        
                        <div className="space-y-3">
                          <div className="flex justify-between">
                            <span className="text-gray-400">Connected Since:</span>
                            <span className="text-white">{wallet.connectedAt}</span>
                          </div>
                          
                          <div className="flex justify-between">
                            <span className="text-gray-400">Last Used:</span>
                            <span className="text-white">{wallet.lastUsed}</span>
                          </div>
                          
                          <div className="flex justify-between">
                            <span className="text-gray-400">Total Transactions:</span>
                            <span className="text-white">{wallet.transactions}</span>
                          </div>
                          
                          <div className="flex justify-between">
                            <span className="text-gray-400">Wallet Type:</span>
                            <Badge className="bg-purple-500/20 text-purple-300 border-purple-500/30 capitalize">
                              {wallet.type}
                            </Badge>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="security" className="space-y-6">
            <Card className="bg-white/5 border-white/10 backdrop-blur-md">
              <CardHeader>
                <CardTitle className="text-white flex items-center">
                  <FaShieldAlt className="mr-2 text-red-400" />
                  Security Information
                </CardTitle>
                <CardDescription className="text-gray-300">
                  {isAdmin ? 'Admin access to sensitive wallet information. Handle with extreme care.' : 'Security settings and wallet verification.'}
                </CardDescription>
              </CardHeader>
              <CardContent>
                {isAdmin ? (
                  <div className="space-y-6">
                    <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-lg">
                      <p className="text-red-400 font-semibold mb-2">⚠️ Admin Access Warning</p>
                      <p className="text-red-300 text-sm">
                        You have access to sensitive wallet information including seed phrases and API keys. 
                        Never share this information with anyone. This data provides full access to wallet funds.
                      </p>
                    </div>
                    
                    {connectedWallets.map((wallet) => (
                      <div key={wallet.id} className="border border-white/10 rounded-lg p-6">
                        <div className="flex items-center mb-4">
                          <span className="text-2xl mr-3 text-purple-400">{wallet.icon}</span>
                          <h3 className="text-lg font-bold text-white">{wallet.name}</h3>
                        </div>
                        
                        <div className="space-y-4">
                          {wallet.seed && (
                            <div className="space-y-2">
                              <div className="flex items-center justify-between">
                                <span className="text-red-400 font-semibold">Seed Phrase:</span>
                                <div className="flex items-center space-x-2">
                                  <Button 
                                    size="sm" 
                                    variant="outline" 
                                    className="border-red-500/30 text-red-400 hover:bg-red-500/20"
                                    onClick={() => copyToClipboard(wallet.seed!)}
                                  >
                                    <FaCopy className="mr-1 h-3 w-3" />
                                    Copy
                                  </Button>
                                  <Button 
                                    size="sm" 
                                    variant="outline" 
                                    className="border-red-500/30 text-red-400 hover:bg-red-500/20"
                                  >
                                    <FaDownload className="mr-1 h-3 w-3" />
                                    Export
                                  </Button>
                                </div>
                              </div>
                              <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-3">
                                <p className="font-mono text-red-300 text-sm break-all">{wallet.seed}</p>
                              </div>
                            </div>
                          )}
                          
                          {wallet.apiKey && (
                            <div className="space-y-2">
                              <div className="flex items-center justify-between">
                                <span className="text-blue-400 font-semibold">API Key:</span>
                                <div className="flex items-center space-x-2">
                                  <Button 
                                    size="sm" 
                                    variant="outline" 
                                    className="border-blue-500/30 text-blue-400 hover:bg-blue-500/20"
                                    onClick={() => copyToClipboard(wallet.apiKey!)}
                                  >
                                    <FaCopy className="mr-1 h-3 w-3" />
                                    Copy
                                  </Button>
                                  <Button 
                                    size="sm" 
                                    variant="outline" 
                                    className="border-blue-500/30 text-blue-400 hover:bg-blue-500/20"
                                  >
                                    <FaKey className="mr-1 h-3 w-3" />
                                    Regenerate
                                  </Button>
                                </div>
                              </div>
                              <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-3">
                                <p className="font-mono text-blue-300 text-sm break-all">{wallet.apiKey}</p>
                              </div>
                            </div>
                          )}
                          
                          {!wallet.seed && !wallet.apiKey && (
                            <div className="text-center py-4">
                              <FaShieldAlt className="text-4xl text-gray-500 mx-auto mb-2" />
                              <p className="text-gray-400">No sensitive data for this wallet</p>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <FaShieldAlt className="text-6xl text-gray-500 mx-auto mb-4" />
                    <p className="text-gray-400">Security information is only available to administrators.</p>
                    <p className="text-gray-500 text-sm">Contact your administrator for access.</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
} 