import axios from 'axios';

export default async function handler(req, res) {
  const { symbol = 'BTCUSDT', interval = '1m', limit = 100 } = req.query;
  try {
    const backendUrl = process.env.BACKEND_URL || 'http://localhost:5000';
    const response = await axios.get(`${backendUrl}/api/wallets/ohlc`, {
      params: { symbol, interval, limit },
    });
    res.status(200).json(response.data);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch OHLC data' });
  }
} 