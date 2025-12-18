"use client"

import { useState, useEffect, useRef, useCallback } from "react"
import { fetchCryptoPrices, type CryptoPrice } from "@/lib/crypto-api"
import { webSocketClient, type PriceUpdate, type ConnectionStatus, type WebSocketError } from "@/lib/websocket-client"

export function useRealTimeCrypto(coinIds: string[] = ["bitcoin", "ethereum", "cardano", "solana", "tether"]) {
  const [cryptoData, setCryptoData] = useState<CryptoPrice[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null)
  const [connectionStatus, setConnectionStatus] = useState<"connected" | "disconnected" | "connecting">("disconnected")
  const [socketId, setSocketId] = useState<string | null>(null)
  const isInitialized = useRef(false)

  // Map coin IDs to symbols for WebSocket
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

  // Convert coin IDs to symbols
  const symbols = coinIds.map(id => symbolMap[id]).filter(Boolean)

  // Handle price updates from WebSocket
  const handlePriceUpdate = useCallback((update: PriceUpdate) => {
    setCryptoData(prevData => {
      const newData = prevData.map(crypto => {
        // Find matching crypto by symbol
        const matchingCrypto = coinIds.find(id => symbolMap[id] === update.symbol)
        if (matchingCrypto && crypto.id === matchingCrypto) {
          return {
            ...crypto,
            current_price: update.price,
            price_change_percentage_24h: update.change24h,
            total_volume: update.volume,
            high_24h: update.high24h,
            low_24h: update.low24h,
            last_updated: new Date(update.timestamp).toISOString(),
          }
        }
        return crypto
      })
      return newData
    })
    setLastUpdated(new Date())
  }, [coinIds])

  // Handle connection status updates
  const handleConnectionStatus = useCallback((status: ConnectionStatus) => {
    setConnectionStatus(status.connected ? "connected" : "disconnected")
    setSocketId(status.socketId || null)
    
    if (status.connected) {
      setError(null)
    }
  }, [])

  // Handle WebSocket errors
  const handleWebSocketError = useCallback((wsError: WebSocketError) => {
    console.error('WebSocket error:', wsError)
    setError(`WebSocket error: ${wsError.message}`)
  }, [])

  // Initialize WebSocket connection and data
  useEffect(() => {
    if (isInitialized.current) return
    isInitialized.current = true

    const initializeWebSocket = async () => {
      try {
        setLoading(true)
        setConnectionStatus("connecting")

        // First, fetch initial data via REST API
        const initialData = await fetchCryptoPrices(coinIds)
        setCryptoData(initialData)
        setLastUpdated(new Date())
        setLoading(false)

        // Then connect to WebSocket
        await webSocketClient.connect()

        // Set up event listeners
        const unsubscribePrice = webSocketClient.onPriceUpdate(handlePriceUpdate)
        const unsubscribeStatus = webSocketClient.onConnectionStatus(handleConnectionStatus)
        const unsubscribeError = webSocketClient.onError(handleWebSocketError)

        // Subscribe to price updates for all symbols
        webSocketClient.subscribeToPrices(symbols)

        // Cleanup function
        return () => {
          unsubscribePrice()
          unsubscribeStatus()
          unsubscribeError()
          webSocketClient.unsubscribeFromPrices(symbols)
        }
      } catch (err) {
        console.error('Failed to initialize WebSocket:', err)
        setError("Failed to connect to real-time data")
        setConnectionStatus("disconnected")
        setLoading(false)
      }
    }

    const cleanup = initializeWebSocket()

    return () => {
      cleanup.then(unsubscribe => {
        if (unsubscribe) unsubscribe()
      })
    }
  }, [coinIds.join(','), symbols.join(',')])

  // Manual refresh function
  const refreshData = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      
      const data = await fetchCryptoPrices(coinIds)
      setCryptoData(data)
      setLastUpdated(new Date())
    } catch (err) {
      setError("Failed to refresh data")
      console.error("Refresh error:", err)
    } finally {
      setLoading(false)
    }
  }, [coinIds])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      webSocketClient.disconnect()
    }
  }, [])

  return {
    cryptoData,
    loading,
    error,
    lastUpdated,
    connectionStatus,
    socketId,
    refreshData,
    isConnected: webSocketClient.isConnectedToServer(),
  }
}
