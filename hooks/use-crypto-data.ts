"use client"

import { useState, useEffect } from "react"
import { fetchCryptoPrices, type CryptoPrice } from "@/lib/crypto-api"

export function useCryptoData() {
  const [cryptoData, setCryptoData] = useState<CryptoPrice[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null)

  const loadData = async () => {
    try {
      setError(null)
      const data = await fetchCryptoPrices(["bitcoin", "ethereum", "tether"])
      setCryptoData(data)
      setLastUpdated(new Date())
    } catch (err) {
      setError("Failed to fetch cryptocurrency data")
      console.error("Crypto data error:", err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()

    // Refresh data every 30 seconds
    const interval = setInterval(loadData, 30 * 1000)
    return () => clearInterval(interval)
  }, [])

  const refreshData = () => {
    setLoading(true)
    loadData()
  }

  return {
    cryptoData,
    loading,
    error,
    lastUpdated,
    refreshData,
  }
}
