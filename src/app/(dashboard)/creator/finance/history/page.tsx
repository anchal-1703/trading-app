'use client';

import { Clock } from 'lucide-react';
import CreatorLayout from '@/Components/Creater/CreatorLayout';
import { TransactionHistory } from '@/Components/Finance/TransactionHistory';

export default function HistoryPage() {
  return (
    <CreatorLayout>
      <div className="space-y-6 p-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-3">
            <Clock className="w-8 h-8 text-blue-600" />
            Transaction History
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">View all your trades</p>
        </div>

        {/* Transactions */}
        <TransactionHistory />
      </div>
    </CreatorLayout>
  );
}
