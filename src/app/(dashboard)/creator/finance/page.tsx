'use client';

import { useState, useMemo } from 'react';
import { Search, TrendingUp, Filter } from 'lucide-react';
import CreatorLayout from '@/Components/Creater/CreatorLayout';
import { StockCard } from '@/Components/Finance/StockCard';
import { StockChart } from '@/Components/Finance/StockChart';
import { WatchList } from '@/Components/Finance/WatchList';
import { TradeModal } from '@/Components/Finance/TradeModal';
import { Input } from '@/Components/ui/Input';
import { Button } from '@/Components/ui/Button';
import { getAllStocks, type Stock } from '@/lib/marketDataService';

export default function FinancePage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStock, setSelectedStock] = useState<Stock>(getAllStocks()[0]);
  const [isTradeModalOpen, setIsTradeModalOpen] = useState(false);
  const [sortBy, setSortBy] = useState<'name' | 'price' | 'change'>('name');

  const filteredStocks = useMemo(() => {
    let stocks = getAllStocks().filter(
      (stock) =>
        stock.symbol.toLowerCase().includes(searchQuery.toLowerCase()) ||
        stock.name.toLowerCase().includes(searchQuery.toLowerCase())
    );

    switch (sortBy) {
      case 'price':
        stocks = [...stocks].sort((a, b) => b.price - a.price);
        break;
      case 'change':
        stocks = [...stocks].sort((a, b) => b.changePercent - a.changePercent);
        break;
      default:
        stocks = [...stocks].sort((a, b) => a.symbol.localeCompare(b.symbol));
    }

    return stocks;
  }, [searchQuery, sortBy]);

  const handleSelectStock = (symbol: string) => {
    const stock = getAllStocks().find(s => s.symbol === symbol);
    if (stock) setSelectedStock(stock);
  };

  return (
    <CreatorLayout>
      <div className="space-y-6 p-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-3">
              <TrendingUp className="w-8 h-8 text-blue-600" />
              Financial Intelligence
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-1">Real-time market data and trading</p>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative flex-1 md:w-[300px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                placeholder="Search stocks..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex items-center gap-1 bg-gray-100 dark:bg-gray-800 rounded-lg p-1">
              {(['name', 'price', 'change'] as const).map((sort) => (
                <Button
                  key={sort}
                  variant={sortBy === sort ? 'default' : 'ghost'}
                  size="sm"
                  onClick={() => setSortBy(sort)}
                  className="capitalize"
                >
                  {sort}
                </Button>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-3 space-y-6">
            {/* Selected Stock Chart */}
            <StockChart stock={selectedStock} />

            {/* Trade Actions */}
            <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-4 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold">{selectedStock.symbol}</h2>
                <p className="text-sm text-gray-600 dark:text-gray-400">{selectedStock.name}</p>
              </div>
              <div className="flex gap-3">
                <Button 
                  onClick={() => setIsTradeModalOpen(true)}
                  className="bg-green-600 hover:bg-green-700"
                >
                  Buy
                </Button>
                <Button 
                  onClick={() => setIsTradeModalOpen(true)}
                  variant="outline"
                  className="border-red-300 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20"
                >
                  Sell
                </Button>
              </div>
            </div>

            {/* Stock Grid */}
            <div>
              <h3 className="text-lg font-semibold mb-4">All Stocks</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                {filteredStocks.map((stock) => (
                  <StockCard
                    key={stock.symbol}
                    stock={stock}
                    onClick={() => setSelectedStock(stock)}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <WatchList onSelectStock={handleSelectStock} />
          </div>
        </div>

        {/* Trade Modal */}
        <TradeModal
          stock={selectedStock}
          isOpen={isTradeModalOpen}
          onClose={() => setIsTradeModalOpen(false)}
        />
      </div>
    </CreatorLayout>
  );
}
