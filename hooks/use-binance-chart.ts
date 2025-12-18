"use client"

import { useState, useEffect, useRef, useCallback } from "react"
import { webSocketClient } from "@/lib/websocket-client"

export interface BinanceCandle {
  time: number
  open: number
  high: number
  low: number
  close: number
  volume: number
}

export interface ChartConnectionStatus {
  connected: boolean
  timestamp: number
  lastUpdate?: string | null
}

export interface ChartError {
  message: string
  symbol?: string
  interval?: string
  supportedSymbols?: string[]
  supportedIntervals?: string[]
}

export function useBinanceChart(symbol: string, interval: string = '1m') {
  const [chartData, setChartData] = useState<BinanceCandle[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null)
  const [connectionStatus, setConnectionStatus] = useState<'connected' | 'disconnected' | 'connecting'>('connecting')
  const [currentPrice, setCurrentPrice] = useState<number | null>(null)
  const [currentCandle, setCurrentCandle] = useState<BinanceCandle | null>(null)

  const cleanupRef = useRef<(() => void) | null>(null)
  const connectionTimeoutRef = useRef<NodeJS.Timeout | null>(null)
  const didUnsubscribe = useRef(false)

  // Cleanup connection timeout on unmount
  useEffect(() => {
    return () => {
      if (connectionTimeoutRef.current) {
        clearTimeout(connectionTimeoutRef.current)
      }
    }
  }, [])

  // Strict event filtering: only update state for current symbol/interval
  const isCurrent = (s: string, i: string) => s === symbol && i === interval

  // Handle candle updates
  const handleCandleUpdate = useCallback((data: { symbol: string; interval: string; candle: BinanceCandle }) => {
    if (!isCurrent(data.symbol, data.interval)) return
    setChartData(prevData => {
      const newData = [...prevData]
      const existingIndex = newData.findIndex(c => c.time === data.candle.time)
      if (existingIndex !== -1) {
        newData[existingIndex] = data.candle
      } else {
        newData.push(data.candle)
      }
      // Sort by time and remove duplicates
      return newData
        .sort((a, b) => a.time - b.time)
        .filter((candle, idx, arr) => idx === 0 || candle.time !== arr[idx - 1].time)
    })
    setLastUpdated(new Date())
    setConnectionStatus("connected")
  }, [symbol, interval])

  // Handle historical data
  const handleHistoricalData = useCallback((data: { symbol: string; interval: string; candles: BinanceCandle[] }) => {
    if (!isCurrent(data.symbol, data.interval)) return
    const sortedCandles = data.candles
      .sort((a, b) => a.time - b.time)
      .filter((candle, idx, arr) => idx === 0 || candle.time !== arr[idx - 1].time)
    setChartData(sortedCandles)
    setLastUpdated(new Date())
    setLoading(false)
    setConnectionStatus("connected")
  }, [symbol, interval])

  // Handle connection status
  const handleConnectionStatus = useCallback((status: ChartConnectionStatus) => {
    if (!status.connected) {
      if (connectionTimeoutRef.current) clearTimeout(connectionTimeoutRef.current)
      connectionTimeoutRef.current = setTimeout(() => setConnectionStatus("disconnected"), 2000)
    } else {
      setConnectionStatus("connected")
      setError(null)
      if (status.lastUpdate) setLastUpdated(new Date(status.lastUpdate))
    }
  }, [])

  // Handle WebSocket errors
  const handleChartError = useCallback((wsError: ChartError) => {
    setError(wsError && wsError.message ? `Chart error: ${wsError.message}` : 'Chart error')
  }, [])

  // Handle live price updates
  const handleCurrentPriceUpdate = useCallback((data: { symbol: string; interval: string; currentPrice: number }) => {
    if (data.symbol !== symbol) return
    setCurrentPrice(data.currentPrice)
    setLastUpdated(new Date())
    setConnectionStatus("connected")
    setChartData(prev => {
      if (prev.length === 0) return prev
      const lastCandle = prev[prev.length - 1]
      const updatedCandle: BinanceCandle = {
        ...lastCandle,
        close: data.currentPrice,
        high: Math.max(lastCandle.high, data.currentPrice),
        low: Math.min(lastCandle.low, data.currentPrice)
      }
      return [...prev.slice(0, -1), updatedCandle]
    })
  }, [symbol])

  // Handle live current candle updates
  const handleCurrentCandleUpdate = useCallback((data: { symbol: string; interval: string; candle: BinanceCandle }) => {
    if (!isCurrent(data.symbol, data.interval)) return
    setCurrentCandle(data.candle)
    setLastUpdated(new Date())
    setConnectionStatus("connected")
  }, [symbol, interval])

  // Atomic cleanup and subscription on symbol/interval change
  useEffect(() => {
    // Prevent subscribing to unsupported symbol
    if (symbol === 'USDTUSDT') {
      setError('Chart error: Unsupported symbol: USDTUSDT')
      setLoading(false)
      setConnectionStatus('disconnected')
      setChartData([])
      setCurrentCandle(null)
      setCurrentPrice(null)
      return
    }
    // Cleanup previous subscription and listeners
    if (cleanupRef.current) {
      cleanupRef.current()
      cleanupRef.current = null
    }
    // Reset all chart state immediately
    setChartData([])
    setCurrentCandle(null)
    setCurrentPrice(null)
    setError(null)
    setLoading(true)
    setConnectionStatus("connecting")

    // Always initialize to a no-op function to ensure callability
    let unsubCandleUpdate = () => {}
    let unsubHistorical = () => {}
    let unsubConn = () => {}
    let unsubErr = () => {}
    let unsubPrice = () => {}
    let unsubCurrentCandle = () => {}

    // Subscribe and set up listeners
    (async () => {
      if (!webSocketClient.isConnectedToServer()) {
        await webSocketClient.connect()
      }
      unsubCandleUpdate = webSocketClient.onChartCandleUpdate(handleCandleUpdate)
      unsubHistorical = webSocketClient.onChartHistoricalData(handleHistoricalData)
      unsubConn = webSocketClient.onChartConnectionStatus(handleConnectionStatus)
      unsubErr = webSocketClient.onChartError(handleChartError)
      unsubPrice = webSocketClient.onChartCurrentPriceUpdate(handleCurrentPriceUpdate)
      unsubCurrentCandle = webSocketClient.onChartCurrentCandleUpdate(handleCurrentCandleUpdate)
      webSocketClient.subscribeToOHLC(symbol, interval)
      // Fetch initial historical data
      try {
        const response = await fetch(`http://localhost:5000/api/chart/history/${symbol}?interval=${interval}`)
        if (response.ok) {
          const data = await response.json()
          if (!didUnsubscribe.current) {
            const sortedCandles = data.candles
              .sort((a: BinanceCandle, b: BinanceCandle) => a.time - b.time)
              .filter((candle: BinanceCandle, idx: number, arr: BinanceCandle[]) => idx === 0 || candle.time !== arr[idx - 1].time)
            setChartData(sortedCandles)
            setLastUpdated(new Date())
            setLoading(false)
            setConnectionStatus("connected")
          }
        }
      } catch (err) {
        if (!didUnsubscribe.current) {
          setLoading(false)
          setConnectionStatus("disconnected")
        }
      }
    })()

    // Cleanup function
    cleanupRef.current = () => {
      didUnsubscribe.current = true
      unsubCandleUpdate && unsubCandleUpdate()
      unsubHistorical && unsubHistorical()
      unsubConn && unsubConn()
      unsubErr && unsubErr()
      unsubPrice && unsubPrice()
      unsubCurrentCandle && unsubCurrentCandle()
      webSocketClient.unsubscribeFromOHLC(symbol, interval)
    }
    return () => {
      if (typeof cleanupRef.current === "function") {
        cleanupRef.current()
      }
      cleanupRef.current = null
    }
  }, [symbol, interval, handleCandleUpdate, handleHistoricalData, handleConnectionStatus, handleChartError, handleCurrentPriceUpdate, handleCurrentCandleUpdate])

  // Manual refresh function
  const refreshChart = useCallback(async () => {
    setLoading(true)
    setError(null)
    webSocketClient.unsubscribeFromOHLC(symbol, interval)
    webSocketClient.subscribeToOHLC(symbol, interval)
    setLoading(false)
  }, [symbol, interval])

  return {
    chartData,
    loading,
    error,
    lastUpdated,
    connectionStatus,
    refreshChart,
    isConnected: webSocketClient.isConnectedToServer(),
    currentPrice,
    currentCandle,
  }
} 