'use client';

import { useState } from 'react';
import { Wallet as WalletIcon, Plus, RotateCcw } from 'lucide-react';
import CreatorLayout from '@/Components/Creater/CreatorLayout';
import { Button } from '@/Components/ui/Button';
import { Input } from '@/Components/ui/Input';
import { Label } from '@/Components/ui/Label';
import { useTradingStore } from '@/store/tradingStore';
import { formatCurrency } from '@/lib/marketDataService';
import { Card, CardContent } from '@/Components/ui/card';

export default function WalletPage() {
  const [depositAmount, setDepositAmount] = useState('');
  const { balance, deposit, resetBalance } = useTradingStore();

  const presetAmounts = [1000, 5000, 10000, 25000, 50000];

  const handleDeposit = () => {
    const amount = parseFloat(depositAmount);
    if (amount > 0) {
      deposit(amount);
      setDepositAmount('');
    }
  };

  const handleReset = () => {
    if (confirm('Are you sure you want to reset your account? This will reset your balance and clear all positions and transaction history.')) {
      resetBalance();
    }
  };

  return (
    <CreatorLayout>
      <div className="max-w-2xl mx-auto space-y-6 p-6">
        {/* Header */}
        <div className="text-center">
          <h1 className="text-3xl font-bold flex items-center justify-center gap-3">
            <WalletIcon className="w-8 h-8 text-blue-600" />
            Virtual Wallet
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">Manage your demo trading balance</p>
        </div>

        {/* Current Balance */}
        <Card className="p-8 text-center bg-gradient-to-br from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20">
          <CardContent className="p-0">
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Available Balance</p>
            <p className="text-5xl font-mono font-bold text-blue-600 dark:text-blue-400">{formatCurrency(balance)}</p>
          </CardContent>
        </Card>

        {/* Deposit Section */}
        <Card>
          <CardContent className="p-6 space-y-6">
            <h2 className="text-xl font-semibold">Add Funds</h2>

            {/* Quick Amounts */}
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
              {presetAmounts.map((amount) => (
                <Button
                  key={amount}
                  variant="secondary"
                  onClick={() => setDepositAmount(amount.toString())}
                  className="font-mono"
                >
                  ${amount.toLocaleString()}
                </Button>
              ))}
            </div>

            {/* Custom Amount */}
            <div className="space-y-2">
              <Label htmlFor="amount">Custom Amount</Label>
              <div className="flex gap-3">
                <div className="relative flex-1">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">$</span>
                  <Input
                    id="amount"
                    type="number"
                    value={depositAmount}
                    onChange={(e) => setDepositAmount(e.target.value)}
                    placeholder="0.00"
                    className="pl-8 font-mono text-lg"
                  />
                </div>
                <Button
                  onClick={handleDeposit}
                  disabled={!depositAmount || parseFloat(depositAmount) <= 0}
                  className="gap-2"
                >
                  <Plus className="w-4 h-4" />
                  Deposit
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Reset Section */}
        <Card>
          <CardContent className="p-6">
            <h2 className="text-xl font-semibold mb-4">Reset Account</h2>
            <p className="text-gray-600 dark:text-gray-400 text-sm mb-4">
              Start fresh with $10,000. This will reset your balance and clear all positions and transaction history.
            </p>
            <Button variant="destructive" onClick={handleReset} className="gap-2">
              <RotateCcw className="w-4 h-4" />
              Reset to $10,000
            </Button>
          </CardContent>
        </Card>

        {/* Info */}
        <Card className="bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800">
          <CardContent className="p-6">
            <p className="text-sm text-gray-700 dark:text-gray-300 text-center">
              💡 This is a paper trading simulator. No real money is involved. Practice trading strategies risk-free!
            </p>
          </CardContent>
        </Card>
      </div>
    </CreatorLayout>
  );
}
