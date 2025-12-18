// Simple in-memory cache
const cache = new Map();

export default async function handler(req, res) {
  const { coinId, endpoint, ...query } = req.query;
  let coingeckoUrl = "";

  if (endpoint === "ohlc" || endpoint === "market_chart") {
    if (!coinId) {
      return res.status(400).json({ error: "coinId is required for this endpoint" });
    }
    coingeckoUrl = `https://api.coingecko.com/api/v3/coins/${coinId}/${endpoint}?${new URLSearchParams(query)}`;
  } else if (endpoint === "markets" || !endpoint) {
    coingeckoUrl = `https://api.coingecko.com/api/v3/coins/markets?${new URLSearchParams(query)}`;
  } else {
    coingeckoUrl = `https://api.coingecko.com/api/v3/coins/${endpoint}?${new URLSearchParams(query)}`;
  }

  // Use cache key based on full URL
  const cacheKey = coingeckoUrl;
  const cacheTTL = 60 * 1000; // 60 seconds

  // Serve from cache if available and not expired
  if (cache.has(cacheKey)) {
    const { data, timestamp } = cache.get(cacheKey);
    if (Date.now() - timestamp < cacheTTL) {
      return res.status(200).json(data);
    }
  }

  try {
    const response = await fetch(coingeckoUrl, {
      headers: { Accept: "application/json" },
    });
    if (!response.ok) {
      return res.status(response.status).json({ error: "CoinGecko error", status: response.status });
    }
    const data = await response.json();
    // Store in cache
    cache.set(cacheKey, { data, timestamp: Date.now() });
    res.status(200).json(data);
  } catch (error) {
    res.status(500).json({ error: "Proxy error", details: error.message });
  }
} 