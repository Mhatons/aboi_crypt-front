// Enhanced real-time crypto price simulation with REALISTIC current market prices
export interface WebSocketPriceUpdate {
  symbol: string
  price: number
  change24h: number
  volume: number
  timestamp: number
  high24h: number
  low24h: number
}

export class CryptoWebSocket {
  private updateInterval: NodeJS.Timeout | null = null
  private subscribers: Set<(data: WebSocketPriceUpdate) => void> = new Set()
  private isActive = false
  private priceData: Map<string, any> = new Map()

  constructor(private symbols: string[] = ["BTCUSDT", "ETHUSDT"]) {
    this.initializePriceData()
    this.connect()
  }

  private initializePriceData() {
    // Initialize with REALISTIC current market prices (December 2024)
    this.priceData.set("BTC", {
      price: 102000 + (Math.random() - 0.5) * 4000, // BTC around $100k-$104k
      change24h: (Math.random() - 0.5) * 8,
      volume: 800000 + Math.random() * 400000,
      high24h: 0,
      low24h: 0,
      trend: Math.random() > 0.5 ? 1 : -1,
      volatility: 0.0008 + Math.random() * 0.0004,
    })

    this.priceData.set("ETH", {
      price: 3800 + (Math.random() - 0.5) * 400, // ETH around $3.6k-$4k
      change24h: (Math.random() - 0.5) * 6,
      volume: 400000 + Math.random() * 200000,
      high24h: 0,
      low24h: 0,
      trend: Math.random() > 0.5 ? 1 : -1,
      volatility: 0.0006 + Math.random() * 0.0003,
    })

    this.priceData.set("USDT", {
      price: 1.0 + (Math.random() - 0.5) * 0.002,
      change24h: (Math.random() - 0.5) * 0.1,
      volume: 2000000 + Math.random() * 500000,
      high24h: 0,
      low24h: 0,
      trend: Math.random() > 0.5 ? 1 : -1,
      volatility: 0.00001,
    })

    // Set initial high/low values
    this.priceData.forEach((data, symbol) => {
      data.high24h = data.price * (1 + Math.random() * 0.05)
      data.low24h = data.price * (1 - Math.random() * 0.05)
    })
  }

  private connect() {
    console.log("🚀 Starting enhanced real-time price simulation with REALISTIC prices...")
    this.isActive = true

    // Start immediate updates
    this.startPriceUpdates()
  }

  private startPriceUpdates() {
    if (this.updateInterval) {
      clearInterval(this.updateInterval)
    }

    // Update prices every 10 seconds for more reasonable updates
    this.updateInterval = setInterval(() => {
      this.updatePrices()
    }, 10000)

    // Send initial updates immediately
    setTimeout(() => this.updatePrices(), 100)
  }

  private updatePrices() {
    if (!this.isActive) return

    // Global market sentiment (affects all coins)
    const marketSentiment = (Math.random() - 0.5) * 0.001

    this.priceData.forEach((data, symbol) => {
      // Calculate price movement
      const trendStrength = Math.random() * 0.3 + 0.7 // 0.7 to 1.0
      const randomFactor = (Math.random() - 0.5) * 2 // -1 to 1

      // Trend reversal chance (5% per update)
      if (Math.random() < 0.05) {
        data.trend *= -1
      }

      // Calculate price change
      let priceChange =
        marketSentiment + // Global market effect
        data.trend * data.volatility * trendStrength + // Trend effect
        randomFactor * data.volatility * 0.5 // Random noise

      // Apply change
      const newPrice = data.price * (1 + priceChange)

      // Prevent extreme movements
      const maxChange = data.volatility * 10
      if (Math.abs(priceChange) > maxChange) {
        priceChange = maxChange * Math.sign(priceChange)
      }

      data.price = Math.max(newPrice, data.price * 0.95) // Prevent crashes

      // Keep BTC above $95k and ETH above $3k (realistic floors)
      if (symbol === "BTC" && data.price < 95000) {
        data.price = 95000 + Math.random() * 2000
      }
      if (symbol === "ETH" && data.price < 3000) {
        data.price = 3000 + Math.random() * 500
      }

      // Update 24h high/low
      data.high24h = Math.max(data.high24h, data.price)
      data.low24h = Math.min(data.low24h, data.price)

      // Update volume (simulate trading activity)
      data.volume += (Math.random() - 0.5) * data.volume * 0.01

      // Update 24h change (simulate gradual change)
      data.change24h += (Math.random() - 0.5) * 0.1
      data.change24h = Math.max(-15, Math.min(15, data.change24h)) // Cap at ±15%

      // Create update object
      const update: WebSocketPriceUpdate = {
        symbol: symbol,
        price: data.price,
        change24h: data.change24h,
        volume: data.volume,
        high24h: data.high24h,
        low24h: data.low24h,
        timestamp: Date.now(),
      }

      // Send update to subscribers
      this.notifySubscribers(update)
    })
  }

  private notifySubscribers(update: WebSocketPriceUpdate) {
    this.subscribers.forEach((callback) => {
      try {
        callback(update)
      } catch (error) {
        console.error("Error in price update callback:", error)
      }
    })
  }

  subscribe(callback: (data: WebSocketPriceUpdate) => void) {
    this.subscribers.add(callback)

    // Send current prices immediately to new subscribers
    setTimeout(() => {
      this.priceData.forEach((data, symbol) => {
        const update: WebSocketPriceUpdate = {
          symbol: symbol,
          price: data.price,
          change24h: data.change24h,
          volume: data.volume,
          high24h: data.high24h,
          low24h: data.low24h,
          timestamp: Date.now(),
        }
        callback(update)
      })
    }, 50)

    return () => {
      this.subscribers.delete(callback)
    }
  }

  disconnect() {
    this.isActive = false
    if (this.updateInterval) {
      clearInterval(this.updateInterval)
      this.updateInterval = null
    }
    this.subscribers.clear()
  }

  isConnected(): boolean {
    return this.isActive
  }

  getConnectionType(): "websocket" | "fallback" | "disconnected" {
    return this.isActive ? "fallback" : "disconnected"
  }

  // Method to simulate major market events
  simulateMarketEvent(type: "pump" | "dump" | "volatility") {
    console.log(`🎯 Simulating market event: ${type}`)

    this.priceData.forEach((data, symbol) => {
      switch (type) {
        case "pump":
          data.trend = 1
          data.volatility *= 2
          setTimeout(() => {
            data.volatility /= 2
          }, 10000)
          break
        case "dump":
          data.trend = -1
          data.volatility *= 2
          setTimeout(() => {
            data.volatility /= 2
          }, 10000)
          break
        case "volatility":
          data.volatility *= 3
          setTimeout(() => {
            data.volatility /= 3
          }, 15000)
          break
      }
    })
  }
}
