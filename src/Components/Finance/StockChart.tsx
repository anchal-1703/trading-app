'use client';

import { useState, useMemo } from 'react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { type Stock, generateChartData, formatCurrency, formatPercent } from '@/lib/marketDataService';
import { Button } from '@/Components/ui/Button';
import { cn } from '@/lib/utils';
import { Card, CardContent } from '@/Components/ui/card';

interface StockChartProps {
  stock: Stock;
}

const timeframes = ['1D', '1W', '1M', '1Y', 'ALL'] as const;

export const StockChart = ({ stock }: StockChartProps) => {
  const [activeTimeframe, setActiveTimeframe] = useState<'1D' | '1W' | '1M' | '1Y' | 'ALL'>('1M');
  const [showVolume, setShowVolume] = useState(false);

  const chartData = useMemo(() => generateChartData(stock.symbol, activeTimeframe), [stock.symbol, activeTimeframe]);
  
  const isPositive = stock.change >= 0;
  const startPrice = chartData[0]?.price || stock.price;
  const endPrice = chartData[chartData.length - 1]?.price || stock.price;
  const periodChange = ((endPrice - startPrice) / startPrice) * 100;
  const isPeriodPositive = periodChange >= 0;

  const minPrice = Math.min(...chartData.map(d => d.price)) * 0.995;
  const maxPrice = Math.max(...chartData.map(d => d.price)) * 1.005;

  return (
    <Card className="p-6">
      <CardContent className="p-0">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <div className="flex items-center gap-3">
              <h2 className="text-3xl font-bold font-mono">{formatCurrency(stock.price)}</h2>
              <span className={cn(
                "text-sm font-semibold px-2 py-1 rounded-md",
                isPositive ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400" : "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
              )}>
                {isPositive ? '+' : ''}{stock.change.toFixed(2)} ({formatPercent(stock.changePercent)})
              </span>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
              Period: <span className={isPeriodPositive ? "text-green-600 dark:text-green-400" : "text-red-600 dark:text-red-400"}>
                {isPeriodPositive ? '+' : ''}{periodChange.toFixed(2)}%
              </span>
            </p>
          </div>

          <div className="flex items-center gap-2">
            {timeframes.map((tf) => (
              <Button
                key={tf}
                variant={activeTimeframe === tf ? "default" : "ghost"}
                size="sm"
                onClick={() => setActiveTimeframe(tf)}
                className="min-w-[48px]"
              >
                {tf}
              </Button>
            ))}
          </div>
        </div>

        <div className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="gainGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#10b981" stopOpacity={0.4} />
                  <stop offset="100%" stopColor="#10b981" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="lossGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#ef4444" stopOpacity={0.4} />
                  <stop offset="100%" stopColor="#ef4444" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis
                dataKey="time"
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#6b7280', fontSize: 11 }}
                interval="preserveStartEnd"
              />
              <YAxis
                domain={[minPrice, maxPrice]}
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#6b7280', fontSize: 11 }}
                tickFormatter={(value) => `$${value.toFixed(0)}`}
                width={60}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#1f2937',
                  border: '1px solid #374151',
                  borderRadius: '8px',
                  boxShadow: '0 4px 24px rgba(0, 0, 0, 0.4)',
                }}
                labelStyle={{ color: '#9ca3af' }}
                formatter={(value: number) => [formatCurrency(value), 'Price']}
              />
              <Area
                type="monotone"
                dataKey="price"
                stroke={isPeriodPositive ? '#10b981' : '#ef4444'}
                strokeWidth={2}
                fill={isPeriodPositive ? 'url(#gainGradient)' : 'url(#lossGradient)'}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {showVolume && (
          <div className="h-[100px] w-full mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 0, right: 10, left: 0, bottom: 0 }}>
                <XAxis dataKey="time" hide />
                <YAxis hide />
                <Bar
                  dataKey="volume"
                  fill="#6b7280"
                  radius={[2, 2, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        <div className="flex justify-center mt-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowVolume(!showVolume)}
          >
            {showVolume ? 'Hide Volume' : 'Show Volume'}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};
