"use client"

import { useEffect, useRef, useState, useCallback } from "react"
import { createChart, IChartApi, ISeriesApi, CandlestickSeriesOptions, UTCTimestamp, CandlestickSeries, LineSeries } from 'lightweight-charts'
import { useBinanceChart, type BinanceCandle } from '@/hooks/use-binance-chart'

interface BinanceCandlestickChartProps {
  symbol: string
  interval?: string
  height?: number
  showControls?: boolean
}

export default function BinanceCandlestickChart({ 
  symbol, 
  interval = '1m', 
  height = 400,
  showControls = true 
}: BinanceCandlestickChartProps) {
  const chartContainerRef = useRef<HTMLDivElement>(null)
  const chartRef = useRef<IChartApi | null>(null)
  const seriesRef = useRef<ISeriesApi<'Candlestick'> | null>(null)
  const priceLineRef = useRef<ISeriesApi<'Line'> | null>(null)
  const updateTimeoutRef = useRef<NodeJS.Timeout | null>(null)
  
  const [chartDataState, setChartDataState] = useState<BinanceCandle[]>([])
  const [livePriceLine, setLivePriceLine] = useState<any>(null)

  // Use Binance WebSocket hook for real-time data
  const { chartData, loading, error, lastUpdated, connectionStatus, refreshChart, currentPrice, currentCandle } = useBinanceChart(symbol, interval)

  // Debounced chart data update
  const debouncedSetChartData = useCallback((data: BinanceCandle[]) => {
    if (updateTimeoutRef.current) {
      clearTimeout(updateTimeoutRef.current)
    }
    
    updateTimeoutRef.current = setTimeout(() => {
      setChartDataState(data)
    }, 100) // 100ms debounce
  }, [])

  // Update chart data with debouncing
  useEffect(() => {
    if (chartData && currentCandle) {
      const allCandles = [...chartData, currentCandle]
        .sort((a, b) => a.time - b.time)
        .filter((candle, index, array) => {
          // Remove duplicates based on time
          return index === 0 || candle.time !== array[index - 1].time;
        });

      debouncedSetChartData(allCandles);
      console.log(`📊 Chart data updated with ${allCandles.length} candles`);
    } else if (chartData.length > 0) {
      // If no current candle, just use chart data
      const sortedCandles = chartData
        .sort((a, b) => a.time - b.time)
        .filter((candle, index, array) => {
          // Remove duplicates based on time
          return index === 0 || candle.time !== array[index - 1].time;
        });

      debouncedSetChartData(sortedCandles);
      console.log(`📊 Chart data updated with ${sortedCandles.length} candles`);
    }
  }, [chartData, currentCandle, debouncedSetChartData])

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (updateTimeoutRef.current) {
        clearTimeout(updateTimeoutRef.current)
      }
    }
  }, [])

  // Update live price line when current price changes
  useEffect(() => {
    if (currentPrice && chartDataState.length > 0) {
      const lastCandle = chartDataState[chartDataState.length - 1];
      const livePriceLineData = {
        time: lastCandle.time,
        price: currentPrice,
        color: currentPrice >= lastCandle.close ? '#00ff00' : '#ff0000',
        lineWidth: 2,
        lineStyle: 0,
        axisLabelVisible: true,
        title: `Live: $${currentPrice.toFixed(2)}`
      };

      setLivePriceLine(livePriceLineData);
    }
  }, [currentPrice, chartDataState]);

  // Initialize chart
  useEffect(() => {
    if (!chartContainerRef.current) return
    if (chartRef.current) return
    
    chartRef.current = createChart(chartContainerRef.current, {
      width: chartContainerRef.current.offsetWidth,
      height,
      layout: { 
        background: { color: '#18181b' }, 
        textColor: '#e5e7eb' 
      },
      grid: { 
        vertLines: { color: '#27272a' }, 
        horzLines: { color: '#27272a' } 
      },
      crosshair: { mode: 1 },
      timeScale: { 
        timeVisible: true, 
        secondsVisible: false,
        rightOffset: 12,
        barSpacing: 3,
        fixLeftEdge: true,
        lockVisibleTimeRangeOnResize: true,
        rightBarStaysOnScroll: true,
        borderVisible: false,
        visible: true,
        tickMarkFormatter: (time: number) => {
          return new Date(time * 1000).toLocaleTimeString()
        }
      },
      rightPriceScale: { 
        borderColor: '#27272a',
        scaleMargins: {
          top: 0.1,
          bottom: 0.1,
        }
      },
      handleScroll: {
        mouseWheel: true,
        pressedMouseMove: true,
        horzTouchDrag: true,
        vertTouchDrag: true
      },
      handleScale: {
        axisPressedMouseMove: true,
        mouseWheel: true,
        pinch: true
      },
     attribution: { enabled: false } // Force-disable TradingView logo
    } as any)
    
    // Use addSeries for Candlestick and Line series
    seriesRef.current = chartRef.current.addSeries(CandlestickSeries, {
      upColor: '#10b981',
      downColor: '#ef4444',
      borderVisible: false,
      wickUpColor: '#10b981',
      wickDownColor: '#ef4444',
    })
    
    priceLineRef.current = chartRef.current.addSeries(LineSeries, {
      color: '#3b82f6',
      lineWidth: 1,
      lineStyle: 1, // Dashed line
    })
    
    return () => {
      chartRef.current?.remove()
      chartRef.current = null
      seriesRef.current = null
      priceLineRef.current = null
    }
  }, [height, symbol, interval])

  // Update chart when data changes
  useEffect(() => {
    if (seriesRef.current && chartDataState.length > 0) {
      // Convert to UTCTimestamp format and ensure proper sorting
      const formattedData = chartDataState
        .map(candle => ({
          time: candle.time as UTCTimestamp,
          open: candle.open,
          high: candle.high,
          low: candle.low,
          close: candle.close,
          volume: candle.volume
        }))
        .sort((a, b) => a.time - b.time); // Ensure ascending order

      // Set data and fit content
      seriesRef.current.setData(formattedData);
      chartRef.current?.timeScale().fitContent();

      console.log(`📊 Chart updated with ${formattedData.length} candles`);
    }
  }, [chartDataState]);

  // Update live price line
  useEffect(() => {
    if (priceLineRef.current && livePriceLine && chartDataState.length > 0) {
      const lastCandle = chartDataState[chartDataState.length - 1];
      const currentTime = Math.floor(Date.now() / 1000) as UTCTimestamp;
      
      // Create price line data with proper time ordering
      const priceLineData = [
        { time: lastCandle.time as UTCTimestamp, value: lastCandle.close },
        { time: currentTime, value: livePriceLine.price }
      ];
      
      // Ensure ascending order and remove duplicates
      const sortedPriceLineData = priceLineData
        .sort((a, b) => a.time - b.time)
        .filter((point, index, array) => {
          // Remove duplicates based on time
          return index === 0 || point.time !== array[index - 1].time;
        });
      
      // Only update if we have valid data
      if (sortedPriceLineData.length > 0) {
        try {
          priceLineRef.current.setData(sortedPriceLineData);
        } catch (error) {
          console.error('Error setting price line data:', error);
        }
      }
    }
  }, [livePriceLine, chartDataState]);

  // Handle window resize
  useEffect(() => {
    const handleResize = () => {
      if (chartRef.current && chartContainerRef.current) {
        chartRef.current.applyOptions({
          width: chartContainerRef.current.offsetWidth
        })
      }
    }

    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  return (
    <div className="w-full" style={{ minHeight: height }}>
      {showControls && (
        <>
          {/* Connection Status and Controls */}
          <div className="flex justify-between items-center mb-2">
            <div className="flex items-center space-x-2">
              <div className={`w-2 h-2 rounded-full ${
                connectionStatus === 'connected' ? 'bg-green-500' : 
                connectionStatus === 'connecting' ? 'bg-yellow-500' : 'bg-red-500'
              }`} />
              <span className="text-xs text-gray-400">
                {connectionStatus === 'connected' ? 'Binance WebSocket Connected' : 
                 connectionStatus === 'connecting' ? 'Connecting to Binance...' : 'Binance WebSocket Disconnected'}
              </span>
              {lastUpdated && (
                <span className="text-xs text-gray-500">
                  Last: {lastUpdated.toLocaleTimeString()}
                </span>
              )}
              {currentPrice && (
                <span className="text-xs text-green-400 font-medium">
                  Live: ${currentPrice.toFixed(2)}
                </span>
              )}
              <span className="text-xs text-blue-400">
                Real-time updates
              </span>
            </div>
          </div>
          {/* Error Display */}
          {error && (
            <div className="mb-2 p-2 bg-red-500/20 border border-red-500/30 rounded text-red-400 text-xs">
              {error}
            </div>
          )}
        </>
      )}
      {/* No Data Message */}
      {chartDataState.length === 0 && !loading && !error && (
        <div className="flex items-center justify-center h-64 text-gray-400 text-sm">
          No data available for this symbol/interval.
        </div>
      )}
      
      <div ref={chartContainerRef} className="w-full" />
    </div>
  )
} 