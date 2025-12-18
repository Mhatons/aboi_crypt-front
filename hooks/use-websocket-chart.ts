"use client"

import { useState, useEffect, useRef, useCallback } from "react"
import { webSocketClient, type OHLCUpdate, type ConnectionStatus, type WebSocketError } from "@/lib/websocket-client"

export interface ChartData {
  time: number
  open: number
  high: number
  low: number
  close: number
  volume: number
}

export function useWebSocketChart(symbol: string, interval: string = '1m') {
  const [chartData, setChartData] = useState<ChartData[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null)
  const [connectionStatus, setConnectionStatus] = useState<"connected" | "disconnected" | "connecting">("disconnected")
  const isInitialized = useRef(false)
  const currentSymbol = useRef(symbol)
  const currentInterval = useRef(interval)
  const unsubscribeRef = useRef<(() => void) | null>(null)

  // Handle OHLC updates from WebSocket
  const handleOHLCUpdate = useCallback((update: OHLCUpdate) => {
    if (update.symbol === symbol && update.interval === interval) {
      setChartData(update.candles)
      setLastUpdated(new Date(update.timestamp))
      setLoading(false)
      setError(null)
      // Update connection status to connected when we receive data
      setConnectionStatus("connected")
    }
  }, [symbol, interval])

  // Handle connection status updates
  const handleConnectionStatus = useCallback((status: ConnectionStatus) => {
    console.log('📈 Chart: Connection status update:', status)
    setConnectionStatus(status.connected ? "connected" : "disconnected")
    
    if (status.connected) {
      setError(null)
    }
  }, [])

  // Handle WebSocket errors
  const handleWebSocketError = useCallback((wsError: WebSocketError) => {
    console.error('WebSocket chart error:', wsError)
    setError(`Chart error: ${wsError.message}`)
  }, [])

  // Initialize WebSocket connection and chart data
  useEffect(() => {
    // Clean up previous subscription if symbol or interval changed
    if (unsubscribeRef.current) {
      unsubscribeRef.current()
      unsubscribeRef.current = null
    }

    // Don't reinitialize if same symbol and interval
    if (isInitialized.current && currentSymbol.current === symbol && currentInterval.current === interval) {
      return
    }

    isInitialized.current = true
    currentSymbol.current = symbol
    currentInterval.current = interval

    const initializeChart = async () => {
      try {
        setLoading(true)
        setError(null)
        setConnectionStatus("connecting")

        // Connect to WebSocket if not already connected
        if (!webSocketClient.isConnectedToServer()) {
          await webSocketClient.connect()
        } else {
          // If already connected, update status
          setConnectionStatus("connected")
        }

        // Set up event listeners
        const unsubscribeOHLC = webSocketClient.onOHLCUpdate(handleOHLCUpdate)
        const unsubscribeStatus = webSocketClient.onConnectionStatus(handleConnectionStatus)
        const unsubscribeError = webSocketClient.onError(handleWebSocketError)

        // Subscribe to OHLC updates for this symbol and interval
        webSocketClient.subscribeToOHLC(symbol, interval)

        // Store cleanup function
        unsubscribeRef.current = () => {
          unsubscribeOHLC()
          unsubscribeStatus()
          unsubscribeError()
          webSocketClient.unsubscribeFromOHLC(symbol, interval)
        }

        console.log(`📈 Chart subscribed to OHLC: ${symbol} ${interval}`)
      } catch (err) {
        console.error('Failed to initialize chart WebSocket:', err)
        setError("Failed to connect to chart data")
        setConnectionStatus("disconnected")
        setLoading(false)
      }
    }

    initializeChart()

    // Cleanup on unmount or when symbol/interval changes
    return () => {
      if (unsubscribeRef.current) {
        unsubscribeRef.current()
        unsubscribeRef.current = null
      }
    }
  }, [symbol, interval, handleOHLCUpdate, handleConnectionStatus, handleWebSocketError])

  // Manual refresh function
  const refreshChart = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      
      // Re-subscribe to get fresh data
      webSocketClient.subscribeToOHLC(symbol, interval)
      console.log(`📈 Chart refresh requested for: ${symbol} ${interval}`)
    } catch (err) {
      setError("Failed to refresh chart data")
      console.error("Chart refresh error:", err)
    } finally {
      setLoading(false)
    }
  }, [symbol, interval])

  return {
    chartData,
    loading,
    error,
    lastUpdated,
    connectionStatus,
    refreshChart,
    isConnected: webSocketClient.isConnectedToServer(),
  }
} 