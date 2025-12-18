"use client";

import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  FaKey, 
  FaShieldAlt, 
  FaGlobe, 
  FaEye, 
  FaEyeSlash, 
  FaSpinner,
  FaCheckCircle,
  FaExclamationTriangle,
  FaInfoCircle,
  FaExternalLinkAlt,
  FaCopy,
  FaTrash
} from 'react-icons/fa';
import { WalletConfig, getWalletByKey } from '@/lib/wallet-config';
import { 
  exchangeConnectionService, 
  ApiKeyCredentials, 
  ConnectionResult 
} from '@/lib/exchange-connection';

interface ExchangeConnectionModalProps {
  wallet: WalletConfig;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (result: ConnectionResult) => void;
}

export function ExchangeConnectionModal({
  wallet,
  isOpen,
  onClose,
  onSuccess
}: ExchangeConnectionModalProps) {
  const [activeTab, setActiveTab] = useState<'apiKey' | 'oauth2'>('apiKey');
  const [isConnecting, setIsConnecting] = useState(false);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  
  // API Key form state
  const [apiKey, setApiKey] = useState('');
  const [secretKey, setSecretKey] = useState('');
  const [passphrase, setPassphrase] = useState('');
  const [showSecretKey, setShowSecretKey] = useState(false);
  const [showPassphrase, setShowPassphrase] = useState(false);
  
  // OAuth2 state
  const [oauthStatus, setOauthStatus] = useState<'idle' | 'redirecting' | 'processing'>('idle');

  // Check if wallet supports both methods
  const supportsApiKey = wallet.supportedMethods.apiKey?.supported;
  const supportsOAuth2 = wallet.supportedMethods.oauth2?.supported;
  const supportsBoth = supportsApiKey && supportsOAuth2;

  // Set initial tab based on supported methods
  useEffect(() => {
    if (supportsBoth) {
      setActiveTab('apiKey'); // Default to API Key
    } else if (supportsApiKey) {
      setActiveTab('apiKey');
    } else if (supportsOAuth2) {
      setActiveTab('oauth2');
    }
  }, [supportsApiKey, supportsOAuth2, supportsBoth]);

  // Reset form when modal opens/closes
  useEffect(() => {
    if (!isOpen) {
      resetForm();
    }
  }, [isOpen]);

  const resetForm = () => {
    setApiKey('');
    setSecretKey('');
    setPassphrase('');
    setShowSecretKey(false);
    setShowPassphrase(false);
    setStatus('');
    setError('');
    setIsConnecting(false);
    setOauthStatus('idle');
  };

  const handleApiKeyConnect = async () => {
    if (!apiKey || !secretKey) {
      setError('API Key and Secret Key are required');
      return;
    }

    setIsConnecting(true);
    setError('');
    setStatus('Validating credentials...');

    try {
      const credentials: ApiKeyCredentials = {
        apiKey,
        secretKey,
        ...(passphrase && { passphrase })
      };

      const result = await exchangeConnectionService.connectWithApiKey(wallet.key, credentials);
      
      if (result.success) {
        setStatus('Connected successfully!');
        setTimeout(() => {
          onSuccess(result);
          onClose();
        }, 1500);
      } else {
        setError(result.error || 'Connection failed');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Connection failed');
    } finally {
      setIsConnecting(false);
    }
  };

  const handleOAuth2Connect = async () => {
    setOauthStatus('redirecting');
    setError('');
    setStatus('Redirecting to OAuth provider...');

    try {
      const result = await exchangeConnectionService.initiateOAuth2Flow(wallet.key);
      
      if (!result.success) {
        setError(result.error || 'OAuth2 initiation failed');
        setOauthStatus('idle');
      }
      // If successful, the user will be redirected to the OAuth provider
    } catch (err) {
      setError(err instanceof Error ? err.message : 'OAuth2 initiation failed');
      setOauthStatus('idle');
    }
  };

  const getIconComponent = (iconName: string) => {
    // This would need to be implemented based on your icon library
    return <FaGlobe />;
  };

  if (!supportsApiKey && !supportsOAuth2) {
    return (
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {getIconComponent(wallet.icon)}
              {wallet.name}
            </DialogTitle>
          </DialogHeader>
          <Alert>
            <FaExclamationTriangle className="h-4 w-4" />
            <AlertDescription>
              This wallet does not support API Key or OAuth2 connections.
            </AlertDescription>
          </Alert>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent
        className="max-w-2xl border-none shadow-2xl rounded-2xl p-0 bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 text-white overflow-y-auto hide-scrollbar"
        style={{ maxHeight: '80vh' }}
      >
        <style>{`
          .hide-scrollbar::-webkit-scrollbar { display: none; }
          .hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
        `}</style>
        <div className="p-8">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3 text-white">
              {getIconComponent(wallet.icon)}
              <div>
                <div className="text-xl font-bold text-white">Connect {wallet.name}</div>
                <div className="text-sm text-purple-300">{wallet.description}</div>
              </div>
            </DialogTitle>
          </DialogHeader>

          {/* Connection Methods Tabs */}
          {supportsBoth && (
            <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as 'apiKey' | 'oauth2')}>
              <TabsList className="grid w-full grid-cols-2 bg-white/10 rounded-lg mb-6">
                <TabsTrigger value="apiKey" className="flex items-center gap-2 text-white">
                  <FaKey className="h-4 w-4" />
                  API Key
                </TabsTrigger>
                <TabsTrigger value="oauth2" className="flex items-center gap-2 text-white">
                  <FaShieldAlt className="h-4 w-4" />
                  OAuth2
                </TabsTrigger>
              </TabsList>

              <TabsContent value="apiKey" className="mt-6">
                <ApiKeyConnectionForm
                  wallet={wallet}
                  apiKey={apiKey}
                  setApiKey={setApiKey}
                  secretKey={secretKey}
                  setSecretKey={setSecretKey}
                  passphrase={passphrase}
                  setPassphrase={setPassphrase}
                  showSecretKey={showSecretKey}
                  setShowSecretKey={setShowSecretKey}
                  showPassphrase={showPassphrase}
                  setShowPassphrase={setShowPassphrase}
                  isConnecting={isConnecting}
                  onConnect={handleApiKeyConnect}
                />
              </TabsContent>

              <TabsContent value="oauth2" className="mt-6">
                <OAuth2ConnectionForm
                  wallet={wallet}
                  oauthStatus={oauthStatus}
                  onConnect={handleOAuth2Connect}
                />
              </TabsContent>
            </Tabs>
          )}

          {/* Single Method Display */}
          {!supportsBoth && (
            <div className="mt-6">
              {supportsApiKey && (
                <ApiKeyConnectionForm
                  wallet={wallet}
                  apiKey={apiKey}
                  setApiKey={setApiKey}
                  secretKey={secretKey}
                  setSecretKey={setSecretKey}
                  passphrase={passphrase}
                  setPassphrase={setPassphrase}
                  showSecretKey={showSecretKey}
                  setShowSecretKey={setShowSecretKey}
                  showPassphrase={showPassphrase}
                  setShowPassphrase={setShowPassphrase}
                  isConnecting={isConnecting}
                  onConnect={handleApiKeyConnect}
                />
              )}

              {supportsOAuth2 && (
                <OAuth2ConnectionForm
                  wallet={wallet}
                  oauthStatus={oauthStatus}
                  onConnect={handleOAuth2Connect}
                />
              )}
            </div>
          )}

          {/* Status Messages */}
          {status && (
            <Alert className="mt-4 bg-green-500/10 border-green-500/30 text-green-300">
              <FaCheckCircle className="h-4 w-4" />
              <AlertDescription>{status}</AlertDescription>
            </Alert>
          )}

          {error && (
            <Alert variant="destructive" className="mt-4 bg-red-500/10 border-red-500/30 text-red-300">
              <FaExclamationTriangle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

// API Key Connection Form Component
interface ApiKeyConnectionFormProps {
  wallet: WalletConfig;
  apiKey: string;
  setApiKey: (value: string) => void;
  secretKey: string;
  setSecretKey: (value: string) => void;
  passphrase: string;
  setPassphrase: (value: string) => void;
  showSecretKey: boolean;
  setShowSecretKey: (value: boolean) => void;
  showPassphrase: boolean;
  setShowPassphrase: (value: boolean) => void;
  isConnecting: boolean;
  onConnect: () => void;
}

function ApiKeyConnectionForm({
  wallet,
  apiKey,
  setApiKey,
  secretKey,
  setSecretKey,
  passphrase,
  setPassphrase,
  showSecretKey,
  setShowSecretKey,
  showPassphrase,
  setShowPassphrase,
  isConnecting,
  onConnect
}: ApiKeyConnectionFormProps) {
  const apiKeyConfig = wallet.supportedMethods.apiKey;
  const copyToClipboard = (text: string) => navigator.clipboard.writeText(text);

  return (
    <div className="space-y-6">
      {/* Security Warning */}
      <Alert>
        <FaInfoCircle className="h-4 w-4" />
        <AlertDescription>
          <strong>Security Notice:</strong> Your API credentials will be encrypted and stored securely. 
          Only enable the permissions you need for this application.
        </AlertDescription>
      </Alert>

      {/* API Key Input */}
      <div className="space-y-2">
        <Label htmlFor="apiKey">API Key *</Label>
        <div className="relative">
          <Input
            id="apiKey"
            type="text"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            placeholder="Enter your API Key"
            className="pr-10 text-base placeholder:text-gray-500 bg-white/10 text-white"
          />
          {apiKey && (
            <Button
              variant="ghost"
              size="sm"
              className="absolute right-1 top-1 h-8 w-8 p-0"
              onClick={() => copyToClipboard(apiKey)}
            >
              <FaCopy className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>

      {/* Secret Key Input */}
      <div className="space-y-2">
        <Label htmlFor="secretKey">Secret Key *</Label>
        <div className="relative">
          <Input
            id="secretKey"
            type={showSecretKey ? 'text' : 'password'}
            value={secretKey}
            onChange={(e) => setSecretKey(e.target.value)}
            placeholder="Enter your Secret Key"
            className="pr-20 text-base placeholder:text-gray-500 bg-white/10 text-white"
          />
          <div className="absolute right-1 top-1 flex gap-1">
            <Button
              variant="ghost"
              size="sm"
              className="h-8 w-8 p-0"
              onClick={() => setShowSecretKey(!showSecretKey)}
            >
              {showSecretKey ? <FaEyeSlash className="h-4 w-4" /> : <FaEye className="h-4 w-4" />}
            </Button>
            {secretKey && (
              <Button
                variant="ghost"
                size="sm"
                className="h-8 w-8 p-0"
                onClick={() => copyToClipboard(secretKey)}
              >
                <FaCopy className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Passphrase Input (for exchanges like KuCoin) */}
      {apiKeyConfig?.permissions.includes('Passphrase') && (
        <div className="space-y-2">
          <Label htmlFor="passphrase">Passphrase</Label>
          <div className="relative">
            <Input
              id="passphrase"
              type={showPassphrase ? 'text' : 'password'}
              value={passphrase}
              onChange={(e) => setPassphrase(e.target.value)}
              placeholder="Enter your Passphrase (if required)"
              className="pr-20 text-base placeholder:text-gray-500 bg-white/10 text-white"
            />
            <div className="absolute right-1 top-1 flex gap-1">
              <Button
                variant="ghost"
                size="sm"
                className="h-8 w-8 p-0"
                onClick={() => setShowPassphrase(!showPassphrase)}
              >
                {showPassphrase ? <FaEyeSlash className="h-4 w-4" /> : <FaEye className="h-4 w-4" />}
              </Button>
              {passphrase && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 w-8 p-0"
                  onClick={() => copyToClipboard(passphrase)}
                >
                  <FaCopy className="h-4 w-4" />
                </Button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Permissions Info */}
      {apiKeyConfig && (
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Required Permissions</CardTitle>
            <CardDescription>
              Make sure your API key has the following permissions enabled:
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {apiKeyConfig.permissions.map((permission) => (
                <Badge key={permission} variant="secondary">
                  {permission}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Documentation Link */}
      {apiKeyConfig?.documentation && (
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <FaInfoCircle className="h-4 w-4" />
          <span>Need help? Check the</span>
          <a
            href={apiKeyConfig.documentation}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary hover:underline flex items-center gap-1"
          >
            API documentation
            <FaExternalLinkAlt className="h-3 w-3" />
          </a>
        </div>
      )}

      {/* Connect Button */}
      <Button
        onClick={onConnect}
        disabled={isConnecting || !apiKey || !secretKey}
        className="w-full"
      >
        {isConnecting ? (
          <>
            <FaSpinner className="mr-2 h-4 w-4 animate-spin" />
            Connecting...
          </>
        ) : (
          'Connect with API Key'
        )}
      </Button>
    </div>
  );
}

// OAuth2 Connection Form Component
interface OAuth2ConnectionFormProps {
  wallet: WalletConfig;
  oauthStatus: 'idle' | 'redirecting' | 'processing';
  onConnect: () => void;
}

function OAuth2ConnectionForm({
  wallet,
  oauthStatus,
  onConnect
}: OAuth2ConnectionFormProps) {
  const oauth2Config = wallet.supportedMethods.oauth2;
  const copyToClipboard = (text: string) => navigator.clipboard.writeText(text);

  return (
    <div className="space-y-6">
      {/* OAuth2 Info */}
      <Alert>
        <FaShieldAlt className="h-4 w-4" />
        <AlertDescription>
          <strong>OAuth2 Connection:</strong> This is the most secure method. You'll be redirected to {wallet.name} to authorize access.
        </AlertDescription>
      </Alert>

      {/* Scopes Info */}
      {oauth2Config && (
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Requested Permissions</CardTitle>
            <CardDescription>
              The following permissions will be requested:
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {oauth2Config.scopes.map((scope) => (
                <Badge key={scope} variant="outline">
                  {scope}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Benefits */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">OAuth2 Benefits</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <div className="flex items-center gap-2 text-sm">
            <FaShieldAlt className="h-4 w-4 text-green-500" />
            <span>No API keys to manage</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <FaShieldAlt className="h-4 w-4 text-green-500" />
            <span>Revocable access</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <FaShieldAlt className="h-4 w-4 text-green-500" />
            <span>Limited scope permissions</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <FaShieldAlt className="h-4 w-4 text-green-500" />
            <span>Automatic token refresh</span>
          </div>
        </CardContent>
      </Card>

      {/* Documentation Link */}
      {oauth2Config?.documentation && (
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <FaInfoCircle className="h-4 w-4" />
          <span>Learn more about</span>
          <a
            href={oauth2Config.documentation}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary hover:underline flex items-center gap-1"
          >
            OAuth2 setup
            <FaExternalLinkAlt className="h-3 w-3" />
          </a>
        </div>
      )}

      {/* Connect Button */}
      <Button
        onClick={onConnect}
        disabled={oauthStatus !== 'idle'}
        className="w-full"
      >
        {oauthStatus === 'redirecting' ? (
          <>
            <FaSpinner className="mr-2 h-4 w-4 animate-spin" />
            Redirecting to {wallet.name}...
          </>
        ) : (
          `Connect with OAuth2`
        )}
      </Button>
    </div>
  );
} 