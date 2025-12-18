"use client"

import BinanceCandlestickChart from '@/components/binance-candlestick-chart'
import { useState } from 'react'

export default function BinanceChartDemo() {
  const [selectedSymbol, setSelectedSymbol] = useState('BTCUSDT')
  const [selectedInterval, setSelectedInterval] = useState('1m')

  const symbols = [
    { id: 'BTCUSDT', name: 'Bitcoin (BTC)' },
    { id: 'ETHUSDT', name: 'Ethereum (ETH)' },
    { id: 'SOLUSDT', name: 'Solana (SOL)' },
    { id: 'ADAUSDT', name: 'Cardano (ADA)' },
    { id: 'BNBUSDT', name: 'Binance Coin (BNB)' },
    { id: 'XRPUSDT', name: 'Ripple (XRP)' },
    { id: 'DOGEUSDT', name: 'Dogecoin (DOGE)' },
    { id: 'LTCUSDT', name: 'Litecoin (LTC)' },
    { id: 'MATICUSDT', name: 'Polygon (MATIC)' },
    { id: 'DOTUSDT', name: 'Polkadot (DOT)' },
  ]

  const intervals = [
    { id: '1m', name: '1 Minute' },
    { id: '5m', name: '5 Minutes' },
    { id: '15m', name: '15 Minutes' },
    { id: '1h', name: '1 Hour' },
    { id: '4h', name: '4 Hours' },
    { id: '1d', name: '1 Day' },
  ]

  return (
    <div className="min-h-screen bg-slate-900 text-white p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-4">Binance Real-Time Chart Demo</h1>
          <p className="text-gray-400 mb-6">
            Professional-grade crypto charts with real-time data from Binance WebSocket API
          </p>
          
          {/* Controls */}
          <div className="flex flex-wrap gap-4 mb-6">
            <div>
              <label className="block text-sm font-medium mb-2">Symbol</label>
              <select
                value={selectedSymbol}
                onChange={(e) => setSelectedSymbol(e.target.value)}
                className="bg-gray-800 text-white rounded px-3 py-2 border border-gray-700"
              >
                {symbols.map((symbol) => (
                  <option key={symbol.id} value={symbol.id}>
                    {symbol.name}
                  </option>
                ))}
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-2">Interval</label>
              <select
                value={selectedInterval}
                onChange={(e) => setSelectedInterval(e.target.value)}
                className="bg-gray-800 text-white rounded px-3 py-2 border border-gray-700"
              >
                {intervals.map((interval) => (
                  <option key={interval.id} value={interval.id}>
                    {interval.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Chart */}
        <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
          <div className="mb-4">
            <h2 className="text-xl font-semibold mb-2">
              {symbols.find(s => s.id === selectedSymbol)?.name} - {intervals.find(i => i.id === selectedInterval)?.name}
            </h2>
            <p className="text-sm text-gray-400">
              Real-time candlestick data from Binance WebSocket API
            </p>
          </div>
          
          <BinanceCandlestickChart
            symbol={selectedSymbol}
            interval={selectedInterval}
            height={500}
            showControls={true}
          />
        </div>

        {/* Features */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-slate-800 p-6 rounded-lg border border-slate-700">
            <h3 className="text-lg font-semibold mb-3">🚀 Real-Time Data</h3>
            <p className="text-gray-400 text-sm">
              Direct connection to Binance WebSocket API for ultra-low latency updates
            </p>
          </div>
          
          <div className="bg-slate-800 p-6 rounded-lg border border-slate-700">
            <h3 className="text-lg font-semibold mb-3">📊 1000 Candle History</h3>
            <p className="text-gray-400 text-sm">
              Rolling window of 1000 candles with automatic cleanup for optimal performance
            </p>
          </div>
          
          <div className="bg-slate-800 p-6 rounded-lg border border-slate-700">
            <h3 className="text-lg font-semibold mb-3">⚡ Professional Grade</h3>
            <p className="text-gray-400 text-sm">
              Same data source as major trading platforms with millisecond precision
            </p>
          </div>
        </div>

        {/* Technical Details */}
        <div className="mt-8 bg-slate-800 p-6 rounded-lg border border-slate-700">
          <h3 className="text-lg font-semibold mb-4">Technical Implementation</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div>
              <h4 className="font-medium mb-2">Backend Features:</h4>
              <ul className="text-gray-400 space-y-1">
                <li>• Binance WebSocket connection with auto-reconnect</li>
                <li>• In-memory candle storage with rolling 1000 limit</li>
                <li>• Socket.IO rooms for efficient broadcasting</li>
                <li>• Historical data API endpoint</li>
                <li>• Health monitoring and error handling</li>
              </ul>
            </div>
            <div>
              <h4 className="font-medium mb-2">Frontend Features:</h4>
              <ul className="text-gray-400 space-y-1">
                <li>• Lightweight Charts for smooth rendering</li>
                <li>• Real-time candle updates</li>
                <li>• Connection status monitoring</li>
                <li>• Responsive design with resize handling</li>
                <li>• Error handling and retry logic</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
} 