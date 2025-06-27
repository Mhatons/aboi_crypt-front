"use client"

import { useState, useEffect } from "react"
import { Badge } from "@/components/ui/badge"
import { Activity, Zap, TrendingUp, Wifi } from "lucide-react"

interface LivePriceIndicatorProps {
  isConnected: boolean
  lastUpdated: Date | null
  isLive: boolean
  connectionStatus?: string
}

export function LivePriceIndicator({ isConnected, lastUpdated, isLive, connectionStatus }: LivePriceIndicatorProps) {
  const [pulse, setPulse] = useState(false)
  const [updateCount, setUpdateCount] = useState(0)

  useEffect(() => {
    if (isLive && lastUpdated) {
      setPulse(true)
      setUpdateCount((prev) => prev + 1)
      const timeout = setTimeout(() => setPulse(false), 400)
      return () => clearTimeout(timeout)
    }
  }, [lastUpdated, isLive])

  const getStatusInfo = () => {
    return {
      icon: <Zap className="w-3 h-3 mr-1" />,
      text: "Live Market",
      className: "bg-green-500/20 text-green-400 border-green-500/30",
    }
  }

  const statusInfo = getStatusInfo()

  return (
    <div className="flex items-center space-x-2">
      <Badge className={`transition-all duration-300 ${statusInfo.className} ${pulse ? "scale-110 shadow-lg" : ""}`}>
        {statusInfo.icon}
        {statusInfo.text}
      </Badge>

      {isLive && (
        <div className="flex items-center space-x-2">
          <div className="flex items-center space-x-1">
            <Activity className={`w-3 h-3 text-green-400 ${pulse ? "animate-pulse" : ""}`} />
            <span className="text-xs text-gray-400">
              {lastUpdated ? lastUpdated.toLocaleTimeString() : "Updating..."}
            </span>
          </div>

          <div className="flex items-center space-x-1">
            <TrendingUp className="w-3 h-3 text-blue-400" />
            <span className="text-xs text-blue-400">{updateCount} updates</span>
          </div>

          <div className="flex items-center space-x-1">
            <Wifi className="w-3 h-3 text-purple-400" />
            <span className="text-xs text-purple-400">Real-time</span>
          </div>
        </div>
      )}
    </div>
  )
}
