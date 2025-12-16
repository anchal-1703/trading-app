'use client';

import { Star, X } from 'lucide-react';
import { useTradingStore } from '@/store/tradingStore';
import { getAllStocks, type Stock } from '@/lib/marketDataService';
import { formatCurrency, formatPercent } from '@/lib/marketDataService';
import { Card, CardContent, CardHeader, CardTitle } from '@/Components/ui/card';
import { Button } from '@/Components/ui/Button';
import { cn } from '@/lib/utils';

interface WatchListProps {
  onSelectStock: (symbol: string) => void;
}

export const WatchList = ({ onSelectStock }: WatchListProps) => {
  const { watchlist, removeFromWatchlist } = useTradingStore();
  const stocks = getAllStocks();
  const watchedStocks = stocks.filter(s => watchlist.includes(s.symbol));

  if (watchedStocks.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Watchlist</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-gray-500 dark:text-gray-400 text-center py-4">
            No stocks in watchlist
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg flex items-center gap-2">
          <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
          Watchlist
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        {watchedStocks.map((stock) => {
          const isPositive = stock.change >= 0;
          return (
            <div
              key={stock.symbol}
              onClick={() => onSelectStock(stock.symbol)}
              className="flex items-center justify-between p-3 rounded-lg bg-gray-50 dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer transition-colors group"
            >
              <div className="flex-1 min-w-0">
                <div className="font-semibold text-sm">{stock.symbol}</div>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-xs font-mono">{formatCurrency(stock.price)}</span>
                  <span className={cn(
                    "text-xs",
                    isPositive ? "text-green-600 dark:text-green-400" : "text-red-600 dark:text-red-400"
                  )}>
                    {formatPercent(stock.changePercent)}
                  </span>
                </div>
              </div>
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={(e) => {
                  e.stopPropagation();
                  removeFromWatchlist(stock.symbol);
                }}
                className="opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
};
