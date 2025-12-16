// Market Data Service - Alpha Vantage API integration with mock fallback
const ALPHA_VANTAGE_API_KEY = process.env.NEXT_PUBLIC_ALPHA_VANTAGE_API_KEY || 'N8FUSVWRADYRES6W';
const API_BASE_URL = 'https://www.alphavantage.co/query';

export interface Stock {
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
  volume: number;
  marketCap: number;
  high52w: number;
  low52w: number;
  pe: number;
  eps: number;
  sector: string;
}

export interface ChartDataPoint {
  time: string;
  price: number;
  volume: number;
  open?: number;
  high?: number;
  low?: number;
  close?: number;
}

// Mock stocks data (fallback)
const mockStocks: Stock[] = [
  { symbol: 'AAPL', name: 'Apple Inc.', price: 178.72, change: 2.45, changePercent: 1.39, volume: 52847123, marketCap: 2820000000000, high52w: 199.62, low52w: 164.08, pe: 28.5, eps: 6.27, sector: 'Technology' },
  { symbol: 'GOOGL', name: 'Alphabet Inc.', price: 141.80, change: -1.23, changePercent: -0.86, volume: 21453678, marketCap: 1780000000000, high52w: 153.78, low52w: 115.83, pe: 24.2, eps: 5.86, sector: 'Technology' },
  { symbol: 'MSFT', name: 'Microsoft Corp.', price: 378.91, change: 4.56, changePercent: 1.22, volume: 18234567, marketCap: 2810000000000, high52w: 420.82, low52w: 309.45, pe: 35.1, eps: 10.79, sector: 'Technology' },
  { symbol: 'AMZN', name: 'Amazon.com Inc.', price: 178.25, change: 3.78, changePercent: 2.17, volume: 45678234, marketCap: 1860000000000, high52w: 189.77, low52w: 118.35, pe: 62.4, eps: 2.86, sector: 'Consumer Cyclical' },
  { symbol: 'NVDA', name: 'NVIDIA Corp.', price: 495.22, change: 12.34, changePercent: 2.56, volume: 42345678, marketCap: 1220000000000, high52w: 505.48, low52w: 138.84, pe: 65.8, eps: 7.53, sector: 'Technology' },
  { symbol: 'META', name: 'Meta Platforms', price: 505.95, change: -8.45, changePercent: -1.64, volume: 15678234, marketCap: 1290000000000, high52w: 531.49, low52w: 274.38, pe: 28.9, eps: 17.50, sector: 'Technology' },
  { symbol: 'TSLA', name: 'Tesla Inc.', price: 248.50, change: 5.67, changePercent: 2.34, volume: 98765432, marketCap: 789000000000, high52w: 299.29, low52w: 152.37, pe: 72.3, eps: 3.44, sector: 'Consumer Cyclical' },
  { symbol: 'JPM', name: 'JPMorgan Chase', price: 195.82, change: 1.23, changePercent: 0.63, volume: 8234567, marketCap: 565000000000, high52w: 200.94, low52w: 135.19, pe: 11.2, eps: 17.49, sector: 'Financial' },
  { symbol: 'V', name: 'Visa Inc.', price: 279.45, change: 2.89, changePercent: 1.04, volume: 6543210, marketCap: 573000000000, high52w: 290.96, low52w: 227.81, pe: 29.8, eps: 9.38, sector: 'Financial' },
  { symbol: 'WMT', name: 'Walmart Inc.', price: 165.23, change: 0.45, changePercent: 0.27, volume: 5678901, marketCap: 445000000000, high52w: 169.94, low52w: 147.27, pe: 27.4, eps: 6.03, sector: 'Consumer Defensive' },
];

// Cache for API responses (5 minute TTL)
const cache = new Map<string, { data: any; timestamp: number }>();
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

function getCached(key: string): any | null {
  const cached = cache.get(key);
  if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
    return cached.data;
  }
  cache.delete(key);
  return null;
}

function setCache(key: string, data: any): void {
  cache.set(key, { data, timestamp: Date.now() });
}

// Rate limiting: Alpha Vantage free tier allows 5 calls/min
let lastCallTime = 0;
const MIN_CALL_INTERVAL = 12000; // 12 seconds between calls (5 per minute)

async function rateLimitedFetch(url: string): Promise<Response> {
  const now = Date.now();
  const timeSinceLastCall = now - lastCallTime;
  
  if (timeSinceLastCall < MIN_CALL_INTERVAL) {
    const waitTime = MIN_CALL_INTERVAL - timeSinceLastCall;
    await new Promise(resolve => setTimeout(resolve, waitTime));
  }
  
  lastCallTime = Date.now();
  return fetch(url);
}

/**
 * Fetch stock quote from Alpha Vantage API
 */
export async function fetchStockQuote(symbol: string): Promise<Stock | null> {
  const cacheKey = `quote_${symbol}`;
  const cached = getCached(cacheKey);
  if (cached) return cached;

  try {
    const url = `${API_BASE_URL}?function=GLOBAL_QUOTE&symbol=${symbol}&apikey=${ALPHA_VANTAGE_API_KEY}`;
    const response = await rateLimitedFetch(url);
    const data = await response.json();

    if (data['Note'] || data['Error Message']) {
      console.warn(`API limit reached or error for ${symbol}, using mock data`);
      return getMockStock(symbol);
    }

    const quote = data['Global Quote'];
    if (!quote || !quote['05. price']) {
      return getMockStock(symbol);
    }

    const stock: Stock = {
      symbol: quote['01. symbol'],
      name: quote['01. symbol'], // Alpha Vantage doesn't provide name in quote
      price: parseFloat(quote['05. price']),
      change: parseFloat(quote['09. change']),
      changePercent: parseFloat(quote['10. change percent'].replace('%', '')),
      volume: parseInt(quote['06. volume']),
      marketCap: 0, // Not in quote endpoint
      high52w: parseFloat(quote['03. high']),
      low52w: parseFloat(quote['04. low']),
      pe: 0,
      eps: 0,
      sector: 'Unknown',
    };

    setCache(cacheKey, stock);
    return stock;
  } catch (error) {
    console.error(`Error fetching stock quote for ${symbol}:`, error);
    return getMockStock(symbol);
  }
}

/**
 * Get all available stocks (uses mock data for now)
 */
export function getAllStocks(): Stock[] {
  return mockStocks;
}

/**
 * Search stocks by symbol or name
 */
export function searchStocks(query: string): Stock[] {
  const lowerQuery = query.toLowerCase();
  return mockStocks.filter(
    stock =>
      stock.symbol.toLowerCase().includes(lowerQuery) ||
      stock.name.toLowerCase().includes(lowerQuery)
  );
}

/**
 * Get mock stock data (fallback)
 */
function getMockStock(symbol: string): Stock | null {
  return mockStocks.find(s => s.symbol === symbol) || null;
}

/**
 * Generate chart data for a stock
 */
export function generateChartData(symbol: string, timeframe: string): ChartDataPoint[] {
  const stock = mockStocks.find(s => s.symbol === symbol) || mockStocks[0];
  const basePrice = stock.price;
  
  let numPoints: number;
  let format: (i: number) => string;
  
  switch (timeframe) {
    case '1D':
      numPoints = 78; // 6.5 hours of trading, 5-min intervals
      format = (i) => {
        const hour = Math.floor(i / 12) + 9;
        const min = (i % 12) * 5;
        return `${hour}:${min.toString().padStart(2, '0')}`;
      };
      break;
    case '1W':
      numPoints = 5;
      format = (i) => ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'][i];
      break;
    case '1M':
      numPoints = 22;
      format = (i) => `Day ${i + 1}`;
      break;
    case '1Y':
      numPoints = 12;
      format = (i) => ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][i];
      break;
    case 'ALL':
      numPoints = 60;
      format = (i) => `Month ${i + 1}`;
      break;
    default:
      numPoints = 30;
      format = (i) => `Point ${i}`;
  }

  let currentPrice = basePrice * (0.85 + Math.random() * 0.1);
  const volatility = timeframe === '1D' ? 0.002 : timeframe === '1W' ? 0.01 : 0.02;
  const trend = (basePrice - currentPrice) / numPoints;

  const points: ChartDataPoint[] = [];
  for (let i = 0; i < numPoints; i++) {
    const change = (Math.random() - 0.45) * volatility * currentPrice + trend;
    currentPrice = Math.max(currentPrice + change, basePrice * 0.7);
    
    const open = currentPrice * (1 + (Math.random() - 0.5) * 0.01);
    const high = Math.max(open, currentPrice) * (1 + Math.random() * 0.01);
    const low = Math.min(open, currentPrice) * (1 - Math.random() * 0.01);
    
    points.push({
      time: format(i),
      price: Number(currentPrice.toFixed(2)),
      volume: Math.floor(Math.random() * 10000000) + 1000000,
      open: Number(open.toFixed(2)),
      high: Number(high.toFixed(2)),
      low: Number(low.toFixed(2)),
      close: Number(currentPrice.toFixed(2)),
    });
  }
  
  return points;
}

/**
 * Format currency value
 */
export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(value);
}

/**
 * Format large numbers (K, M, B, T)
 */
export function formatLargeNumber(value: number): string {
  if (value >= 1e12) return `${(value / 1e12).toFixed(2)}T`;
  if (value >= 1e9) return `${(value / 1e9).toFixed(2)}B`;
  if (value >= 1e6) return `${(value / 1e6).toFixed(2)}M`;
  if (value >= 1e3) return `${(value / 1e3).toFixed(2)}K`;
  return value.toString();
}

/**
 * Format percentage
 */
export function formatPercent(value: number): string {
  const sign = value >= 0 ? '+' : '';
  return `${sign}${value.toFixed(2)}%`;
}
