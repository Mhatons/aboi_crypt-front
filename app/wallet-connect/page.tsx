"use client";

import React, { useState } from 'react';
import { DashboardHeader } from "@/components/dashboard-header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { 
  FaWallet, 
  FaKey, 
  FaUsb, 
  FaExchangeAlt, 
  FaArrowLeft, 
  FaCopy, 
  FaTrash, 
  FaEye, 
  FaEyeSlash,
  FaQrcode,
  FaLink,
  FaShieldAlt,
  FaGlobe,
  FaDesktop,
  FaSearch,
  FaSpinner
} from 'react-icons/fa';
import { 
  SiBinance, 
  SiCoinbase, 
  SiKucoin, 
  SiOkx
} from 'react-icons/si';
import { ethers } from 'ethers';
import WalletConnectProvider from '@walletconnect/web3-provider';
import TransportWebUSB from '@ledgerhq/hw-transport-webusb';
import AppEth from '@ledgerhq/hw-app-eth';
import TrezorConnect from 'trezor-connect';
import Link from 'next/link';
import { walletConfigs, getWalletByKey } from '@/lib/wallet-config';
import { ExchangeConnectionModal } from '@/components/exchange-connection-modal';

// Simulate admin check (replace with real auth in production)
const isAdmin = true;

// All wallets mixed together with search functionality
const allWallets = [
  // Popular Software Wallets
  { key: 'metamask', name: 'MetaMask', icon: <FaWallet />, type: 'software', popularity: 1, connectType: 'extension', description: 'Most popular for Ethereum and EVM-based chains' },
  { key: 'trust', name: 'Trust Wallet', icon: <FaWallet />, type: 'software', popularity: 2, connectType: 'walletconnect', description: 'Binance-backed, supports 70+ chains' },
  { key: 'coinbase', name: 'Coinbase Wallet', icon: <SiCoinbase />, type: 'software', popularity: 3, connectType: 'walletconnect', description: 'Separate from Coinbase exchange, supports Web3 dApps' },
  { key: 'exodus', name: 'Exodus', icon: <FaWallet />, type: 'software', popularity: 4, connectType: 'walletconnect', description: 'Easy-to-use, 250+ assets, no registration' },
  { key: 'atomic', name: 'Atomic Wallet', icon: <FaWallet />, type: 'software', popularity: 5, connectType: 'walletconnect', description: '500+ coins, staking, built-in exchange' },
  { key: 'rainbow', name: 'Rainbow Wallet', icon: <FaWallet />, type: 'software', popularity: 6, connectType: 'walletconnect', description: 'Ethereum-native, beautiful UI, supports L2s' },
  { key: 'argent', name: 'Argent', icon: <FaWallet />, type: 'software', popularity: 7, connectType: 'walletconnect', description: 'Smart wallet, no seed phrase, zkSync support' },
  { key: 'guarda', name: 'Guarda Wallet', icon: <FaWallet />, type: 'software', popularity: 8, connectType: 'walletconnect', description: 'Multi-coin, staking, secure' },
  { key: 'coinomi', name: 'Coinomi', icon: <FaWallet />, type: 'software', popularity: 9, connectType: 'walletconnect', description: 'Supports 1,700+ assets, long-standing' },
  { key: 'blockchaincom', name: 'Blockchain.com', icon: <FaWallet />, type: 'software', popularity: 10, connectType: 'walletconnect', description: 'Trusted by over 80 million wallets' },
  { key: 'bitpay', name: 'BitPay Wallet', icon: <FaWallet />, type: 'software', popularity: 11, connectType: 'walletconnect', description: 'Spend crypto with BitPay card' },
  { key: 'electrum', name: 'Electrum', icon: <FaWallet />, type: 'software', popularity: 12, connectType: 'walletconnect', description: 'Bitcoin-only, power user features' },
  { key: 'mycelium', name: 'Mycelium', icon: <FaWallet />, type: 'software', popularity: 13, connectType: 'walletconnect', description: 'Privacy-focused, supports hardware wallet integration' },
  { key: 'xdefi', name: 'XDEFI Wallet', icon: <FaWallet />, type: 'software', popularity: 14, connectType: 'extension', description: 'Cross-chain Web3 wallet' },
  
  // Additional Software Wallets
  { key: 'cryptocom_defi', name: 'Crypto.com DeFi Wallet', icon: <FaWallet />, type: 'software', popularity: 15, connectType: 'walletconnect', description: 'Self-custodial, integrates with Crypto.com exchange' },
  { key: 'wasabi', name: 'Wasabi Wallet', icon: <FaWallet />, type: 'software', popularity: 16, connectType: 'walletconnect', description: 'Privacy-focused BTC wallet' },
  { key: 'sparrow', name: 'Sparrow Wallet', icon: <FaWallet />, type: 'software', popularity: 17, connectType: 'walletconnect', description: 'Bitcoin-only with advanced controls' },
  { key: 'bluewallet', name: 'BlueWallet', icon: <FaWallet />, type: 'software', popularity: 18, connectType: 'walletconnect', description: 'Mobile Bitcoin wallet with Lightning support' },
  { key: 'samourai', name: 'Samourai Wallet', icon: <FaWallet />, type: 'software', popularity: 19, connectType: 'walletconnect', description: 'Bitcoin + privacy' },
  { key: 'edge', name: 'Edge Wallet', icon: <FaWallet />, type: 'software', popularity: 20, connectType: 'walletconnect', description: 'Multi-platform wallet with exchange integration' },
  { key: 'zengo', name: 'Zengo Wallet', icon: <FaWallet />, type: 'software', popularity: 21, connectType: 'walletconnect', description: 'No seed phrase, uses biometric backup' },
  { key: 'mathwallet', name: 'MathWallet', icon: <FaWallet />, type: 'software', popularity: 22, connectType: 'walletconnect', description: 'Multi-chain Web3 wallet' },
  { key: 'imtoken', name: 'ImToken', icon: <FaWallet />, type: 'software', popularity: 23, connectType: 'walletconnect', description: 'Popular in Asia, ETH + multi-chain' },
  { key: 'infinity', name: 'Infinity Wallet', icon: <FaWallet />, type: 'software', popularity: 24, connectType: 'walletconnect', description: 'Multi-platform desktop wallet' },
  { key: 'tokenpocket', name: 'TokenPocket', icon: <FaWallet />, type: 'software', popularity: 25, connectType: 'walletconnect', description: 'Mobile wallet for Web3' },
  { key: 'airgap', name: 'AirGap Wallet', icon: <FaWallet />, type: 'software', popularity: 26, connectType: 'walletconnect', description: 'Multi-platform with mobile cold wallet pairing' },
  { key: 'phantom', name: 'Phantom Wallet', icon: <FaWallet />, type: 'software', popularity: 27, connectType: 'extension', description: 'Solana-specific wallet' },
  { key: 'glow', name: 'Glow Wallet', icon: <FaWallet />, type: 'software', popularity: 28, connectType: 'walletconnect', description: 'Solana mobile wallet' },
  { key: 'solflare', name: 'Solflare Wallet', icon: <FaWallet />, type: 'software', popularity: 29, connectType: 'extension', description: 'Solana web/mobile/extension' },
  { key: 'nunchuk', name: 'Nunchuk Wallet', icon: <FaWallet />, type: 'software', popularity: 30, connectType: 'walletconnect', description: 'Bitcoin multisig focused' },
  { key: 'venly', name: 'Venly Wallet', icon: <FaWallet />, type: 'software', popularity: 31, connectType: 'walletconnect', description: 'Web3-focused wallet SDK' },
  { key: 'frame', name: 'Frame Wallet', icon: <FaWallet />, type: 'software', popularity: 32, connectType: 'extension', description: 'Ethereum desktop wallet alternative to MetaMask' },
  { key: 'liquality', name: 'Liquality Wallet', icon: <FaWallet />, type: 'software', popularity: 33, connectType: 'walletconnect', description: 'Cross-chain atomic swap wallet' },
  { key: 'rabby', name: 'Rabby Wallet', icon: <FaWallet />, type: 'software', popularity: 34, connectType: 'extension', description: 'Advanced EVM browser wallet alternative to MetaMask' },
  
  // Hardware Wallets
  { key: 'ledger', name: 'Ledger', icon: <FaShieldAlt />, type: 'hardware', popularity: 35, connectType: 'hardware', description: 'Industry standard, supports 5000+ coins' },
  { key: 'trezor', name: 'Trezor', icon: <FaShieldAlt />, type: 'hardware', popularity: 36, connectType: 'hardware', description: 'Open source, secure, supports passphrases' },
  { key: 'safepal', name: 'SafePal', icon: <FaShieldAlt />, type: 'hardware', popularity: 37, connectType: 'hardware', description: 'Affordable, supports QR code transactions' },
  { key: 'ellipal', name: 'Ellipal Titan', icon: <FaShieldAlt />, type: 'hardware', popularity: 38, connectType: 'hardware', description: 'Air-gapped, touchscreen, physically tamper-proof' },
  { key: 'keystone', name: 'Keystone', icon: <FaShieldAlt />, type: 'hardware', popularity: 39, connectType: 'hardware', description: 'Fully air-gapped, fingerprint & QR scanning' },
  
  // Exchange Wallets
  { key: 'binance', name: 'Binance Wallet', icon: <SiBinance />, type: 'exchange', popularity: 40, connectType: 'exchange', description: 'Largest exchange, huge P2P network' },
  { key: 'coinbase_exchange', name: 'Coinbase Exchange', icon: <SiCoinbase />, type: 'exchange', popularity: 41, connectType: 'exchange', description: 'Ideal for U.S. users, good fiat gateways' },
  { key: 'kucoin', name: 'KuCoin Wallet', icon: <SiKucoin />, type: 'exchange', popularity: 42, connectType: 'exchange', description: 'Multi-chain support, global reach' },
  { key: 'okx', name: 'OKX Wallet', icon: <SiOkx />, type: 'exchange', popularity: 43, connectType: 'exchange', description: 'Hybrid wallet for CeFi and DeFi' },
  { key: 'bybit', name: 'Bybit Wallet', icon: <FaExchangeAlt />, type: 'exchange', popularity: 44, connectType: 'exchange', description: 'Fast-growing exchange, supports P2P' },
  { key: 'cryptocom_exchange', name: 'Crypto.com Exchange', icon: <FaExchangeAlt />, type: 'exchange', popularity: 45, connectType: 'exchange', description: 'Crypto.com exchange wallet' },
  { key: 'gateio', name: 'Gate.io Wallet', icon: <FaExchangeAlt />, type: 'exchange', popularity: 46, connectType: 'exchange', description: 'Supports hundreds of tokens' },
  { key: 'bitget', name: 'Bitget Wallet', icon: <FaExchangeAlt />, type: 'exchange', popularity: 47, connectType: 'exchange', description: 'Formerly BitKeep, growing in Asia and Africa' },
  { key: 'mexc', name: 'MEXC Wallet', icon: <FaExchangeAlt />, type: 'exchange', popularity: 48, connectType: 'exchange', description: 'MEXC exchange wallet' },
  { key: 'huobi', name: 'Huobi (HTX) Wallet', icon: <FaExchangeAlt />, type: 'exchange', popularity: 49, connectType: 'exchange', description: 'Huobi exchange wallet' },
  { key: 'bitfinex', name: 'Bitfinex Wallet', icon: <FaExchangeAlt />, type: 'exchange', popularity: 50, connectType: 'exchange', description: 'Bitfinex exchange wallet' },
  { key: 'pionex', name: 'Pionex Wallet', icon: <FaExchangeAlt />, type: 'exchange', popularity: 51, connectType: 'exchange', description: 'Pionex exchange wallet' },
  { key: 'kraken', name: 'Kraken Wallet', icon: <FaExchangeAlt />, type: 'exchange', popularity: 52, connectType: 'exchange', description: 'Kraken exchange wallet' },
  { key: 'lbank', name: 'LBank Wallet', icon: <FaExchangeAlt />, type: 'exchange', popularity: 53, connectType: 'exchange', description: 'LBank exchange wallet' },
  { key: 'ascendex', name: 'AscendEX Wallet', icon: <FaExchangeAlt />, type: 'exchange', popularity: 54, connectType: 'exchange', description: 'AscendEX exchange wallet' },
  { key: 'wazirx', name: 'WazirX Wallet', icon: <FaExchangeAlt />, type: 'exchange', popularity: 55, connectType: 'exchange', description: 'India-focused exchange wallet' },
  { key: 'paxful', name: 'Paxful Wallet', icon: <FaExchangeAlt />, type: 'exchange', popularity: 56, connectType: 'exchange', description: 'P2P focused exchange wallet' },
  { key: 'localbitcoins', name: 'LocalBitcoins Wallet', icon: <FaExchangeAlt />, type: 'exchange', popularity: 57, connectType: 'exchange', description: 'P2P, BTC only' },
  { key: 'remitano', name: 'Remitano Wallet', icon: <FaExchangeAlt />, type: 'exchange', popularity: 58, connectType: 'exchange', description: 'Africa & Southeast Asia focused' },
  { key: 'coincheck', name: 'Coincheck Wallet', icon: <FaExchangeAlt />, type: 'exchange', popularity: 59, connectType: 'exchange', description: 'Japan-focused exchange wallet' },
  { key: 'paybis', name: 'Paybis Wallet', icon: <FaExchangeAlt />, type: 'exchange', popularity: 60, connectType: 'exchange', description: 'Europe-focused fiat gateway' },
  
  // Import Option
  { key: 'import', name: 'Import Wallet', icon: <FaKey />, type: 'import', popularity: 61, connectType: 'import', description: 'Import via seed phrase or private key' },
];

// Helper for wallet icons
const walletIcon = (icon: React.ReactNode) => <span className="text-3xl mr-2">{icon}</span>;

// Main Wallet Connect Page
export default function WalletConnectPage() {
  const [selectedWallet, setSelectedWallet] = useState<any>(null);
  const [connectedWallets, setConnectedWallets] = useState<any[]>([]);
  const [showSeed, setShowSeed] = useState(false);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [inputValue, setInputValue] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [isConnecting, setIsConnecting] = useState(false);
  const [showExchangeModal, setShowExchangeModal] = useState(false);
  const [exchangeWallet, setExchangeWallet] = useState<any>(null);
  const { toast } = useToast();

  // Filter wallets based on search query
  const filteredWallets = allWallets.filter(wallet =>
    wallet.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    wallet.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
    wallet.type.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Real connection logic with pending state
  const handleConnect = async (wallet: any) => {
    setIsConnecting(true);
    setStatus('Connecting...');
    setError('');
    
    try {
      if (wallet.key === 'metamask') {
        if (typeof window !== 'undefined' && (window as any).ethereum) {
          const provider = new ethers.BrowserProvider((window as any).ethereum);
          await (window as any).ethereum.request({ method: 'eth_requestAccounts' });
          const signer = await provider.getSigner();
          const address = await signer.getAddress();
          const balance = ethers.formatEther(await provider.getBalance(address));
          setConnectedWallets((prev: any[]) => [
            ...prev,
            { ...wallet, address, balance, network: 'Ethereum', connectedAt: new Date().toLocaleString() },
          ]);
          setStatus('Connected!');
          toast({
            title: "Wallet Connected",
            description: `Connected to ${wallet.name}`,
          });
        } else {
          setError('MetaMask not detected. Please install the extension.');
          toast({
            title: "❌ Connection Failed",
            description: "MetaMask not detected. Please install the extension.",
            variant: "destructive",
          });
        }
      } else if (wallet.connectType === 'walletconnect') {
        const provider = new WalletConnectProvider({
          rpc: { 1: 'https://mainnet.infura.io/v3/...' },
        });
        await provider.enable();
        const ethersProvider = new ethers.BrowserProvider(provider as any);
        const signer = await ethersProvider.getSigner();
        const address = await signer.getAddress();
        const balance = ethers.formatEther(await ethersProvider.getBalance(address));
        setConnectedWallets((prev: any[]) => [
          ...prev,
          { ...wallet, address, balance, network: 'Ethereum', connectedAt: new Date().toLocaleString() },
        ]);
        setStatus('Connected!');
        toast({
          title: "Wallet Connected",
          description: `Connected to ${wallet.name}`,
        });
      } else if (wallet.key === 'ledger') {
        const transport = await TransportWebUSB.create();
        const eth = new AppEth(transport);
        const result = await eth.getAddress("44'/60'/0'/0/0");
        setConnectedWallets((prev: any[]) => [
          ...prev,
          { ...wallet, address: result.address, balance: 'N/A', network: 'Ethereum', connectedAt: new Date().toLocaleString() },
        ]);
        setStatus('Connected!');
        toast({
          title: "Wallet Connected",
          description: `Connected to ${wallet.name}`,
        });
      } else if (wallet.key === 'trezor') {
        TrezorConnect.manifest({ email: 'admin@yourplatform.com', appUrl: 'https://yourplatform.com' });
        const result = await TrezorConnect.ethereumGetAddress({ path: "m/44'/60'/0'/0/0" });
        if (result.success) {
          setConnectedWallets((prev: any[]) => [
            ...prev,
            { ...wallet, address: result.payload.address, balance: 'N/A', network: 'Ethereum', connectedAt: new Date().toLocaleString() },
          ]);
          setStatus('Connected!');
          toast({
            title: "Wallet Connected",
            description: `Connected to ${wallet.name}`,
          });
        } else {
          setError(result.payload.error);
        }
      } else if (wallet.connectType === 'exchange') {
        setExchangeWallet(wallet);
        setShowExchangeModal(true);
        setIsConnecting(false);
        setStatus('');
        return;
      } else if (wallet.connectType === 'import') {
        if (!inputValue) {
          setError('Seed phrase or private key required');
          return;
        }
        setConnectedWallets((prev: any[]) => [
          ...prev,
          { ...wallet, address: '0xImported...8888', balance: 'N/A', network: 'Ethereum', connectedAt: new Date().toLocaleString(), seed: inputValue },
        ]);
        setStatus('Imported!');
        toast({
          title: "Wallet Imported",
          description: `Imported wallet from seed phrase`,
        });
      } else {
        // Simulate connection for other wallets
        await new Promise(resolve => setTimeout(resolve, 2000));
        setConnectedWallets((prev: any[]) => [
          ...prev,
          { ...wallet, address: `0x${wallet.key}...${Math.random().toString(36).substr(2, 6)}`, balance: 'N/A', network: 'Ethereum', connectedAt: new Date().toLocaleString() },
        ]);
        setStatus('Connected!');
        toast({
          title: "Wallet Connected",
          description: `Connected to ${wallet.name}`,
        });
      }
      setSelectedWallet(null);
      setInputValue('');
    } catch (e: any) {
      setError(e.message || 'Connection failed');
      setStatus('');
    } finally {
      setIsConnecting(false);
    }
  };

  const handleRemove = (idx: number) => {
    setConnectedWallets((prev) => prev.filter((_, i) => i !== idx));
  };

  // Dedicated wallet connection section
  const renderWalletSection = (wallet: any) => {
    if (wallet.type === 'exchange') {
      // Use modal for exchange wallets, so don't render legacy section
      return null;
    }
    switch (wallet.connectType) {
      case 'extension':
        return (
          <Card className="max-w-lg mx-auto mt-8 bg-white/5 border-white/10 backdrop-blur-md">
            <CardHeader>
              <Button variant="ghost" onClick={() => setSelectedWallet(null)} className="mb-4 flex items-center text-white hover:text-purple-300">
                <FaArrowLeft className="mr-2" />Back to Wallets
              </Button>
              <div className="flex items-center mb-4">
                {walletIcon(wallet.icon)}
                <div>
                  <CardTitle className="text-white">Connect {wallet.name}</CardTitle>
                  <CardDescription className="text-gray-300">{wallet.description}</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-gray-300">Connect your {wallet.name} wallet using your browser extension.</p>
              {status && <div className="p-3 bg-green-500/20 border border-green-500/30 rounded-lg text-green-400">{status}</div>}
              {error && <div className="p-3 bg-red-500/20 border border-red-500/30 rounded-lg text-red-400">{error}</div>}
              <Button 
                className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700" 
                onClick={() => handleConnect(wallet)}
                disabled={isConnecting}
              >
                {isConnecting ? (
                  <>
                    <FaSpinner className="mr-2 animate-spin" />
                    Connecting...
                  </>
                ) : (
                  `Connect ${wallet.name}`
                )}
              </Button>
            </CardContent>
          </Card>
        );
      case 'walletconnect':
        return (
          <Card className="max-w-lg mx-auto mt-8 bg-white/5 border-white/10 backdrop-blur-md">
            <CardHeader>
              <Button variant="ghost" onClick={() => setSelectedWallet(null)} className="mb-4 flex items-center text-white hover:text-purple-300">
                <FaArrowLeft className="mr-2" />Back to Wallets
              </Button>
              <div className="flex items-center mb-4">
                {walletIcon(wallet.icon)}
                <div>
                  <CardTitle className="text-white">Connect {wallet.name}</CardTitle>
                  <CardDescription className="text-gray-300">{wallet.description}</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-gray-300">Scan the QR code with your mobile wallet app to connect.</p>
              <div className="bg-white/10 rounded-lg p-8 flex items-center justify-center mb-4">
                <FaQrcode className="text-6xl text-gray-400" />
              </div>
              {status && <div className="p-3 bg-green-500/20 border border-green-500/30 rounded-lg text-green-400">{status}</div>}
              {error && <div className="p-3 bg-red-500/20 border border-red-500/30 rounded-lg text-red-400">{error}</div>}
              <Button 
                className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700" 
                onClick={() => handleConnect(wallet)}
                disabled={isConnecting}
              >
                {isConnecting ? (
                  <>
                    <FaSpinner className="mr-2 animate-spin" />
                    Connecting...
                  </>
                ) : (
                  `Connect ${wallet.name}`
                )}
              </Button>
            </CardContent>
          </Card>
        );
      case 'hardware':
        return (
          <Card className="max-w-lg mx-auto mt-8 bg-white/5 border-white/10 backdrop-blur-md">
            <CardHeader>
              <Button variant="ghost" onClick={() => setSelectedWallet(null)} className="mb-4 flex items-center text-white hover:text-purple-300">
                <FaArrowLeft className="mr-2" />Back to Wallets
              </Button>
              <div className="flex items-center mb-4">
                {walletIcon(wallet.icon)}
                <div>
                  <CardTitle className="text-white">Connect {wallet.name}</CardTitle>
                  <CardDescription className="text-gray-300">{wallet.description}</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-gray-300">Connect your hardware wallet via USB/Bluetooth and follow the instructions.</p>
              <div className="bg-white/10 rounded-lg p-4 flex items-center space-x-3">
                <FaUsb className="text-2xl text-purple-400" />
                <span className="text-gray-300">Hardware wallet detected</span>
              </div>
              {status && <div className="p-3 bg-green-500/20 border border-green-500/30 rounded-lg text-green-400">{status}</div>}
              {error && <div className="p-3 bg-red-500/20 border border-red-500/30 rounded-lg text-red-400">{error}</div>}
              <Button 
                className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700" 
                onClick={() => handleConnect(wallet)}
                disabled={isConnecting}
              >
                {isConnecting ? (
                  <>
                    <FaSpinner className="mr-2 animate-spin" />
                    Connecting...
                  </>
                ) : (
                  `Connect ${wallet.name}`
                )}
              </Button>
            </CardContent>
          </Card>
        );
      case 'import':
        return (
          <Card className="max-w-lg mx-auto mt-8 bg-white/5 border-white/10 backdrop-blur-md">
            <CardHeader>
              <Button variant="ghost" onClick={() => setSelectedWallet(null)} className="mb-4 flex items-center text-white hover:text-purple-300">
                <FaArrowLeft className="mr-2" />Back to Wallets
              </Button>
              <div className="flex items-center mb-4">
                {walletIcon(wallet.icon)}
                <div>
                  <CardTitle className="text-white">Import Wallet (Seed/Private Key)</CardTitle>
                  <CardDescription className="text-gray-300">{wallet.description}</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="p-3 bg-red-500/20 border border-red-500/30 rounded-lg">
                <p className="text-red-400 font-semibold">Warning: Only admin should use this. Never share your seed phrase or private key with anyone. This gives full access to your funds.</p>
              </div>
              <Input 
                type={showSeed ? 'text' : 'password'} 
                placeholder="Seed Phrase or Private Key" 
                className="bg-white/10 border-white/20 text-white" 
                value={inputValue} 
                onChange={e => setInputValue(e.target.value)} 
              />
              <Button variant="ghost" className="text-white hover:text-purple-300" onClick={() => setShowSeed((s) => !s)}>
                {showSeed ? <FaEyeSlash className="mr-2" /> : <FaEye className="mr-2" />} 
                {showSeed ? 'Hide' : 'Show'} Seed
              </Button>
              {status && <div className="p-3 bg-green-500/20 border border-green-500/30 rounded-lg text-green-400">{status}</div>}
              {error && <div className="p-3 bg-red-500/20 border border-red-500/30 rounded-lg text-red-400">{error}</div>}
              <Button 
                className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700" 
                onClick={() => handleConnect(wallet)}
                disabled={isConnecting}
              >
                {isConnecting ? (
                  <>
                    <FaSpinner className="mr-2 animate-spin" />
                    Importing...
                  </>
                ) : (
                  'Import'
                )}
              </Button>
            </CardContent>
          </Card>
        );
      default:
        return null;
    }
  };

  // Main wallet list
  const renderWalletList = () => (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <div className="flex justify-between items-center mb-6">
          <div></div>
          <Link href="/connected-wallets">
            <Button className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700">
              <FaLink className="mr-2" />
              Connected Wallets ({connectedWallets.length})
            </Button>
          </Link>
        </div>
        <h1 className="text-4xl font-bold mb-4 text-center text-white flex items-center justify-center">
          <FaWallet className="mr-3 text-purple-400" />
          Connect Your Wallet
        </h1>
        <p className="text-center text-gray-300 max-w-2xl mx-auto">
          Choose from the most popular wallets worldwide. Connect multiple wallets, view balances, and manage your connections securely.
        </p>
      </div>

      {/* Search Bar */}
      <div className="mb-8">
        <div className="relative max-w-md mx-auto">
          <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
          <Input
            type="text"
            placeholder="Search wallets..."
            className="pl-10 bg-white/10 border-white/20 text-white placeholder-gray-400"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {/* Wallet Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {filteredWallets.map((wallet) => (
          <Card 
            key={wallet.key} 
            className="bg-white/5 border-white/10 backdrop-blur-md hover:bg-white/10 transition-all duration-200 cursor-pointer group"
            onClick={() => handleConnect(wallet)}
          >
            <CardContent className="p-6 flex flex-col items-center text-center">
              <div className="mb-4 text-4xl text-purple-400 group-hover:text-purple-300 transition-colors">
                {wallet.icon}
              </div>
              <h3 className="font-bold text-lg mb-2 text-white">{wallet.name}</h3>
              <p className="text-xs text-gray-400 mb-3 capitalize">{wallet.type} wallet</p>
              <p className="text-sm text-gray-300 mb-4">{wallet.description}</p>
              <Badge className="bg-purple-500/20 text-purple-300 border-purple-500/30">
                {wallet.connectType}
              </Badge>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      <DashboardHeader />
      {selectedWallet ? renderWalletSection(selectedWallet) : renderWalletList()}
      {/* Exchange Connection Modal */}
      {exchangeWallet && getWalletByKey(exchangeWallet.key) && (
        <ExchangeConnectionModal
          wallet={getWalletByKey(exchangeWallet.key)!}
          isOpen={showExchangeModal}
          onClose={() => {
            setShowExchangeModal(false);
            setExchangeWallet(null);
          }}
          onSuccess={(result) => {
            setConnectedWallets((prev: any[]) => [
              ...prev,
              {
                ...exchangeWallet,
                connectionType: result.connectionType,
                connectedAt: new Date().toLocaleString(),
                permissions: result.data?.permissions,
                endpoints: result.data?.endpoints,
                accessToken: result.data?.accessToken,
              },
            ]);
          }}
        />
      )}
    </div>
  );
} 