export interface WalletConfig {
  key: string;
  name: string;
  icon: string;
  type: 'software' | 'hardware' | 'exchange' | 'import';
  popularity: number;
  connectType: 'extension' | 'walletconnect' | 'hardware' | 'exchange' | 'import';
  description: string;
  supportedMethods: {
    apiKey?: {
      supported: boolean;
      endpoints: string[];
      permissions: string[];
      documentation: string;
    };
    oauth2?: {
      supported: boolean;
      scopes: string[];
      authUrl: string;
      tokenUrl: string;
      documentation: string;
    };
  };
  features: string[];
  securityLevel: 'high' | 'medium' | 'low';
}

export const walletConfigs: WalletConfig[] = [
  // Exchange Wallets with API Key and OAuth2 support
  {
    key: 'binance',
    name: 'Binance',
    icon: 'SiBinance',
    type: 'exchange',
    popularity: 1,
    connectType: 'exchange',
    description: 'Largest exchange, huge P2P network',
    supportedMethods: {
      apiKey: {
        supported: true,
        endpoints: [
          'GET /api/v3/account',
          'GET /api/v3/myTrades',
          'GET /api/v3/openOrders',
          'GET /api/v3/allOrders',
          'GET /api/v3/depositAddress',
          'GET /api/v3/withdrawHistory'
        ],
        permissions: ['Read Info', 'Enable Reading', 'Enable Trading', 'Enable Withdrawals'],
        documentation: 'https://binance-docs.github.io/apidocs/spot/en/#rest-api'
      },
      oauth2: {
        supported: false,
        scopes: [],
        authUrl: '',
        tokenUrl: '',
        documentation: ''
      }
    },
    features: ['Spot Trading', 'Futures', 'P2P', 'Staking', 'Launchpad'],
    securityLevel: 'high'
  },
  {
    key: 'coinbase_exchange',
    name: 'Coinbase Exchange',
    icon: 'SiCoinbase',
    type: 'exchange',
    popularity: 2,
    connectType: 'exchange',
    description: 'Ideal for U.S. users, good fiat gateways',
    supportedMethods: {
      apiKey: {
        supported: true,
        endpoints: [
          'GET /v2/accounts',
          'GET /v2/orders',
          'GET /v2/transfers',
          'GET /v2/deposits',
          'GET /v2/withdrawals'
        ],
        permissions: ['View', 'Trade', 'Transfer'],
        documentation: 'https://docs.cloud.coinbase.com/exchange/reference'
      },
      oauth2: {
        supported: true,
        scopes: [
          'wallet:accounts:read',
          'wallet:transactions:read',
          'wallet:user:read',
          'wallet:addresses:read'
        ],
        authUrl: 'https://www.coinbase.com/oauth/authorize',
        tokenUrl: 'https://api.coinbase.com/oauth/token',
        documentation: 'https://docs.cloud.coinbase.com/sign-in-with-coinbase/docs'
      }
    },
    features: ['Spot Trading', 'Staking', 'Earn', 'NFTs'],
    securityLevel: 'high'
  },
  {
    key: 'kraken',
    name: 'Kraken',
    icon: 'FaExchangeAlt',
    type: 'exchange',
    popularity: 3,
    connectType: 'exchange',
    description: 'One of the oldest and most trusted exchanges',
    supportedMethods: {
      apiKey: {
        supported: true,
        endpoints: [
          'POST /0/private/Balance',
          'POST /0/private/TradeBalance',
          'POST /0/private/OpenOrders',
          'POST /0/private/ClosedOrders',
          'POST /0/private/Ledgers'
        ],
        permissions: ['Query Funds', 'Query Open Orders & Trades', 'Query Closed Orders & Trades'],
        documentation: 'https://www.kraken.com/features/api'
      },
      oauth2: {
        supported: true,
        scopes: [
          'Read',
          'Trade',
          'Withdraw'
        ],
        authUrl: 'https://www.kraken.com/oauth/authorize',
        tokenUrl: 'https://api.kraken.com/oauth/token',
        documentation: 'https://www.kraken.com/features/api/oauth'
      }
    },
    features: ['Spot Trading', 'Futures', 'Staking', 'Margin Trading'],
    securityLevel: 'high'
  },
  {
    key: 'kucoin',
    name: 'KuCoin',
    icon: 'SiKucoin',
    type: 'exchange',
    popularity: 4,
    connectType: 'exchange',
    description: 'Multi-chain support, global reach',
    supportedMethods: {
      apiKey: {
        supported: true,
        endpoints: [
          'GET /api/v1/accounts',
          'GET /api/v1/orders',
          'GET /api/v1/fills',
          'GET /api/v1/deposit-addresses',
          'GET /api/v1/withdrawals'
        ],
        permissions: ['General', 'Trade', 'Transfer', 'Margin'],
        documentation: 'https://docs.kucoin.com/'
      },
      oauth2: {
        supported: false,
        scopes: [],
        authUrl: '',
        tokenUrl: '',
        documentation: ''
      }
    },
    features: ['Spot Trading', 'Futures', 'Margin', 'Staking', 'Lending'],
    securityLevel: 'high'
  },
  {
    key: 'okx',
    name: 'OKX',
    icon: 'SiOkx',
    type: 'exchange',
    popularity: 5,
    connectType: 'exchange',
    description: 'Hybrid wallet for CeFi and DeFi',
    supportedMethods: {
      apiKey: {
        supported: true,
        endpoints: [
          'GET /api/v5/account/balance',
          'GET /api/v5/trade/orders-pending',
          'GET /api/v5/trade/orders-history',
          'GET /api/v5/asset/deposit-address',
          'GET /api/v5/asset/withdrawal-history'
        ],
        permissions: ['Read', 'Trade', 'Withdraw'],
        documentation: 'https://www.okx.com/docs-v5/en/'
      },
      oauth2: {
        supported: false,
        scopes: [],
        authUrl: '',
        tokenUrl: '',
        documentation: ''
      }
    },
    features: ['Spot Trading', 'Futures', 'Options', 'Staking', 'DeFi'],
    securityLevel: 'high'
  },
  {
    key: 'bybit',
    name: 'Bybit',
    icon: 'FaExchangeAlt',
    type: 'exchange',
    popularity: 6,
    connectType: 'exchange',
    description: 'Fast-growing exchange, supports P2P',
    supportedMethods: {
      apiKey: {
        supported: true,
        endpoints: [
          'GET /v5/account/wallet-balance',
          'GET /v5/order/realtime',
          'GET /v5/order/history',
          'GET /v5/asset/deposit/query-address',
          'GET /v5/asset/withdraw/query-record'
        ],
        permissions: ['Read', 'Trade', 'Withdraw'],
        documentation: 'https://bybit-exchange.github.io/docs/v5/intro'
      },
      oauth2: {
        supported: false,
        scopes: [],
        authUrl: '',
        tokenUrl: '',
        documentation: ''
      }
    },
    features: ['Spot Trading', 'Futures', 'Options', 'P2P', 'Staking'],
    securityLevel: 'high'
  },
  {
    key: 'bitfinex',
    name: 'Bitfinex',
    icon: 'FaExchangeAlt',
    type: 'exchange',
    popularity: 7,
    connectType: 'exchange',
    description: 'Advanced trading platform with high liquidity',
    supportedMethods: {
      apiKey: {
        supported: true,
        endpoints: [
          'POST /v2/auth/r/wallets',
          'POST /v2/auth/r/orders',
          'POST /v2/auth/r/orders/hist',
          'POST /v2/auth/w/deposit/invoice',
          'POST /v2/auth/w/withdraw'
        ],
        permissions: ['Read', 'Write'],
        documentation: 'https://docs.bitfinex.com/reference/rest-auth'
      },
      oauth2: {
        supported: false,
        scopes: [],
        authUrl: '',
        tokenUrl: '',
        documentation: ''
      }
    },
    features: ['Spot Trading', 'Margin Trading', 'Lending', 'Derivatives'],
    securityLevel: 'high'
  },
  {
    key: 'gateio',
    name: 'Gate.io',
    icon: 'FaExchangeAlt',
    type: 'exchange',
    popularity: 8,
    connectType: 'exchange',
    description: 'Supports hundreds of tokens',
    supportedMethods: {
      apiKey: {
        supported: true,
        endpoints: [
          'GET /api/v4/spot/accounts',
          'GET /api/v4/spot/orders',
          'GET /api/v4/spot/my_trades',
          'GET /api/v4/wallet/deposit_address',
          'GET /api/v4/wallet/withdrawals'
        ],
        permissions: ['Read', 'Trade', 'Withdraw'],
        documentation: 'https://www.gate.io/docs/developers/apiv4/en/'
      },
      oauth2: {
        supported: false,
        scopes: [],
        authUrl: '',
        tokenUrl: '',
        documentation: ''
      }
    },
    features: ['Spot Trading', 'Futures', 'Options', 'Staking', 'Lending'],
    securityLevel: 'medium'
  },
  {
    key: 'bitget',
    name: 'Bitget',
    icon: 'FaExchangeAlt',
    type: 'exchange',
    popularity: 9,
    connectType: 'exchange',
    description: 'Formerly BitKeep, growing in Asia and Africa',
    supportedMethods: {
      apiKey: {
        supported: true,
        endpoints: [
          'GET /api/spot/v1/account/assets',
          'GET /api/spot/v1/trade/orders',
          'GET /api/spot/v1/trade/fills',
          'GET /api/spot/v1/wallet/deposit-address',
          'GET /api/spot/v1/wallet/withdraw-list'
        ],
        permissions: ['Read', 'Trade', 'Withdraw'],
        documentation: 'https://bitgetlimited.github.io/apidoc/en/spot/'
      },
      oauth2: {
        supported: false,
        scopes: [],
        authUrl: '',
        tokenUrl: '',
        documentation: ''
      }
    },
    features: ['Spot Trading', 'Futures', 'Copy Trading', 'Staking'],
    securityLevel: 'medium'
  },
  {
    key: 'mexc',
    name: 'MEXC',
    icon: 'FaExchangeAlt',
    type: 'exchange',
    popularity: 10,
    connectType: 'exchange',
    description: 'MEXC exchange wallet',
    supportedMethods: {
      apiKey: {
        supported: true,
        endpoints: [
          'GET /api/v3/account',
          'GET /api/v3/openOrders',
          'GET /api/v3/myTrades',
          'GET /api/v3/capital/deposit/address',
          'GET /api/v3/capital/withdraw/hisrec'
        ],
        permissions: ['Read', 'Trade', 'Withdraw'],
        documentation: 'https://mexcdevelop.github.io/apidocs/spot_v3_en/'
      },
      oauth2: {
        supported: false,
        scopes: [],
        authUrl: '',
        tokenUrl: '',
        documentation: ''
      }
    },
    features: ['Spot Trading', 'Futures', 'Staking', 'Launchpad'],
    securityLevel: 'medium'
  },
  {
    key: 'huobi',
    name: 'Huobi (HTX)',
    icon: 'FaExchangeAlt',
    type: 'exchange',
    popularity: 11,
    connectType: 'exchange',
    description: 'Huobi exchange wallet',
    supportedMethods: {
      apiKey: {
        supported: true,
        endpoints: [
          'GET /v1/account/accounts',
          'GET /v1/order/orders',
          'GET /v1/order/matchresults',
          'GET /v2/reference/currencies',
          'GET /v1/query/deposit-withdraw'
        ],
        permissions: ['Read', 'Trade', 'Withdraw'],
        documentation: 'https://huobiapi.github.io/docs/spot/v1/en/'
      },
      oauth2: {
        supported: false,
        scopes: [],
        authUrl: '',
        tokenUrl: '',
        documentation: ''
      }
    },
    features: ['Spot Trading', 'Futures', 'Staking', 'Mining'],
    securityLevel: 'medium'
  },
  {
    key: 'cryptocom_exchange',
    name: 'Crypto.com Exchange',
    icon: 'FaExchangeAlt',
    type: 'exchange',
    popularity: 12,
    connectType: 'exchange',
    description: 'Crypto.com exchange wallet',
    supportedMethods: {
      apiKey: {
        supported: true,
        endpoints: [
          'GET /v2/private/account',
          'GET /v2/private/order',
          'GET /v2/private/execution/list',
          'GET /v2/private/wallet/transaction/query',
          'GET /v2/private/wallet/withdraw/list'
        ],
        permissions: ['Read', 'Trade', 'Withdraw'],
        documentation: 'https://bybit-exchange.github.io/docs/v5/intro'
      },
      oauth2: {
        supported: false,
        scopes: [],
        authUrl: '',
        tokenUrl: '',
        documentation: ''
      }
    },
    features: ['Spot Trading', 'Futures', 'Staking', 'Earn'],
    securityLevel: 'medium'
  },
  {
    key: 'pionex',
    name: 'Pionex',
    icon: 'FaExchangeAlt',
    type: 'exchange',
    popularity: 13,
    connectType: 'exchange',
    description: 'Pionex exchange wallet',
    supportedMethods: {
      apiKey: {
        supported: true,
        endpoints: [
          'GET /api/v1/account',
          'GET /api/v1/orders',
          'GET /api/v1/trades',
          'GET /api/v1/deposit/address',
          'GET /api/v1/withdraw/history'
        ],
        permissions: ['Read', 'Trade', 'Withdraw'],
        documentation: 'https://pionex-docs.github.io/'
      },
      oauth2: {
        supported: false,
        scopes: [],
        authUrl: '',
        tokenUrl: '',
        documentation: ''
      }
    },
    features: ['Spot Trading', 'Bot Trading', 'Staking'],
    securityLevel: 'medium'
  },
  {
    key: 'lbank',
    name: 'LBank',
    icon: 'FaExchangeAlt',
    type: 'exchange',
    popularity: 14,
    connectType: 'exchange',
    description: 'LBank exchange wallet',
    supportedMethods: {
      apiKey: {
        supported: true,
        endpoints: [
          'POST /v2/user/info',
          'POST /v2/user/orders',
          'POST /v2/user/trades',
          'POST /v2/user/deposit/address',
          'POST /v2/user/withdraw'
        ],
        permissions: ['Read', 'Trade', 'Withdraw'],
        documentation: 'https://www.lbank.info/en-US/docs/index.html'
      },
      oauth2: {
        supported: false,
        scopes: [],
        authUrl: '',
        tokenUrl: '',
        documentation: ''
      }
    },
    features: ['Spot Trading', 'Futures', 'Staking'],
    securityLevel: 'medium'
  },
  {
    key: 'ascendex',
    name: 'AscendEX',
    icon: 'FaExchangeAlt',
    type: 'exchange',
    popularity: 15,
    connectType: 'exchange',
    description: 'AscendEX exchange wallet',
    supportedMethods: {
      apiKey: {
        supported: true,
        endpoints: [
          'GET /api/pro/v1/account',
          'GET /api/pro/v1/order/open',
          'GET /api/pro/v1/order/history',
          'GET /api/pro/v1/wallet/deposit/address',
          'GET /api/pro/v1/wallet/withdraw/history'
        ],
        permissions: ['Read', 'Trade', 'Withdraw'],
        documentation: 'https://ascendex.github.io/ascendex-pro-api/'
      },
      oauth2: {
        supported: false,
        scopes: [],
        authUrl: '',
        tokenUrl: '',
        documentation: ''
      }
    },
    features: ['Spot Trading', 'Futures', 'Staking'],
    securityLevel: 'medium'
  },
  {
    key: 'wazirx',
    name: 'WazirX',
    icon: 'FaExchangeAlt',
    type: 'exchange',
    popularity: 16,
    connectType: 'exchange',
    description: 'India-focused exchange wallet',
    supportedMethods: {
      apiKey: {
        supported: true,
        endpoints: [
          'GET /api/v2/account',
          'GET /api/v2/orders',
          'GET /api/v2/myTrades',
          'GET /api/v2/deposit/address',
          'GET /api/v2/withdraw/history'
        ],
        permissions: ['Read', 'Trade', 'Withdraw'],
        documentation: 'https://wazirx.github.io/api-docs/'
      },
      oauth2: {
        supported: false,
        scopes: [],
        authUrl: '',
        tokenUrl: '',
        documentation: ''
      }
    },
    features: ['Spot Trading', 'P2P', 'Staking'],
    securityLevel: 'medium'
  },
  {
    key: 'paxful',
    name: 'Paxful',
    icon: 'FaExchangeAlt',
    type: 'exchange',
    popularity: 17,
    connectType: 'exchange',
    description: 'P2P focused exchange wallet',
    supportedMethods: {
      apiKey: {
        supported: true,
        endpoints: [
          'GET /api/v1/user/balance',
          'GET /api/v1/user/transactions',
          'GET /api/v1/user/offers',
          'GET /api/v1/user/trades',
          'GET /api/v1/user/wallets'
        ],
        permissions: ['Read', 'Trade'],
        documentation: 'https://paxful.com/api'
      },
      oauth2: {
        supported: false,
        scopes: [],
        authUrl: '',
        tokenUrl: '',
        documentation: ''
      }
    },
    features: ['P2P Trading', 'Gift Cards', 'Local Payment Methods'],
    securityLevel: 'medium'
  },
  {
    key: 'localbitcoins',
    name: 'LocalBitcoins',
    icon: 'FaExchangeAlt',
    type: 'exchange',
    popularity: 18,
    connectType: 'exchange',
    description: 'P2P, BTC only',
    supportedMethods: {
      apiKey: {
        supported: true,
        endpoints: [
          'GET /api/account/balance/',
          'GET /api/account/wallet/',
          'GET /api/account/transactions/',
          'GET /api/account/contacts/',
          'GET /api/account/notifications/'
        ],
        permissions: ['Read', 'Trade'],
        documentation: 'https://localbitcoins.com/api-docs/'
      },
      oauth2: {
        supported: false,
        scopes: [],
        authUrl: '',
        tokenUrl: '',
        documentation: ''
      }
    },
    features: ['P2P Trading', 'Local Payment Methods', 'BTC Only'],
    securityLevel: 'medium'
  },
  {
    key: 'remitano',
    name: 'Remitano',
    icon: 'FaExchangeAlt',
    type: 'exchange',
    popularity: 19,
    connectType: 'exchange',
    description: 'Africa & Southeast Asia focused',
    supportedMethods: {
      apiKey: {
        supported: true,
        endpoints: [
          'GET /api/v1/user/balance',
          'GET /api/v1/user/transactions',
          'GET /api/v1/user/offers',
          'GET /api/v1/user/trades',
          'GET /api/v1/user/wallets'
        ],
        permissions: ['Read', 'Trade'],
        documentation: 'https://remitano.com/api'
      },
      oauth2: {
        supported: false,
        scopes: [],
        authUrl: '',
        tokenUrl: '',
        documentation: ''
      }
    },
    features: ['P2P Trading', 'Local Payment Methods', 'Fiat Support'],
    securityLevel: 'medium'
  },
  {
    key: 'coincheck',
    name: 'Coincheck',
    icon: 'FaExchangeAlt',
    type: 'exchange',
    popularity: 20,
    connectType: 'exchange',
    description: 'Japan-focused exchange wallet',
    supportedMethods: {
      apiKey: {
        supported: true,
        endpoints: [
          'GET /api/accounts/balance',
          'GET /api/exchange/orders/opens',
          'GET /api/exchange/orders/transactions',
          'GET /api/deposit_money',
          'GET /api/send_money'
        ],
        permissions: ['Read', 'Trade', 'Withdraw'],
        documentation: 'https://coincheck.com/documents/exchange/api'
      },
      oauth2: {
        supported: false,
        scopes: [],
        authUrl: '',
        tokenUrl: '',
        documentation: ''
      }
    },
    features: ['Spot Trading', 'Margin Trading', 'Staking'],
    securityLevel: 'medium'
  },
  {
    key: 'paybis',
    name: 'Paybis',
    icon: 'FaExchangeAlt',
    type: 'exchange',
    popularity: 21,
    connectType: 'exchange',
    description: 'Europe-focused fiat gateway',
    supportedMethods: {
      apiKey: {
        supported: true,
        endpoints: [
          'GET /api/v1/user/balance',
          'GET /api/v1/user/transactions',
          'GET /api/v1/user/orders',
          'GET /api/v1/user/wallets',
          'GET /api/v1/user/kyc'
        ],
        permissions: ['Read', 'Trade'],
        documentation: 'https://paybis.com/api'
      },
      oauth2: {
        supported: false,
        scopes: [],
        authUrl: '',
        tokenUrl: '',
        documentation: ''
      }
    },
    features: ['Fiat Gateway', 'Credit Card Support', 'Local Payment Methods'],
    securityLevel: 'medium'
  }
];

// Helper functions
export const getWalletByKey = (key: string): WalletConfig | undefined => {
  return walletConfigs.find(wallet => wallet.key === key);
};

export const getExchangeWallets = (): WalletConfig[] => {
  return walletConfigs.filter(wallet => wallet.type === 'exchange');
};

export const getWalletsWithOAuth2 = (): WalletConfig[] => {
  return walletConfigs.filter(wallet => wallet.supportedMethods.oauth2?.supported);
};

export const getWalletsWithApiKey = (): WalletConfig[] => {
  return walletConfigs.filter(wallet => wallet.supportedMethods.apiKey?.supported);
};

export const getWalletsWithBothMethods = (): WalletConfig[] => {
  return walletConfigs.filter(wallet => 
    wallet.supportedMethods.apiKey?.supported && wallet.supportedMethods.oauth2?.supported
  );
}; 