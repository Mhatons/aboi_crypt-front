/// <reference types="node" />
import { WalletConfig, getWalletByKey } from './wallet-config';

export interface ConnectionResult {
  success: boolean;
  data?: any;
  error?: string;
  connectionType: 'apiKey' | 'oauth2';
}

export interface ApiKeyCredentials {
  apiKey: string;
  secretKey: string;
  passphrase?: string; // For some exchanges like KuCoin
}

export interface OAuth2Credentials {
  accessToken: string;
  refreshToken?: string;
  expiresAt?: number;
}

export interface ExchangeConnection {
  walletKey: string;
  connectionType: 'apiKey' | 'oauth2';
  credentials: ApiKeyCredentials | OAuth2Credentials;
  connectedAt: Date;
  lastUsed?: Date;
  permissions: string[];
  isActive: boolean;
}

// Helper for env vars
const NEXT_PUBLIC_OAUTH_CLIENT_ID = typeof process !== 'undefined' && process.env.NEXT_PUBLIC_OAUTH_CLIENT_ID ? process.env.NEXT_PUBLIC_OAUTH_CLIENT_ID : 'your-client-id';
const NEXT_PUBLIC_OAUTH_CLIENT_SECRET = typeof process !== 'undefined' && process.env.NEXT_PUBLIC_OAUTH_CLIENT_SECRET ? process.env.NEXT_PUBLIC_OAUTH_CLIENT_SECRET : 'your-client-secret';

class ExchangeConnectionService {
  private connections: Map<string, ExchangeConnection> = new Map();

  // Move generateState above its first usage
  private generateState(walletKey: string): string {
    return `${walletKey}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  // API Key Connection Methods
  async connectWithApiKey(
    walletKey: string, 
    credentials: ApiKeyCredentials
  ): Promise<ConnectionResult> {
    try {
      const wallet = getWalletByKey(walletKey);
      if (!wallet) {
        return {
          success: false,
          error: 'Wallet not found',
          connectionType: 'apiKey'
        };
      }

      if (!wallet.supportedMethods.apiKey?.supported) {
        return {
          success: false,
          error: 'API Key connection not supported for this wallet',
          connectionType: 'apiKey'
        };
      }

      // Validate credentials
      const validationResult = await this.validateApiKeyCredentials(walletKey, credentials);
      if (!validationResult.success) {
        return validationResult;
      }

      // Store connection
      const connection: ExchangeConnection = {
        walletKey,
        connectionType: 'apiKey',
        credentials,
        connectedAt: new Date(),
        permissions: wallet.supportedMethods.apiKey.permissions,
        isActive: true
      };

      this.connections.set(walletKey, connection);

      return {
        success: true,
        data: {
          wallet: wallet.name,
          permissions: wallet.supportedMethods.apiKey.permissions,
          endpoints: wallet.supportedMethods.apiKey.endpoints
        },
        connectionType: 'apiKey'
      };

    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        connectionType: 'apiKey'
      };
    }
  }

  // OAuth2 Connection Methods
  async initiateOAuth2Flow(walletKey: string): Promise<ConnectionResult> {
    try {
      const wallet = getWalletByKey(walletKey);
      if (!wallet) {
        return {
          success: false,
          error: 'Wallet not found',
          connectionType: 'oauth2'
        };
      }

      if (!wallet.supportedMethods.oauth2?.supported) {
        return {
          success: false,
          error: 'OAuth2 connection not supported for this wallet',
          connectionType: 'oauth2'
        };
      }

      const oauth2Config = wallet.supportedMethods.oauth2;
      const clientId = NEXT_PUBLIC_OAUTH_CLIENT_ID;
      const redirectUri = `${window.location.origin}/api/auth/callback/${walletKey}`;
      
      const authUrl = new URL(oauth2Config.authUrl);
      authUrl.searchParams.set('client_id', clientId);
      authUrl.searchParams.set('redirect_uri', redirectUri);
      authUrl.searchParams.set('response_type', 'code');
      authUrl.searchParams.set('scope', oauth2Config.scopes.join(' '));
      authUrl.searchParams.set('state', this.generateState(walletKey));

      // Store OAuth state for verification
      localStorage.setItem(`oauth_state_${walletKey}`, authUrl.searchParams.get('state') || '');

      // Redirect to OAuth provider
      window.location.href = authUrl.toString();

      return {
        success: true,
        data: { authUrl: authUrl.toString() },
        connectionType: 'oauth2'
      };

    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        connectionType: 'oauth2'
      };
    }
  }

  async handleOAuth2Callback(
    walletKey: string, 
    code: string, 
    state: string
  ): Promise<ConnectionResult> {
    try {
      const wallet = getWalletByKey(walletKey);
      if (!wallet) {
        return {
          success: false,
          error: 'Wallet not found',
          connectionType: 'oauth2'
        };
      }

      // Verify state
      const storedState = localStorage.getItem(`oauth_state_${walletKey}`);
      if (state !== storedState) {
        return {
          success: false,
          error: 'Invalid OAuth state',
          connectionType: 'oauth2'
        };
      }

      // Exchange code for tokens
      const tokenResult = await this.exchangeCodeForTokens(walletKey, code);
      if (!tokenResult.success) {
        return tokenResult;
      }

      const credentials: OAuth2Credentials = tokenResult.data;

      // Store connection
      const connection: ExchangeConnection = {
        walletKey,
        connectionType: 'oauth2',
        credentials,
        connectedAt: new Date(),
        permissions: wallet.supportedMethods.oauth2?.scopes || [],
        isActive: true
      };

      this.connections.set(walletKey, connection);

      // Clean up
      localStorage.removeItem(`oauth_state_${walletKey}`);

      return {
        success: true,
        data: {
          wallet: wallet.name,
          permissions: wallet.supportedMethods.oauth2?.scopes || [],
          accessToken: credentials.accessToken
        },
        connectionType: 'oauth2'
      };

    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        connectionType: 'oauth2'
      };
    }
  }

  // API Methods for Exchange Data
  async getAccountBalance(walletKey: string): Promise<ConnectionResult> {
    try {
      const connection = this.connections.get(walletKey);
      if (!connection) {
        return {
          success: false,
          error: 'No active connection found',
          connectionType: 'apiKey'
        };
      }
      const wallet = getWalletByKey(walletKey);
      if (!wallet) {
        return {
          success: false,
          error: 'Wallet not found',
          connectionType: 'apiKey'
        };
      }
      if (connection.connectionType === 'apiKey') {
        return await this.makeApiKeyRequest(walletKey, 'GET', '/account/balance');
      } else {
        return await this.makeOAuth2Request(walletKey, 'GET', '/account/balance');
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        connectionType: 'apiKey'
      };
    }
  }

  async getTransactionHistory(walletKey: string): Promise<ConnectionResult> {
    try {
      const connection = this.connections.get(walletKey);
      if (!connection) {
        return {
          success: false,
          error: 'No active connection found',
          connectionType: 'apiKey'
        };
      }
      if (connection.connectionType === 'apiKey') {
        return await this.makeApiKeyRequest(walletKey, 'GET', '/transactions');
      } else {
        return await this.makeOAuth2Request(walletKey, 'GET', '/transactions');
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        connectionType: 'apiKey'
      };
    }
  }

  // Helper Methods
  private async validateApiKeyCredentials(
    walletKey: string, 
    credentials: ApiKeyCredentials
  ): Promise<ConnectionResult> {
    // This would make a test API call to validate the credentials
    // For now, we'll just check if the credentials are present
    if (!credentials.apiKey || !credentials.secretKey) {
      return {
        success: false,
        error: 'API Key and Secret Key are required',
        connectionType: 'apiKey'
      };
    }

    // Make a test API call to validate credentials
    try {
      const testResult = await this.makeApiKeyRequest(walletKey, 'GET', '/account');
      return testResult;
    } catch (error) {
      return {
        success: false,
        error: 'Invalid API credentials',
        connectionType: 'apiKey'
      };
    }
  }

  private async makeApiKeyRequest(
    walletKey: string, 
    method: string, 
    endpoint: string
  ): Promise<ConnectionResult> {
    const connection = this.connections.get(walletKey);
    if (!connection || connection.connectionType !== 'apiKey') {
      return {
        success: false,
        error: 'No valid API Key connection found',
        connectionType: 'apiKey'
      };
    }

    const credentials = connection.credentials as ApiKeyCredentials;
    const wallet = getWalletByKey(walletKey);

    // This would make the actual API call to the exchange
    // For now, we'll return a mock response
    return {
      success: true,
      data: {
        balance: '1000.00',
        currency: 'USD',
        timestamp: new Date().toISOString()
      },
      connectionType: 'apiKey'
    };
  }

  private async makeOAuth2Request(
    walletKey: string, 
    method: string, 
    endpoint: string
  ): Promise<ConnectionResult> {
    const connection = this.connections.get(walletKey);
    if (!connection || connection.connectionType !== 'oauth2') {
      return {
        success: false,
        error: 'No valid OAuth2 connection found',
        connectionType: 'oauth2'
      };
    }

    const credentials = connection.credentials as OAuth2Credentials;

    // Check if token is expired and refresh if needed
    if (credentials.expiresAt && Date.now() > credentials.expiresAt) {
      const refreshResult = await this.refreshOAuth2Token(walletKey);
      if (!refreshResult.success) {
        return refreshResult;
      }
    }

    // This would make the actual API call to the exchange
    // For now, we'll return a mock response
    return {
      success: true,
      data: {
        balance: '1000.00',
        currency: 'USD',
        timestamp: new Date().toISOString()
      },
      connectionType: 'oauth2'
    };
  }

  private async exchangeCodeForTokens(
    walletKey: string, 
    code: string
  ): Promise<ConnectionResult> {
    const wallet = getWalletByKey(walletKey);
    if (!wallet?.supportedMethods.oauth2) {
      return {
        success: false,
        error: 'OAuth2 not supported for this wallet',
        connectionType: 'oauth2'
      };
    }

    const clientId = NEXT_PUBLIC_OAUTH_CLIENT_ID;
    const clientSecret = NEXT_PUBLIC_OAUTH_CLIENT_SECRET;
    const redirectUri = `${window.location.origin}/api/auth/callback/${walletKey}`;

    try {
      const response = await fetch(wallet.supportedMethods.oauth2.tokenUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({
          grant_type: 'authorization_code',
          client_id: clientId,
          client_secret: clientSecret,
          code: code,
          redirect_uri: redirectUri,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to exchange code for tokens');
      }

      const tokenData = await response.json();

      return {
        success: true,
        data: {
          accessToken: tokenData.access_token,
          refreshToken: tokenData.refresh_token,
          expiresAt: tokenData.expires_in ? Date.now() + tokenData.expires_in * 1000 : undefined,
        },
        connectionType: 'oauth2'
      };

    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to exchange code for tokens',
        connectionType: 'oauth2'
      };
    }
  }

  private async refreshOAuth2Token(walletKey: string): Promise<ConnectionResult> {
    const connection = this.connections.get(walletKey);
    if (!connection || connection.connectionType !== 'oauth2') {
      return {
        success: false,
        error: 'No valid OAuth2 connection found',
        connectionType: 'oauth2'
      };
    }

    const credentials = connection.credentials as OAuth2Credentials;
    if (!credentials.refreshToken) {
      return {
        success: false,
        error: 'No refresh token available',
        connectionType: 'oauth2'
      };
    }

    const wallet = getWalletByKey(walletKey);
    if (!wallet?.supportedMethods.oauth2) {
      return {
        success: false,
        error: 'OAuth2 not supported for this wallet',
        connectionType: 'oauth2'
      };
    }

    const clientId = NEXT_PUBLIC_OAUTH_CLIENT_ID;
    const clientSecret = NEXT_PUBLIC_OAUTH_CLIENT_SECRET;

    try {
      const response = await fetch(wallet.supportedMethods.oauth2.tokenUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({
          grant_type: 'refresh_token',
          client_id: clientId,
          client_secret: clientSecret,
          refresh_token: credentials.refreshToken,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to refresh token');
      }

      const tokenData = await response.json();

      // Update connection with new tokens
      connection.credentials = {
        accessToken: tokenData.access_token,
        refreshToken: tokenData.refresh_token || credentials.refreshToken,
        expiresAt: tokenData.expires_in ? Date.now() + tokenData.expires_in * 1000 : undefined,
      };

      this.connections.set(walletKey, connection);

      return {
        success: true,
        data: connection.credentials,
        connectionType: 'oauth2'
      };

    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to refresh token',
        connectionType: 'oauth2'
      };
    }
  }

  // Connection Management
  getConnection(walletKey: string): ExchangeConnection | undefined {
    return this.connections.get(walletKey);
  }

  getAllConnections(): ExchangeConnection[] {
    return Array.from(this.connections.values());
  }

  disconnect(walletKey: string): boolean {
    return this.connections.delete(walletKey);
  }

  isConnected(walletKey: string): boolean {
    const connection = this.connections.get(walletKey);
    return connection?.isActive || false;
  }
}

// Export singleton instance
export const exchangeConnectionService = new ExchangeConnectionService(); 