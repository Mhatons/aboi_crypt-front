import { io, Socket } from 'socket.io-client';

export interface PriceUpdate {
  symbol: string;
  price: number;
  change24h: number;
  volume: number;
  high24h: number;
  low24h: number;
  timestamp: number;
}

export interface OHLCUpdate {
  symbol: string;
  interval: string;
  candles: Array<{
    time: number;
    open: number;
    high: number;
    low: number;
    close: number;
    volume: number;
  }>;
  timestamp: number;
}

export interface ConnectionStatus {
  connected: boolean;
  socketId?: string;
  timestamp: number;
}

export interface WebSocketError {
  message: string;
  symbol?: string;
  interval?: string;
  supportedSymbols?: string[];
  supportedIntervals?: string[];
}

export type PriceUpdateCallback = (update: PriceUpdate) => void;
export type OHLCUpdateCallback = (update: OHLCUpdate) => void;
export type ConnectionStatusCallback = (status: ConnectionStatus) => void;
export type ErrorCallback = (error: WebSocketError) => void;

// Chart-specific callback types
export type ChartCandleUpdateCallback = (data: { symbol: string; interval: string; candle: any; timestamp: number }) => void;
export type ChartHistoricalDataCallback = (data: { symbol: string; interval: string; candles: any[]; timestamp: number }) => void;
export type ChartCurrentPriceUpdateCallback = (data: { symbol: string; interval: string; currentPrice: number; timestamp: number }) => void;
export type ChartCurrentCandleUpdateCallback = (data: { symbol: string; interval: string; candle: any; timestamp: number }) => void;
export type ChartConnectionStatusCallback = (status: { connected: boolean; timestamp: number; lastUpdate?: string | null }) => void;
export type ChartErrorCallback = (error: { message: string; symbol?: string; interval?: string }) => void;

// Deposit notification callback types
export type AdminDepositCallback = (data: { deposit: any; timestamp: number }) => void;
export type UserDepositStatusCallback = (data: { deposit: any; timestamp: number }) => void;

// Withdrawal notification callback types
export type AdminWithdrawalCallback = (data: { withdrawal: any; timestamp: number }) => void;
export type UserWithdrawalStatusCallback = (data: { withdrawal: any; timestamp: number }) => void;

export class WebSocketClient {
  private socket: Socket | null = null;
  private isConnected = false;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 1000;
  private priceUpdateCallbacks = new Set<PriceUpdateCallback>();
  private ohlcUpdateCallbacks = new Set<OHLCUpdateCallback>();
  private connectionStatusCallbacks = new Set<ConnectionStatusCallback>();
  private errorCallbacks = new Set<ErrorCallback>();
  private subscribedSymbols = new Set<string>();
  private subscribedOHLC = new Map<string, Set<string>>(); // symbol -> Set of intervals

  // Chart-specific callback sets
  private chartCandleUpdateCallbacks = new Set<ChartCandleUpdateCallback>();
  private chartHistoricalDataCallbacks = new Set<ChartHistoricalDataCallback>();
  private chartCurrentPriceUpdateCallbacks = new Set<ChartCurrentPriceUpdateCallback>();
  private chartCurrentCandleUpdateCallbacks = new Set<ChartCurrentCandleUpdateCallback>();
  private chartConnectionStatusCallbacks = new Set<ChartConnectionStatusCallback>();
  private chartErrorCallbacks = new Set<ChartErrorCallback>();

  // Deposit notification callback sets
  private adminDepositCallbacks = new Set<AdminDepositCallback>();
  private userDepositStatusCallbacks = new Set<UserDepositStatusCallback>();

  // Withdrawal notification callback sets
  private adminWithdrawalCallbacks = new Set<AdminWithdrawalCallback>();
  private userWithdrawalStatusCallbacks = new Set<UserWithdrawalStatusCallback>();

  constructor(private serverUrl: string = 'http://localhost:5000') {}

  connect(): Promise<void> {
    return new Promise((resolve, reject) => {
      try {
        this.socket = io(this.serverUrl, {
          transports: ['websocket', 'polling'],
          autoConnect: true,
          reconnection: true,
          reconnectionAttempts: this.maxReconnectAttempts,
          reconnectionDelay: this.reconnectDelay,
        });

        this.setupEventHandlers();

        this.socket.on('connect', () => {
          console.log('🔌 WebSocket connected:', this.socket?.id);
          this.isConnected = true;
          this.reconnectAttempts = 0;
          
          // Resubscribe to previously subscribed symbols
          this.resubscribeToSymbols();
          
          this.notifyConnectionStatus({
            connected: true,
            socketId: this.socket?.id,
            timestamp: Date.now()
          });
          
          resolve();
        });

        this.socket.on('disconnect', () => {
          console.log('🔌 WebSocket disconnected');
          this.isConnected = false;
          
          this.notifyConnectionStatus({
            connected: false,
            timestamp: Date.now()
          });
        });

        this.socket.on('connect_error', (error) => {
          console.error('🔌 WebSocket connection error:', error);
          this.reconnectAttempts++;
          
          if (this.reconnectAttempts >= this.maxReconnectAttempts) {
            reject(new Error('Failed to connect after maximum attempts'));
          }
        });

      } catch (error) {
        reject(error);
      }
    });
  }

  private setupEventHandlers() {
    if (!this.socket) return;

    this.socket.on('price_update', (update: PriceUpdate) => {
      console.log('📊 Price update received:', update.symbol, update.price);
      this.notifyPriceUpdate(update);
    });

    this.socket.on('ohlc_update', (update: OHLCUpdate) => {
      console.log('📈 OHLC update received:', update.symbol, update.interval);
      this.notifyOHLCUpdate(update);
    });

    // Chart-specific event handlers
    this.socket.on('chart_candle_update', (data: any) => {
      console.log('📈 Chart candle update received:', data.symbol, data.interval);
      this.notifyChartCandleUpdate(data);
    });

    this.socket.on('chart_historical_data', (data: any) => {
      console.log('📊 Chart historical data received:', data.symbol, data.interval);
      this.notifyChartHistoricalData(data);
    });

    this.socket.on('chart_current_price_update', (data: any) => {
      console.log('💰 Chart current price update received:', data.symbol, data.currentPrice);
      this.notifyChartCurrentPriceUpdate(data);
    });

    this.socket.on('chart_current_candle_update', (data: any) => {
      console.log('🔄 Chart current candle update received:', data.symbol, data.interval);
      this.notifyChartCurrentCandleUpdate(data);
    });

    this.socket.on('chart_connection_status', (status: any) => {
      console.log('📡 Chart connection status received:', status);
      this.notifyChartConnectionStatus(status);
    });

    this.socket.on('chart_error', (error: any) => {
      console.error('❌ Chart error received:', error);
      this.notifyChartError(error);
    });

    // Deposit notification handlers
    this.socket.on('new_deposit', (data: any) => {
      console.log('💳 New deposit received:', data);
      this.notifyAdminDeposit(data);
    });

    this.socket.on('deposit_status_update', (data: any) => {
      console.log('📊 Deposit status update received:', data);
      this.notifyUserDepositStatus(data);
    });

    // Withdrawal notification handlers
    this.socket.on('new_withdrawal', (data: any) => {
      console.log('💸 New withdrawal received:', data);
      this.notifyAdminWithdrawal(data);
    });

    this.socket.on('withdrawal_status_update', (data: any) => {
      console.log('📊 Withdrawal status update received:', data);
      this.notifyUserWithdrawalStatus(data);
    });

    this.socket.on('connection_status', (status: ConnectionStatus) => {
      console.log('🔌 Connection status:', status);
      this.notifyConnectionStatus(status);
    });

    this.socket.on('error', (error: WebSocketError) => {
      console.error('❌ WebSocket error:', error);
      // Don't treat connection errors as fatal
      if (error.message && !error.message.includes('connection')) {
        this.notifyError(error);
      }
    });

    this.socket.on('connect_error', (error: any) => {
      console.error('🔌 WebSocket connection error:', error);
      this.notifyError({
        message: `Connection failed: ${error.message || 'Unknown error'}`,
      });
    });
  }

  private resubscribeToSymbols() {
    // Resubscribe to price updates
    if (this.subscribedSymbols.size > 0) {
      this.socket?.emit('subscribe', Array.from(this.subscribedSymbols));
    }

    // Resubscribe to chart updates
    this.subscribedOHLC.forEach((intervals, symbol) => {
      intervals.forEach(interval => {
        this.socket?.emit('subscribe_chart', { symbol, interval });
      });
    });
  }

  // Subscribe to price updates for specific symbols
  subscribeToPrices(symbols: string | string[]) {
    const symbolArray = Array.isArray(symbols) ? symbols : [symbols];
    
    symbolArray.forEach(symbol => {
      this.subscribedSymbols.add(symbol.toUpperCase());
    });

    if (this.isConnected && this.socket) {
      this.socket.emit('subscribe', symbolArray);
      console.log('📊 Subscribed to prices:', symbolArray);
    }
  }

  // Subscribe to OHLC updates for specific symbol and interval
  subscribeToOHLC(symbol: string, interval: string) {
    const upperSymbol = symbol.toUpperCase();
    
    // Check if already subscribed to this symbol and interval
    const intervals = this.subscribedOHLC.get(upperSymbol);
    if (intervals && intervals.has(interval)) {
      console.log(`📈 Already subscribed to chart ${upperSymbol} ${interval}, skipping...`);
      return;
    }
    
    if (!this.subscribedOHLC.has(upperSymbol)) {
      this.subscribedOHLC.set(upperSymbol, new Set());
    }
    this.subscribedOHLC.get(upperSymbol)!.add(interval);

    if (this.isConnected && this.socket) {
      console.log(`📈 Frontend: Subscribing to chart ${upperSymbol} ${interval}`);
      this.socket.emit('subscribe_chart', { symbol: upperSymbol, interval });
      console.log('📈 Subscribed to chart:', upperSymbol, interval);
    } else {
      console.log(`📈 Frontend: Cannot subscribe to chart ${upperSymbol} ${interval} - not connected`);
    }
  }

  // Unsubscribe from price updates
  unsubscribeFromPrices(symbols: string | string[]) {
    const symbolArray = Array.isArray(symbols) ? symbols : [symbols];
    
    symbolArray.forEach(symbol => {
      this.subscribedSymbols.delete(symbol.toUpperCase());
    });

    if (this.isConnected && this.socket) {
      this.socket.emit('unsubscribe', symbolArray);
      console.log('📊 Unsubscribed from prices:', symbolArray);
    }
  }

  // Unsubscribe from OHLC updates
  unsubscribeFromOHLC(symbol: string, interval: string) {
    const upperSymbol = symbol.toUpperCase();
    
    const intervals = this.subscribedOHLC.get(upperSymbol);
    if (intervals) {
      intervals.delete(interval);
      if (intervals.size === 0) {
        this.subscribedOHLC.delete(upperSymbol);
      }
    }

    if (this.isConnected && this.socket) {
      this.socket.emit('unsubscribe_chart', { symbol: upperSymbol, interval });
      console.log('📈 Unsubscribed from chart:', upperSymbol, interval);
    }
  }

  // Event listeners
  onPriceUpdate(callback: PriceUpdateCallback) {
    this.priceUpdateCallbacks.add(callback);
    return () => this.priceUpdateCallbacks.delete(callback);
  }

  onOHLCUpdate(callback: OHLCUpdateCallback) {
    this.ohlcUpdateCallbacks.add(callback);
    return () => this.ohlcUpdateCallbacks.delete(callback);
  }

  onConnectionStatus(callback: ConnectionStatusCallback) {
    this.connectionStatusCallbacks.add(callback);
    return () => this.connectionStatusCallbacks.delete(callback);
  }

  onError(callback: ErrorCallback) {
    this.errorCallbacks.add(callback);
    return () => this.errorCallbacks.delete(callback);
  }

  // Chart-specific event listeners
  onChartCandleUpdate(callback: ChartCandleUpdateCallback) {
    this.chartCandleUpdateCallbacks.add(callback);
    return () => this.chartCandleUpdateCallbacks.delete(callback);
  }

  onChartHistoricalData(callback: ChartHistoricalDataCallback) {
    this.chartHistoricalDataCallbacks.add(callback);
    return () => this.chartHistoricalDataCallbacks.delete(callback);
  }

  onChartCurrentPriceUpdate(callback: ChartCurrentPriceUpdateCallback) {
    this.chartCurrentPriceUpdateCallbacks.add(callback);
    return () => this.chartCurrentPriceUpdateCallbacks.delete(callback);
  }

  onChartCurrentCandleUpdate(callback: ChartCurrentCandleUpdateCallback) {
    this.chartCurrentCandleUpdateCallbacks.add(callback);
    return () => this.chartCurrentCandleUpdateCallbacks.delete(callback);
  }

  onChartConnectionStatus(callback: ChartConnectionStatusCallback) {
    this.chartConnectionStatusCallbacks.add(callback);
    return () => this.chartConnectionStatusCallbacks.delete(callback);
  }

  onChartError(callback: ChartErrorCallback) {
    this.chartErrorCallbacks.add(callback);
    return () => this.chartErrorCallbacks.delete(callback);
  }

  // Deposit notification event listeners
  onAdminDeposit(callback: AdminDepositCallback) {
    this.adminDepositCallbacks.add(callback);
    return () => this.adminDepositCallbacks.delete(callback);
  }

  onUserDepositStatus(callback: UserDepositStatusCallback) {
    this.userDepositStatusCallbacks.add(callback);
    return () => this.userDepositStatusCallbacks.delete(callback);
  }

  // Withdrawal notification event listeners
  onAdminWithdrawal(callback: AdminWithdrawalCallback) {
    this.adminWithdrawalCallbacks.add(callback);
    return () => this.adminWithdrawalCallbacks.delete(callback);
  }

  onUserWithdrawalStatus(callback: UserWithdrawalStatusCallback) {
    this.userWithdrawalStatusCallbacks.add(callback);
    return () => this.userWithdrawalStatusCallbacks.delete(callback);
  }

  // Deposit subscription methods
  subscribeToAdminDeposits() {
    if (this.isConnected && this.socket) {
      this.socket.emit('subscribe_admin_deposits');
      console.log('📊 Subscribed to admin deposits');
    }
  }

  subscribeToUserDeposits(userId: string) {
    if (this.isConnected && this.socket) {
      this.socket.emit('subscribe_user_deposits', userId);
      console.log(`📊 Subscribed to user deposits for ${userId}`);
    }
  }

  // Withdrawal subscription methods
  subscribeToAdminWithdrawals() {
    if (this.isConnected && this.socket) {
      this.socket.emit('subscribe_admin_withdrawals');
      console.log('📊 Subscribed to admin withdrawals');
    }
  }

  subscribeToUserWithdrawals(userId: string) {
    if (this.isConnected && this.socket) {
      this.socket.emit('subscribe_user_withdrawals', userId);
      console.log(`📊 Subscribed to user withdrawals for ${userId}`);
    }
  }

  // Notify callbacks
  private notifyPriceUpdate(update: PriceUpdate) {
    this.priceUpdateCallbacks.forEach(callback => {
      try {
        callback(update);
      } catch (error) {
        console.error('Error in price update callback:', error);
      }
    });
  }

  private notifyOHLCUpdate(update: OHLCUpdate) {
    this.ohlcUpdateCallbacks.forEach(callback => {
      try {
        callback(update);
      } catch (error) {
        console.error('Error in OHLC update callback:', error);
      }
    });
  }

  private notifyConnectionStatus(status: ConnectionStatus) {
    this.connectionStatusCallbacks.forEach(callback => {
      try {
        callback(status);
      } catch (error) {
        console.error('Error in connection status callback:', error);
      }
    });
  }

  private notifyError(error: WebSocketError) {
    this.errorCallbacks.forEach(callback => {
      try {
        callback(error);
      } catch (error) {
        console.error('Error in error callback:', error);
      }
    });
  }

  // Chart-specific notification methods
  private notifyChartCandleUpdate(data: any) {
    this.chartCandleUpdateCallbacks.forEach(callback => {
      try {
        callback(data);
      } catch (error) {
        console.error('Error in chart candle update callback:', error);
      }
    });
  }

  private notifyChartHistoricalData(data: any) {
    this.chartHistoricalDataCallbacks.forEach(callback => {
      try {
        callback(data);
      } catch (error) {
        console.error('Error in chart historical data callback:', error);
      }
    });
  }

  private notifyChartCurrentPriceUpdate(data: any) {
    this.chartCurrentPriceUpdateCallbacks.forEach(callback => {
      try {
        callback(data);
      } catch (error) {
        console.error('Error in chart current price update callback:', error);
      }
    });
  }

  private notifyChartCurrentCandleUpdate(data: any) {
    this.chartCurrentCandleUpdateCallbacks.forEach(callback => {
      try {
        callback(data);
      } catch (error) {
        console.error('Error in chart current candle update callback:', error);
      }
    });
  }

  private notifyChartConnectionStatus(status: any) {
    this.chartConnectionStatusCallbacks.forEach(callback => {
      try {
        callback(status);
      } catch (error) {
        console.error('Error in chart connection status callback:', error);
      }
    });
  }

  private notifyChartError(error: any) {
    this.chartErrorCallbacks.forEach(callback => {
      try {
        callback(error);
      } catch (error) {
        console.error('Error in chart error callback:', error);
      }
    });
  }

  // Deposit notification methods
  private notifyAdminDeposit(data: any) {
    this.adminDepositCallbacks.forEach(callback => {
      try {
        callback(data);
      } catch (error) {
        console.error('Error in admin deposit callback:', error);
      }
    });
  }

  private notifyUserDepositStatus(data: any) {
    this.userDepositStatusCallbacks.forEach(callback => {
      try {
        callback(data);
      } catch (error) {
        console.error('Error in user deposit status callback:', error);
      }
    });
  }

  // Withdrawal notification methods
  private notifyAdminWithdrawal(data: any) {
    this.adminWithdrawalCallbacks.forEach(callback => {
      try {
        callback(data);
      } catch (error) {
        console.error('Error in admin withdrawal callback:', error);
      }
    });
  }

  private notifyUserWithdrawalStatus(data: any) {
    this.userWithdrawalStatusCallbacks.forEach(callback => {
      try {
        callback(data);
      } catch (error) {
        console.error('Error in user withdrawal status callback:', error);
      }
    });
  }

  // Public methods
  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
    this.isConnected = false;
    this.subscribedSymbols.clear();
    this.subscribedOHLC.clear();
    console.log('🔌 WebSocket disconnected');
  }

  isConnectedToServer(): boolean {
    return this.isConnected && this.socket?.connected === true;
  }

  getSocketId(): string | undefined {
    return this.socket?.id;
  }

  getSubscribedSymbols(): string[] {
    return Array.from(this.subscribedSymbols);
  }

  getSubscribedOHLC(): Map<string, Set<string>> {
    return new Map(this.subscribedOHLC);
  }
}

// Create a singleton instance
export const webSocketClient = new WebSocketClient(); 