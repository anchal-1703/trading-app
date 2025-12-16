'use client';

import { TrendingUp, TrendingDown, Wallet, DollarSign } from 'lucide-react';
import { useTradingStore } from '@/store/tradingStore';
import { formatCurrency, formatPercent } from '@/lib/marketDataService';
import { Card, CardContent } from '@/Components/ui/card';
import { cn } from '@/lib/utils';

export const PortfolioSummary = () => {
  const { balance, getPortfolioValue, getTotalReturn, getTotalReturnPercent } = useTradingStore();
  const portfolioValue = getPortfolioValue();
  const totalReturn = getTotalReturn();
  const totalReturnPercent = getTotalReturnPercent();
  const totalValue = balance + portfolioValue;

  const isPositive = totalReturn >= 0;

  const cards = [
    {
      title: 'Total Value',
      value: totalValue,
      icon: DollarSign,
      color: 'text-blue-600 dark:text-blue-400',
    },
    {
      title: 'Available Balance',
      value: balance,
      icon: Wallet,
      color: 'text-gray-600 dark:text-gray-400',
    },
    {
      title: 'Portfolio Value',
      value: portfolioValue,
      icon: TrendingUp,
      color: 'text-purple-600 dark:text-purple-400',
    },
    {
      title: 'Total Return',
      value: totalReturn,
      percent: totalReturnPercent,
      icon: isPositive ? TrendingUp : TrendingDown,
      color: isPositive ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400',
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card) => (
        <Card key={card.title} className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-medium text-gray-600 dark:text-gray-400">{card.title}</h3>
              <card.icon className={cn('w-5 h-5', card.color)} />
            </div>
            <div className="space-y-1">
              <p className="text-2xl font-bold font-mono">{formatCurrency(card.value)}</p>
              {card.percent !== undefined && (
                <p className={cn('text-sm font-medium', card.color)}>
                  {formatPercent(card.percent)}
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};
