"use client"

import LightweightCandlestickChart from './LightweightCandlestickChart'

interface RealCandlestickChartProps {
  coinId: string
  coinSymbol: string
  coinName: string
  interval?: string // Add this prop for interval selection
  height?: number // Add this prop for chart height
}

export function RealCandlestickChart({ coinId, coinSymbol, coinName, interval = '1m', height = 400 }: RealCandlestickChartProps) {
  // Map coinId to Binance symbol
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
  const binanceSymbol = symbolMap[coinId] || 'BTCUSDT'

  return (
    <div className="w-full">
      <div className="mb-4 p-4 bg-white/5 rounded-lg border border-white/10">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xl font-bold text-white">
              {coinName} ({coinSymbol})
            </h3>
            <p className="text-sm text-gray-400">Real-time candlestick chart</p>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold text-white">Live</div>
            <div className="text-sm text-green-400">Binance Data</div>
          </div>
        </div>
      </div>
      <div className="relative w-full bg-slate-900/50 rounded-lg border border-white/10 overflow-hidden" style={{ minHeight: height }}>
        <LightweightCandlestickChart 
          symbol={binanceSymbol} 
          interval={interval} 
          limit={100} 
          height={height} 
          updateFrequencyMs={60000} // Update every 1 minute
        />
      </div>
    </div>
  )
}
