'use client';

import { TrendingUp, TrendingDown, Star } from 'lucide-react';
import { type Stock, formatCurrency, formatPercent, formatLargeNumber } from '@/lib/marketDataService';
import { useTradingStore } from '@/store/tradingStore';
import { Button } from '@/Components/ui/Button';
import { cn } from '@/lib/utils';

interface StockCardProps {
  stock: Stock;
  onClick?: () => void;
}

export const StockCard = ({ stock, onClick }: StockCardProps) => {
  const { watchlist, addToWatchlist, removeFromWatchlist } = useTradingStore();
  const isPositive = stock.change >= 0;
  const isWatched = watchlist.includes(stock.symbol);

  const toggleWatchlist = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isWatched) {
      removeFromWatchlist(stock.symbol);
    } else {
      addToWatchlist(stock.symbol);
    }
  };

  return (
    <div
      onClick={onClick}
      className={cn(
        "bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border border-gray-200 dark:border-gray-700 rounded-lg p-4 cursor-pointer transition-all duration-300 hover:scale-[1.02] hover:shadow-lg hover:border-blue-500/50 group"
      )}
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <span className="font-bold text-lg">{stock.symbol}</span>
            <span className={cn(
              "text-xs px-2 py-0.5 rounded-full font-medium flex items-center gap-1",
              isPositive ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400" : "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
            )}>
              {isPositive ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
              {formatPercent(stock.changePercent)}
            </span>
          </div>
          <p className="text-sm text-gray-600 dark:text-gray-400 truncate mt-0.5">{stock.name}</p>
        </div>
        
        <Button
          variant="ghost"
          size="icon-sm"
          className="opacity-0 group-hover:opacity-100 transition-opacity"
          onClick={toggleWatchlist}
        >
          <Star className={cn(
            "w-4 h-4",
            isWatched ? "text-yellow-500 fill-yellow-500" : "text-gray-400"
          )} />
        </Button>
      </div>

      <div className="flex items-end justify-between">
        <div>
          <p className="font-mono text-2xl font-bold">{formatCurrency(stock.price)}</p>
          <p className={cn(
            "text-sm font-medium mt-1",
            isPositive ? "text-green-600 dark:text-green-400" : "text-red-600 dark:text-red-400"
          )}>
            {isPositive ? '+' : ''}{formatCurrency(stock.change)}
          </p>
        </div>
        
        <div className="text-right text-xs text-gray-500 dark:text-gray-400 space-y-1">
          <p>Vol: {formatLargeNumber(stock.volume)}</p>
          <p>Cap: {formatLargeNumber(stock.marketCap)}</p>
        </div>
      </div>
    </div>
  );
};
