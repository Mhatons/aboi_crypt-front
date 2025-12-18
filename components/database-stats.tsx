"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Database, Trash2, RefreshCw, TrendingUp } from "lucide-react"

interface DatabaseStats {
  totalCandles: number
  symbols: string[]
  intervals: string[]
}

interface ConnectionStatus {
  [key: string]: {
    isConnected: boolean
    reconnectAttempts: number
    pendingCandles: number
    lastPing: number
  }
}

export function DatabaseStats() {
  const [stats, setStats] = useState<DatabaseStats | null>(null)
  const [connections, setConnections] = useState<ConnectionStatus>({})
  const [loading, setLoading] = useState(true)
  const [cleaning, setCleaning] = useState(false)

  const fetchStats = async () => {
    try {
      setLoading(true)
      const [statsResponse, connectionsResponse] = await Promise.all([
        fetch('http://localhost:5000/api/ohlc/stats'),
        fetch('http://localhost:5000/api/ohlc/connections')
      ])
      
      if (statsResponse.ok) {
        const statsData = await statsResponse.json()
        setStats(statsData)
      }
      
      if (connectionsResponse.ok) {
        const connectionsData = await connectionsResponse.json()
        setConnections(connectionsData)
      }
    } catch (error) {
      console.error('Error fetching database stats:', error)
    } finally {
      setLoading(false)
    }
  }

  const triggerCleanup = async () => {
    try {
      setCleaning(true)
      const response = await fetch('http://localhost:5000/api/ohlc/cleanup', {
        method: 'POST'
      })
      if (response.ok) {
        // Refresh stats after cleanup
        await fetchStats()
      }
    } catch (error) {
      console.error('Error triggering cleanup:', error)
    } finally {
      setCleaning(false)
    }
  }

  const cleanupConnections = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/ohlc/connections/cleanup', {
        method: 'POST'
      })
      if (response.ok) {
        await fetchStats()
      }
    } catch (error) {
      console.error('Error cleaning up connections:', error)
    }
  }

  useEffect(() => {
    fetchStats()
  }, [])

  if (loading) {
    return (
      <Card className="bg-white/5 border-white/10 backdrop-blur-sm">
        <CardContent className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-500"></div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-white/5 border-white/10 backdrop-blur-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-300">Total Candles</CardTitle>
            <Database className="h-4 w-4 text-purple-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-white">
              {stats?.totalCandles?.toLocaleString() ?? 0}
            </div>
            <p className="text-xs text-green-400">Stored in MongoDB</p>
          </CardContent>
        </Card>

        <Card className="bg-white/5 border-white/10 backdrop-blur-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-300">Active Symbols</CardTitle>
            <TrendingUp className="h-4 w-4 text-blue-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-white">
              {stats?.symbols?.length ?? 0}
            </div>
            <p className="text-xs text-blue-400">Trading pairs</p>
          </CardContent>
        </Card>

        <Card className="bg-white/5 border-white/10 backdrop-blur-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-300">Time Intervals</CardTitle>
            <RefreshCw className="h-4 w-4 text-green-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-white">
              {stats?.intervals?.length ?? 0}
            </div>
            <p className="text-xs text-green-400">Chart intervals</p>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="bg-white/5 border-white/10 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="text-white">Active Trading Symbols</CardTitle>
            <CardDescription className="text-gray-300">
              Symbols currently being tracked
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {stats?.symbols?.map((symbol) => (
                <Badge key={symbol} className="bg-purple-500/20 text-purple-400 border-purple-500/30">
                  {symbol}
                </Badge>
              )) || (
                <p className="text-gray-400 text-sm">No symbols found</p>
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white/5 border-white/10 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="text-white">Time Intervals</CardTitle>
            <CardDescription className="text-gray-300">
              Chart intervals being tracked
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {stats?.intervals?.map((interval) => (
                <Badge key={interval} className="bg-blue-500/20 text-blue-400 border-blue-500/30">
                  {interval}
                </Badge>
              )) || (
                <p className="text-gray-400 text-sm">No intervals found</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* WebSocket Connections */}
      <Card className="bg-white/5 border-white/10 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="text-white">WebSocket Connections</CardTitle>
          <CardDescription className="text-gray-300">
            Real-time connection status and performance
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {Object.entries(connections).map(([key, connection]) => (
              <div key={key} className="flex items-center justify-between p-4 bg-white/5 rounded-lg border border-white/10">
                <div>
                  <h4 className="text-white font-medium">{key}</h4>
                  <p className="text-gray-400 text-sm">
                    Status: {connection.isConnected ? 'Connected' : 'Disconnected'} | 
                    Reconnect Attempts: {connection.reconnectAttempts} | 
                    Pending Candles: {connection.pendingCandles}
                  </p>
                </div>
                <Badge className={connection.isConnected ? "bg-green-500/20 text-green-400 border-green-500/30" : "bg-red-500/20 text-red-400 border-red-500/30"}>
                  {connection.isConnected ? 'Active' : 'Inactive'}
                </Badge>
              </div>
            ))}
            {Object.keys(connections).length === 0 && (
              <p className="text-gray-400 text-sm">No active WebSocket connections</p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Actions */}
      <Card className="bg-white/5 border-white/10 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="text-white">Database Management</CardTitle>
          <CardDescription className="text-gray-300">
            Manage candle data and cleanup old records
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-white/5 rounded-lg border border-white/10">
            <div>
              <h4 className="text-white font-medium">Automatic Cleanup</h4>
              <p className="text-gray-400 text-sm">
                Old candles (older than 3 months) are automatically removed daily at 2 AM
              </p>
            </div>
            <Badge className="bg-green-500/20 text-green-400 border-green-500/30">
              Active
            </Badge>
          </div>

          <div className="flex items-center justify-between p-4 bg-white/5 rounded-lg border border-white/10">
            <div>
              <h4 className="text-white font-medium">Manual Cleanup</h4>
              <p className="text-gray-400 text-sm">
                Manually trigger cleanup of old candle data
              </p>
            </div>
            <Button
              onClick={triggerCleanup}
              disabled={cleaning}
              className="bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-600 hover:to-pink-600"
            >
              {cleaning ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Cleaning...
                </>
              ) : (
                <>
                  <Trash2 className="w-4 h-4 mr-2" />
                  Clean Old Data
                </>
              )}
            </Button>
          </div>

          <div className="flex items-center justify-between p-4 bg-white/5 rounded-lg border border-white/10">
            <div>
              <h4 className="text-white font-medium">Refresh Stats</h4>
              <p className="text-gray-400 text-sm">
                Update the current database statistics
              </p>
            </div>
            <Button
              onClick={fetchStats}
              disabled={loading}
              className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Loading...
                </>
              ) : (
                <>
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Refresh
                </>
              )}
            </Button>
          </div>

          <div className="flex items-center justify-between p-4 bg-white/5 rounded-lg border border-white/10">
            <div>
              <h4 className="text-white font-medium">Cleanup Connections</h4>
              <p className="text-gray-400 text-sm">
                Force cleanup of all WebSocket connections
              </p>
            </div>
            <Button
              onClick={cleanupConnections}
              className="bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600"
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Cleanup Connections
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
} 