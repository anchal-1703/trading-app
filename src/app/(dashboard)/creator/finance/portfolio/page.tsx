'use client';

import { useState } from 'react';
import { Briefcase } from 'lucide-react';
import CreatorLayout from '@/Components/Creater/CreatorLayout';
import { PortfolioSummary } from '@/Components/Finance/PortfolioSummary';
import { PortfolioTable } from '@/Components/Finance/PortfolioTable';
import { StockChart } from '@/Components/Finance/StockChart';
import { TradeModal } from '@/Components/Finance/TradeModal';
import { getAllStocks, type Stock } from '@/lib/marketDataService';

export default function PortfolioPage() {
  const [selectedStock, setSelectedStock] = useState<Stock | null>(null);
  const [isTradeModalOpen, setIsTradeModalOpen] = useState(false);

  const handleSelectStock = (symbol: string) => {
    const stock = getAllStocks().find(s => s.symbol === symbol);
    if (stock) {
      setSelectedStock(stock);
      setIsTradeModalOpen(true);
    }
  };

  return (
    <CreatorLayout>
      <div className="space-y-6 p-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-3">
            <Briefcase className="w-8 h-8 text-blue-600" />
            Portfolio
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">Manage your investments</p>
        </div>

        {/* Summary Cards */}
        <PortfolioSummary />

        {/* Portfolio Table */}
        <PortfolioTable onSelectStock={handleSelectStock} />

        {/* Trade Modal */}
        {selectedStock && (
          <TradeModal
            stock={selectedStock}
            isOpen={isTradeModalOpen}
            onClose={() => {
              setIsTradeModalOpen(false);
              setSelectedStock(null);
            }}
          />
        )}
      </div>
    </CreatorLayout>
  );
}
