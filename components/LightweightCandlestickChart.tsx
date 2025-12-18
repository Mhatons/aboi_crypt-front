"use client"

import { useEffect, useRef } from "react"
import { createChart, CandlestickSeriesOptions, UTCTimestamp, Time } from 'lightweight-charts'
import { useWebSocketChart, type ChartData } from '@/hooks/use-websocket-chart'
import { webSocketClient } from '@/lib/websocket-client'
import { useState } from 'react'

interface LightweightCandlestickChartProps {
  symbol: string
  interval?: string
  limit?: number
  height?: number
  updateFrequencyMs?: number // Keep for backward compatibility but not used
}

export default function LightweightCandlestickChart({ symbol, interval = '1m', limit, height = 400 }: LightweightCandlestickChartProps) {
  const chartContainerRef = useRef<HTMLDivElement>(null)
  const chartRef = useRef<any>(null)
  const seriesRef = useRef<any>(null)

  // Use WebSocket hook for real-time data
  const { chartData, loading, error, lastUpdated, connectionStatus, refreshChart } = useWebSocketChart(symbol, interval)

  useEffect(() => {
    if (!chartContainerRef.current) return;
    if (chartRef.current) return;
    
    chartRef.current = createChart(chartContainerRef.current, {
      width: chartContainerRef.current.offsetWidth,
      height,
      layout: { background: { color: '#18181b' }, textColor: '#e5e7eb' },
      grid: { vertLines: { color: '#27272a' }, horzLines: { color: '#27272a' } },
      crosshair: { mode: 1 },
      timeScale: { timeVisible: true, secondsVisible: false },
      rightPriceScale: { borderColor: '#27272a' },
    });
    
    seriesRef.current = chartRef.current.addCandlestickSeries({
      upColor: '#10b981',
      downColor: '#ef4444',
      borderVisible: false,
      wickUpColor: '#10b981',
      wickDownColor: '#ef4444',
    } as CandlestickSeriesOptions);
    
    return () => {
      chartRef.current?.remove();
      chartRef.current = null;
      seriesRef.current = null;
    };
  }, [height, symbol, interval, limit]);

  // Update chart when data changes
  useEffect(() => {
    if (seriesRef.current && chartData.length > 0) {
      const candles = chartData.map(candle => ({
        time: candle.time as UTCTimestamp,
        open: candle.open,
        high: candle.high,
        low: candle.low,
        close: candle.close,
      }));
      
      seriesRef.current.setData(candles);
      console.log(`[Chart] Updated ${symbol} with ${candles.length} candles via WebSocket`);
    }
  }, [chartData, symbol]);

  return (
    <div className="w-full" style={{ minHeight: height }}>
      {/* Connection Status */}
      <div className="flex justify-between items-center mb-2">
        <div className="flex items-center space-x-2">
          <div className={`w-2 h-2 rounded-full ${webSocketClient.isConnectedToServer() ? 'bg-green-500' : 'bg-red-500'}`} />
          <span className="text-xs text-gray-400">
            {webSocketClient.isConnectedToServer() ? 'WebSocket Connected' : 'WebSocket Disconnected'}
          </span>
        </div>
        
        {/* Refresh Button */}
        <button
          onClick={refreshChart}
          className="flex items-center px-3 py-1 bg-purple-600 hover:bg-purple-700 text-white rounded shadow text-sm disabled:opacity-60"
          disabled={loading}
        >
          {loading ? (
            <span className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></span>
          ) : (
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582M20 20v-5h-.581M5.635 19A9 9 0 1 0 6 6.35" />
            </svg>
          )}
          Refresh
        </button>
      </div>
      
      {/* Error Display */}
      {error && (
        <div className="mb-2 p-2 bg-red-500/20 border border-red-500/30 rounded text-red-400 text-xs">
          {error}
        </div>
      )}
      
      <div ref={chartContainerRef} style={{ width: '100%', height }} />
      
      {loading && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-500"></div>
        </div>
      )}
    </div>
  )
} 