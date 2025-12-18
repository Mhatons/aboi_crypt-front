export interface CryptoPrice {
  id: string
  symbol: string
  name: string
  current_price: number
  price_change_percentage_24h: number
  high_24h: number
  low_24h: number
  total_volume: number
  last_updated: string
}

export interface CandlestickData {
  time: number
  open: number
  high: number
  low: number
  close: number
  volume: number
}

// Default crypto data to prevent API failures
const getDefaultCryptoData = (): CryptoPrice[] => [
  {
    id: "bitcoin",
    symbol: "btc",
    name: "Bitcoin",
    current_price: 102847.32,
    price_change_percentage_24h: 2.4,
    high_24h: 104200.15,
    low_24h: 101200.88,
    total_volume: 28500000000,
    last_updated: new Date().toISOString(),
  },
  {
    id: "ethereum",
    symbol: "eth",
    name: "Ethereum",
    current_price: 3842.67,
    price_change_percentage_24h: 1.8,
    high_24h: 3890.45,
    low_24h: 3780.12,
    total_volume: 15200000000,
    last_updated: new Date().toISOString(),
  },
  {
    id: "tether",
    symbol: "usdt",
    name: "Tether",
    current_price: 1.0001,
    price_change_percentage_24h: 0.01,
    high_24h: 1.0012,
    low_24h: 0.9998,
    total_volume: 45600000000,
    last_updated: new Date().toISOString(),
  },
]

// Generate realistic candlestick data
const generateCandlestickData = (coinId: string, days = 30): CandlestickData[] => {
  const data: CandlestickData[] = []
  const now = Date.now()
  const msPerDay = 24 * 60 * 60 * 1000

  // Base prices for different coins
  const basePrices: Record<string, number> = {
    bitcoin: 102000,
    ethereum: 3800,
    tether: 1.0,
  }

  let basePrice = basePrices[coinId] || basePrices.bitcoin

  for (let i = days; i >= 0; i--) {
    const time = now - i * msPerDay

    // Generate realistic price movement
    const volatility = coinId === "bitcoin" ? 0.03 : coinId === "ethereum" ? 0.05 : 0.001
    const change = (Math.random() - 0.5) * volatility

    const open = basePrice
    const close = open * (1 + change)
    const high = Math.max(open, close) * (1 + Math.random() * 0.02)
    const low = Math.min(open, close) * (1 - Math.random() * 0.02)
    const volume = Math.random() * 1000000000 + 500000000

    data.push({
      time,
      open,
      high,
      low,
      close,
      volume,
    })

    basePrice = close
  }

  return data
}

// Fetch crypto prices with robust error handling
export async function fetchCryptoPrices(coinIds: string[]): Promise<CryptoPrice[]> {
  try {
    // Map coinIds to Binance symbols (e.g., BTCUSDT)
    const symbolMap: Record<string, string> = {
      bitcoin: 'BTCUSDT',
      ethereum: 'ETHUSDT',
      solana: 'SOLUSDT',
      cardano: 'ADAUSDT',
      binancecoin: 'BNBUSDT',
      ripple: 'XRPUSDT',
      dogecoin: 'DOGEUSDT',
      litecoin: 'LTCUSDT',
      polygon: 'MATICUSDT',
      polkadot: 'DOTUSDT',
    }
    const symbols = coinIds.map(id => symbolMap[id]).filter(Boolean);
    if (symbols.length === 0) throw new Error('No valid symbols');
    // Fetch ticker data for all symbols
    const response = await fetch(`https://api.binance.com/api/v3/ticker/24hr?symbols=${encodeURIComponent(JSON.stringify(symbols))}`);
    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
    const data = await response.json();
    if (!Array.isArray(data) || data.length === 0) throw new Error('Invalid API response format');
    // Map Binance data to CryptoPrice
    return data.map((item: any) => {
      // Reverse map symbol to id
      const id = Object.keys(symbolMap).find(key => symbolMap[key] === item.symbol) || item.symbol;
      return {
        id,
        symbol: item.symbol.replace('USDT', '').toLowerCase(),
        name: id.charAt(0).toUpperCase() + id.slice(1),
        current_price: parseFloat(item.lastPrice),
        price_change_percentage_24h: parseFloat(item.priceChangePercent),
        high_24h: parseFloat(item.highPrice),
        low_24h: parseFloat(item.lowPrice),
        total_volume: parseFloat(item.quoteVolume),
        last_updated: new Date().toISOString(),
      };
    });
  } catch (error) {
    console.warn('API fetch failed, using default data:', error);
    // Return default data instead of throwing
    return getDefaultCryptoData().filter((coin) => coinIds.includes(coin.id));
  }
}

// Fetch historical data with robust error handling
export async function fetchHistoricalData(coinId: string, days = 30): Promise<CandlestickData[]> {
  try {
    // Try OHLC endpoint first
    const ohlcParams = new URLSearchParams({
      vs_currency: 'usd',
      days: days.toString(),
      endpoint: 'ohlc',
    })
    const ohlcResponse = await fetch(
      `/api/coingecko?coinId=${coinId}&vs_currency=usd&days=${days}&endpoint=ohlc`,
      {
        headers: {
          Accept: "application/json",
        },
      },
    )
    if (ohlcResponse.ok) {
      const ohlcData = await ohlcResponse.json()
      if (Array.isArray(ohlcData) && ohlcData.length > 0) {
        return ohlcData.map((item: number[]) => ({
          time: item[0],
          open: item[1],
          high: item[2],
          low: item[3],
          close: item[4],
          volume: Math.random() * 1000000000 + 500000000, // Simulated volume
        }))
      }
    }
    // Fallback to market_chart endpoint
    const chartResponse = await fetch(
      `/api/coingecko?coinId=${coinId}&vs_currency=usd&days=${days}&endpoint=market_chart`,
      {
        headers: {
          Accept: "application/json",
        },
      },
    )
    if (chartResponse.ok) {
      const chartData = await chartResponse.json()
      if (chartData.prices && Array.isArray(chartData.prices)) {
        return chartData.prices.map((price: number[], index: number) => {
          const basePrice = price[1]
          const volatility = 0.02
          return {
            time: price[0],
            open: basePrice * (1 + (Math.random() - 0.5) * volatility),
            high: basePrice * (1 + Math.random() * volatility),
            low: basePrice * (1 - Math.random() * volatility),
            close: basePrice,
            volume: Math.random() * 1000000000 + 500000000,
          }
        })
      }
    }
    throw new Error("All API endpoints failed")
  } catch (error) {
    console.warn(`Historical data fetch failed for ${coinId}, using simulated data:`, error)
    // Always return simulated data instead of throwing
    return generateCandlestickData(coinId, days)
  }
}

// Fetch historical OHLCV data from Binance
export async function fetchBinanceOHLCV(symbol: string, days = 30): Promise<CandlestickData[]> {
  try {
    // Binance returns up to 1000 candles per request; 1d interval for daily candles
    const endTime = Date.now();
    const startTime = endTime - days * 24 * 60 * 60 * 1000;
    const url = `https://api.binance.com/api/v3/klines?symbol=${symbol}&interval=1d&startTime=${startTime}&endTime=${endTime}`;
    const response = await fetch(url);
    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
    const data = await response.json();
    if (!Array.isArray(data) || data.length === 0) throw new Error('Invalid API response format');
    // Map Binance kline data to CandlestickData
    return data.map((item: any[]) => ({
      time: item[0], // open time (ms)
      open: parseFloat(item[1]),
      high: parseFloat(item[2]),
      low: parseFloat(item[3]),
      close: parseFloat(item[4]),
      volume: parseFloat(item[7]), // quote asset volume
    }));
  } catch (error) {
    console.warn('Binance OHLCV fetch failed, using simulated data:', error);
    // Always return simulated data instead of throwing
    return generateCandlestickData(symbol.toLowerCase(), days);
  }
}

// Fetch real-time OHLC data from our backend with MongoDB persistence
export async function fetchRealTimeOHLC(symbol: string, interval: string = '1m', limit: number = 100): Promise<CandlestickData[]> {
  try {
    const response = await fetch(`http://localhost:5000/api/ohlc/latest?symbol=${symbol}&interval=${interval}&limit=${limit}`);
    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
    const data = await response.json();
    
    if (data.candles && Array.isArray(data.candles)) {
      return data.candles;
    }
    
    throw new Error('Invalid response format');
  } catch (error) {
    console.warn('Real-time OHLC fetch failed, using simulated data:', error);
    // Fallback to simulated data
    return generateCandlestickData(symbol.toLowerCase(), Math.ceil(limit / 24)); // Approximate days
  }
}

// Fetch regular OHLC data from our backend
export async function fetchOHLC(symbol: string, interval: string = '1m', limit: number = 100): Promise<CandlestickData[]> {
  try {
    const response = await fetch(`http://localhost:5000/api/ohlc?symbol=${symbol}&interval=${interval}&limit=${limit}`);
    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
    const data = await response.json();
    
    if (data.candles && Array.isArray(data.candles)) {
      return data.candles;
    }
    
    throw new Error('Invalid response format');
  } catch (error) {
    console.warn('OHLC fetch failed, using simulated data:', error);
    // Fallback to simulated data
    return generateCandlestickData(symbol.toLowerCase(), Math.ceil(limit / 24)); // Approximate days
  }
}

// Utility functions
export const formatPrice = (price: number): string => {
  if (typeof price !== "number" || isNaN(price)) return "0.00"

  if (price >= 1000) {
    return price.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
  }
  return price.toFixed(4)
}

export const formatVolume = (volume: number): string => {
  if (typeof volume !== "number" || isNaN(volume)) return "$0"

  if (volume >= 1e9) {
    return `$${(volume / 1e9).toFixed(1)}B`
  }
  if (volume >= 1e6) {
    return `$${(volume / 1e6).toFixed(1)}M`
  }
  return `$${volume.toLocaleString()}`
}

export const formatPercentage = (percentage: number): string => {
  if (typeof percentage !== "number" || isNaN(percentage)) return "0.00%"
  return `${percentage >= 0 ? "+" : ""}${percentage.toFixed(2)}%`
}
