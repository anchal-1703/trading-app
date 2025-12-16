'use client';

import React from 'react';
import { useTradingStore, type PortfolioItem } from '@/store/tradingStore';
import { getAllStocks } from '@/lib/marketDataService';
import { formatCurrency, formatPercent } from '@/lib/marketDataService';
import { Card, CardContent, CardHeader, CardTitle } from '@/Components/ui/card';
import { cn } from '@/lib/utils';

interface PortfolioTableProps {
  onSelectStock: (symbol: string) => void;
}

export const PortfolioTable = ({ onSelectStock }: PortfolioTableProps) => {
  const { portfolio, updatePrices } = useTradingStore();
  const stocks = getAllStocks();

  // Update prices when component mounts
  React.useEffect(() => {
    updatePrices();
  }, [updatePrices]);

  if (portfolio.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Your Portfolio</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-center text-gray-500 dark:text-gray-400 py-8">
            No positions yet. Start trading to build your portfolio!
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Your Portfolio</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600 dark:text-gray-400">Symbol</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600 dark:text-gray-400">Shares</th>
                <th className="text-right py-3 px-4 text-sm font-semibold text-gray-600 dark:text-gray-400">Avg Price</th>
                <th className="text-right py-3 px-4 text-sm font-semibold text-gray-600 dark:text-gray-400">Current</th>
                <th className="text-right py-3 px-4 text-sm font-semibold text-gray-600 dark:text-gray-400">Value</th>
                <th className="text-right py-3 px-4 text-sm font-semibold text-gray-600 dark:text-gray-400">P/L</th>
              </tr>
            </thead>
            <tbody>
              {portfolio.map((item) => {
                const stock = stocks.find(s => s.symbol === item.symbol);
                const currentPrice = stock?.price || item.currentPrice;
                const value = item.shares * currentPrice;
                const costBasis = item.shares * item.avgPrice;
                const pl = value - costBasis;
                const plPercent = ((currentPrice - item.avgPrice) / item.avgPrice) * 100;
                const isPositive = pl >= 0;

                return (
                  <tr
                    key={item.symbol}
                    onClick={() => onSelectStock(item.symbol)}
                    className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50 cursor-pointer transition-colors"
                  >
                    <td className="py-3 px-4">
                      <div>
                        <div className="font-semibold">{item.symbol}</div>
                        <div className="text-xs text-gray-500 dark:text-gray-400">{item.name}</div>
                      </div>
                    </td>
                    <td className="py-3 px-4 font-mono">{item.shares}</td>
                    <td className="py-3 px-4 text-right font-mono">{formatCurrency(item.avgPrice)}</td>
                    <td className="py-3 px-4 text-right font-mono">{formatCurrency(currentPrice)}</td>
                    <td className="py-3 px-4 text-right font-mono font-semibold">{formatCurrency(value)}</td>
                    <td className={cn(
                      "py-3 px-4 text-right font-mono font-semibold",
                      isPositive ? "text-green-600 dark:text-green-400" : "text-red-600 dark:text-red-400"
                    )}>
                      <div>{formatCurrency(pl)}</div>
                      <div className="text-xs">{formatPercent(plPercent)}</div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
};
