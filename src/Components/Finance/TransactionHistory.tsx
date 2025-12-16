'use client';

import { useTradingStore, type Transaction } from '@/store/tradingStore';
import { formatCurrency } from '@/lib/marketDataService';
import { Card, CardContent, CardHeader, CardTitle } from '@/Components/ui/card';
import { format } from 'date-fns';
import { TrendingUp, TrendingDown } from 'lucide-react';
import { cn } from '@/lib/utils';

export const TransactionHistory = () => {
  const { transactions } = useTradingStore();

  if (transactions.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Transaction History</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-center text-gray-500 dark:text-gray-400 py-8">
            No transactions yet. Start trading to see your history!
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Transaction History</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {transactions.map((transaction) => {
            const isBuy = transaction.type === 'buy';
            return (
              <div
                key={transaction.id}
                className={cn(
                  "flex items-center justify-between p-4 rounded-lg border",
                  isBuy 
                    ? "bg-green-50 dark:bg-green-900/10 border-green-200 dark:border-green-800" 
                    : "bg-red-50 dark:bg-red-900/10 border-red-200 dark:border-red-800"
                )}
              >
                <div className="flex items-center gap-3">
                  <div className={cn(
                    "p-2 rounded-full",
                    isBuy ? "bg-green-100 dark:bg-green-900/30" : "bg-red-100 dark:bg-red-900/30"
                  )}>
                    {isBuy ? (
                      <TrendingUp className="w-4 h-4 text-green-600 dark:text-green-400" />
                    ) : (
                      <TrendingDown className="w-4 h-4 text-red-600 dark:text-red-400" />
                    )}
                  </div>
                  <div>
                    <div className="font-semibold">
                      {isBuy ? 'Bought' : 'Sold'} {transaction.shares} {transaction.shares === 1 ? 'share' : 'shares'} of {transaction.symbol}
                    </div>
                    <div className="text-sm text-gray-500 dark:text-gray-400">
                      {format(new Date(transaction.date), 'MMM dd, yyyy HH:mm')}
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className={cn(
                    "font-semibold font-mono",
                    isBuy ? "text-green-600 dark:text-green-400" : "text-red-600 dark:text-red-400"
                  )}>
                    {isBuy ? '-' : '+'}{formatCurrency(transaction.total)}
                  </div>
                  <div className="text-sm text-gray-500 dark:text-gray-400">
                    @ {formatCurrency(transaction.price)}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
};
