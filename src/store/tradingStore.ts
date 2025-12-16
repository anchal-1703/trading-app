// Trading Store - Zustand state management for finance module
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { getAllStocks, type Stock } from '@/lib/marketDataService';

export interface PortfolioItem {
  symbol: string;
  name: string;
  shares: number;
  avgPrice: number;
  currentPrice: number;
}

export interface Transaction {
  id: string;
  symbol: string;
  name: string;
  type: 'buy' | 'sell';
  shares: number;
  price: number;
  total: number;
  date: Date;
}

interface TradingState {
  balance: number;
  portfolio: PortfolioItem[];
  transactions: Transaction[];
  watchlist: string[];
  
  // Actions
  deposit: (amount: number) => void;
  withdraw: (amount: number) => void;
  resetBalance: () => void;
  buyStock: (symbol: string, shares: number, price: number) => boolean;
  sellStock: (symbol: string, shares: number, price: number) => boolean;
  addToWatchlist: (symbol: string) => void;
  removeFromWatchlist: (symbol: string) => void;
  updatePrices: () => void;
  getPortfolioValue: () => number;
  getTotalReturn: () => number;
  getTotalReturnPercent: () => number;
}

const INITIAL_BALANCE = 10000; // $10,000 default

export const useTradingStore = create<TradingState>()(
  persist(
    (set, get) => ({
      balance: INITIAL_BALANCE,
      portfolio: [],
      transactions: [],
      watchlist: ['AAPL', 'GOOGL', 'MSFT', 'NVDA'],

      deposit: (amount: number) => {
        if (amount > 0) {
          set((state) => ({ balance: state.balance + amount }));
        }
      },

      withdraw: (amount: number) => {
        const { balance } = get();
        if (amount > 0 && amount <= balance) {
          set((state) => ({ balance: state.balance - amount }));
        }
      },

      resetBalance: () => {
        set({ 
          balance: INITIAL_BALANCE, 
          portfolio: [], 
          transactions: [] 
        });
      },

      buyStock: (symbol: string, shares: number, price: number) => {
        const { balance, portfolio } = get();
        const total = shares * price;
        
        if (total > balance || shares <= 0) return false;

        const stocks = getAllStocks();
        const stock = stocks.find(s => s.symbol === symbol);
        if (!stock) return false;

        const existingPosition = portfolio.find(p => p.symbol === symbol);
        
        const newTransaction: Transaction = {
          id: crypto.randomUUID(),
          symbol,
          name: stock.name,
          type: 'buy',
          shares,
          price,
          total,
          date: new Date(),
        };

        if (existingPosition) {
          const totalShares = existingPosition.shares + shares;
          const totalCost = existingPosition.avgPrice * existingPosition.shares + total;
          const newAvgPrice = totalCost / totalShares;

          set((state) => ({
            balance: state.balance - total,
            portfolio: state.portfolio.map(p =>
              p.symbol === symbol
                ? { ...p, shares: totalShares, avgPrice: newAvgPrice, currentPrice: price }
                : p
            ),
            transactions: [newTransaction, ...state.transactions],
          }));
        } else {
          set((state) => ({
            balance: state.balance - total,
            portfolio: [
              ...state.portfolio,
              { 
                symbol, 
                name: stock.name, 
                shares, 
                avgPrice: price, 
                currentPrice: price 
              },
            ],
            transactions: [newTransaction, ...state.transactions],
          }));
        }

        return true;
      },

      sellStock: (symbol: string, shares: number, price: number) => {
        const { portfolio } = get();
        const position = portfolio.find(p => p.symbol === symbol);
        
        if (!position || position.shares < shares || shares <= 0) return false;

        const stocks = getAllStocks();
        const stock = stocks.find(s => s.symbol === symbol);
        if (!stock) return false;

        const total = shares * price;
        const newTransaction: Transaction = {
          id: crypto.randomUUID(),
          symbol,
          name: stock.name,
          type: 'sell',
          shares,
          price,
          total,
          date: new Date(),
        };

        const remainingShares = position.shares - shares;

        if (remainingShares === 0) {
          set((state) => ({
            balance: state.balance + total,
            portfolio: state.portfolio.filter(p => p.symbol !== symbol),
            transactions: [newTransaction, ...state.transactions],
          }));
        } else {
          set((state) => ({
            balance: state.balance + total,
            portfolio: state.portfolio.map(p =>
              p.symbol === symbol 
                ? { ...p, shares: remainingShares, currentPrice: price } 
                : p
            ),
            transactions: [newTransaction, ...state.transactions],
          }));
        }

        return true;
      },

      addToWatchlist: (symbol: string) => {
        set((state) => ({
          watchlist: state.watchlist.includes(symbol)
            ? state.watchlist
            : [...state.watchlist, symbol],
        }));
      },

      removeFromWatchlist: (symbol: string) => {
        set((state) => ({
          watchlist: state.watchlist.filter(s => s !== symbol),
        }));
      },

      updatePrices: () => {
        const stocks = getAllStocks();
        set((state) => ({
          portfolio: state.portfolio.map(p => {
            const stock = stocks.find(s => s.symbol === p.symbol);
            return stock ? { ...p, currentPrice: stock.price } : p;
          }),
        }));
      },

      getPortfolioValue: () => {
        const { portfolio } = get();
        return portfolio.reduce((total, item) => {
          return total + (item.shares * item.currentPrice);
        }, 0);
      },

      getTotalReturn: () => {
        const { portfolio } = get();
        return portfolio.reduce((total, item) => {
          const currentValue = item.shares * item.currentPrice;
          const costBasis = item.shares * item.avgPrice;
          return total + (currentValue - costBasis);
        }, 0);
      },

      getTotalReturnPercent: () => {
        const { portfolio } = get();
        const totalCost = portfolio.reduce((total, item) => {
          return total + (item.shares * item.avgPrice);
        }, 0);
        
        if (totalCost === 0) return 0;
        
        const totalReturn = get().getTotalReturn();
        return (totalReturn / totalCost) * 100;
      },
    }),
    {
      name: 'bloocube-trading-store',
      // Custom serialization for Date objects
      partialize: (state) => ({
        balance: state.balance,
        portfolio: state.portfolio,
        transactions: state.transactions.map(t => ({
          ...t,
          date: t.date.toISOString(),
        })),
        watchlist: state.watchlist,
      }),
      // Custom deserialization for Date objects
      onRehydrateStorage: () => (state) => {
        if (state) {
          state.transactions = state.transactions.map(t => ({
            ...t,
            date: new Date(t.date),
          }));
        }
      },
    }
  )
);
