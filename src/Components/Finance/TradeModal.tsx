'use client';

import { useState } from 'react';
import { TrendingUp, TrendingDown, AlertCircle } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/Components/ui/dialog';
import { Button } from '@/Components/ui/Button';
import { Input } from '@/Components/ui/Input';
import { Label } from '@/Components/ui/Label';
import { type Stock, formatCurrency } from '@/lib/marketDataService';
import { useTradingStore } from '@/store/tradingStore';
import { cn } from '@/lib/utils';

interface TradeModalProps {
  stock: Stock;
  isOpen: boolean;
  onClose: () => void;
}

type TradeType = 'buy' | 'sell';
type OrderType = 'market' | 'limit';

export const TradeModal = ({ stock, isOpen, onClose }: TradeModalProps) => {
  const [tradeType, setTradeType] = useState<TradeType>('buy');
  const [orderType, setOrderType] = useState<OrderType>('market');
  const [shares, setShares] = useState('');
  const [limitPrice, setLimitPrice] = useState(stock.price.toString());
  
  const { balance, portfolio, buyStock, sellStock } = useTradingStore();

  const position = portfolio.find(p => p.symbol === stock.symbol);
  const price = orderType === 'market' ? stock.price : parseFloat(limitPrice) || 0;
  const sharesNum = parseInt(shares) || 0;
  const total = sharesNum * price;

  const maxBuyShares = Math.floor(balance / price);
  const maxSellShares = position?.shares || 0;

  const canTrade = tradeType === 'buy' 
    ? sharesNum > 0 && total <= balance
    : sharesNum > 0 && sharesNum <= maxSellShares;

  const handleTrade = () => {
    if (!canTrade) return;

    let success = false;
    if (tradeType === 'buy') {
      success = buyStock(stock.symbol, sharesNum, price);
    } else {
      success = sellStock(stock.symbol, sharesNum, price);
    }

    if (success) {
      setShares('');
      onClose();
    }
  };

  const handleSharesChange = (value: string) => {
    const num = parseInt(value) || 0;
    if (num >= 0) {
      setShares(value);
    }
  };

  const setMaxShares = () => {
    if (tradeType === 'buy') {
      setShares(maxBuyShares.toString());
    } else {
      setShares(maxSellShares.toString());
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {tradeType === 'buy' ? (
              <TrendingUp className="w-5 h-5 text-green-600" />
            ) : (
              <TrendingDown className="w-5 h-5 text-red-600" />
            )}
            {tradeType === 'buy' ? 'Buy' : 'Sell'} {stock.symbol}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Trade Type Toggle */}
          <div className="flex gap-2">
            <Button
              variant={tradeType === 'buy' ? 'default' : 'outline'}
              className="flex-1"
              onClick={() => {
                setTradeType('buy');
                setShares('');
              }}
            >
              Buy
            </Button>
            <Button
              variant={tradeType === 'sell' ? 'default' : 'outline'}
              className="flex-1"
              onClick={() => {
                setTradeType('sell');
                setShares('');
              }}
              disabled={!position}
            >
              Sell {position ? `(${position.shares} shares)` : ''}
            </Button>
          </div>

          {/* Order Type */}
          <div className="flex gap-2">
            <Button
              variant={orderType === 'market' ? 'default' : 'outline'}
              size="sm"
              className="flex-1"
              onClick={() => setOrderType('market')}
            >
              Market
            </Button>
            <Button
              variant={orderType === 'limit' ? 'default' : 'outline'}
              size="sm"
              className="flex-1"
              onClick={() => setOrderType('limit')}
            >
              Limit
            </Button>
          </div>

          {/* Stock Info */}
          <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-3">
            <div className="flex justify-between text-sm">
              <span className="text-gray-600 dark:text-gray-400">Current Price</span>
              <span className="font-semibold">{formatCurrency(stock.price)}</span>
            </div>
            {orderType === 'limit' && (
              <div className="mt-2">
                <Label htmlFor="limitPrice">Limit Price</Label>
                <Input
                  id="limitPrice"
                  type="number"
                  value={limitPrice}
                  onChange={(e) => setLimitPrice(e.target.value)}
                  className="mt-1"
                />
              </div>
            )}
          </div>

          {/* Shares Input */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="shares">Shares</Label>
              <Button
                variant="ghost"
                size="sm"
                onClick={setMaxShares}
                className="text-xs"
              >
                Max: {tradeType === 'buy' ? maxBuyShares : maxSellShares}
              </Button>
            </div>
            <Input
              id="shares"
              type="number"
              value={shares}
              onChange={(e) => handleSharesChange(e.target.value)}
              placeholder="0"
              min="0"
            />
          </div>

          {/* Total */}
          {sharesNum > 0 && (
            <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-3">
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">Total</span>
                <span className="text-lg font-bold">{formatCurrency(total)}</span>
              </div>
            </div>
          )}

          {/* Balance Info */}
          <div className="text-xs text-gray-500 dark:text-gray-400 space-y-1">
            <div className="flex justify-between">
              <span>Available Balance</span>
              <span>{formatCurrency(balance)}</span>
            </div>
            {tradeType === 'buy' && total > balance && (
              <div className="flex items-center gap-1 text-red-600 dark:text-red-400 mt-2">
                <AlertCircle className="w-3 h-3" />
                <span>Insufficient balance</span>
              </div>
            )}
            {tradeType === 'sell' && sharesNum > maxSellShares && (
              <div className="flex items-center gap-1 text-red-600 dark:text-red-400 mt-2">
                <AlertCircle className="w-3 h-3" />
                <span>Insufficient shares</span>
              </div>
            )}
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button
            onClick={handleTrade}
            disabled={!canTrade}
            className={cn(
              tradeType === 'buy' 
                ? 'bg-green-600 hover:bg-green-700' 
                : 'bg-red-600 hover:bg-red-700'
            )}
          >
            {tradeType === 'buy' ? 'Buy' : 'Sell'} {sharesNum > 0 ? `${sharesNum} share${sharesNum !== 1 ? 's' : ''}` : ''}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
