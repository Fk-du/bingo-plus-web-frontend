import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Coins,
  Search,
  ArrowDownLeft,
  ArrowUpRight,
  CreditCard,
  Trophy,
  Users,
  Gift,
  RotateCcw,
  Settings,
  Percent,
  RefreshCw,
  Plus,
  Inbox,
} from 'lucide-react';
import { toast } from 'sonner';
import { useWalletStore } from '@/stores/walletStore';
import { formatCurrency, timeAgo, cn } from '@/lib/utils';
import { TRANSACTION_TYPES_CONFIG } from '@/lib/constants';
import type { TransactionType } from '@/types';

const ICON_MAP: Record<string, typeof ArrowDownLeft> = {
  ArrowDownLeft,
  ArrowUpRight,
  CreditCard,
  Trophy,
  Users,
  Gift,
  RotateCcw,
  Settings,
  Percent,
};

const TABS: { key: string; label: string; type?: TransactionType }[] = [
  { key: 'ALL', label: 'All' },
  { key: 'DEPOSIT', label: 'Deposits', type: 'DEPOSIT' },
  { key: 'WITHDRAWAL', label: 'Withdrawals', type: 'WITHDRAWAL' },
  { key: 'PRIZE', label: 'Wins', type: 'PRIZE' },
  { key: 'CARD_PURCHASE', label: 'Cards', type: 'CARD_PURCHASE' },
];

const STATUS_CLASSES: Record<string, string> = {
  PENDING: 'bg-amber-500/10 text-amber-400',
  COMPLETED: 'bg-green-500/10 text-green-400',
  REJECTED: 'bg-red-500/10 text-red-400',
  CANCELLED: 'bg-slate-500/10 text-slate-400',
};

export default function WalletPage() {
  const [activeTab, setActiveTab] = useState('ALL');
  const [search, setSearch] = useState('');
  const { balance, transactions, getTransactions } = useWalletStore();

  const filteredTransactions = useMemo(() => {
    const tabConfig = TABS.find((t) => t.key === activeTab);
    let txns = getTransactions(tabConfig?.type ? { type: tabConfig.type } : undefined);

    if (search.trim()) {
      const q = search.toLowerCase();
      txns = txns.filter(
        (t) =>
          t.description.toLowerCase().includes(q) ||
          TRANSACTION_TYPES_CONFIG[t.type]?.label.toLowerCase().includes(q)
      );
    }

    return txns;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab, search, transactions]);

  const handleRefresh = () => {
    setActiveTab('ALL');
    setSearch('');
    toast.success('Filters reset');
  };

  return (
    <div className="min-h-screen bg-slate-950 pb-24">
      <div className="px-4 pt-6">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-6"
        >
          <div className="inline-flex items-center justify-center p-4 rounded-2xl bg-gradient-to-br from-purple-600 to-indigo-700 mb-4">
            <Coins className="h-8 w-8 text-white" />
          </div>
          <p className="text-sm text-slate-400 mb-1">Total Balance</p>
          <p className="text-4xl font-bold text-white">{formatCurrency(balance)}</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="flex gap-2 overflow-x-auto pb-2 mb-4 scrollbar-hide"
        >
          {TABS.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={cn(
                'px-4 py-2 rounded-full text-xs font-medium whitespace-nowrap transition-colors',
                activeTab === tab.key
                  ? 'bg-purple-600 text-white'
                  : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
              )}
            >
              {tab.label}
            </button>
          ))}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="relative mb-4"
        >
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search transactions..."
            className="w-full pl-10 pr-4 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-white placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/50 transition-colors"
          />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="flex items-center justify-between mb-3"
        >
          <h2 className="text-sm font-semibold text-slate-400">
            {filteredTransactions.length} transaction{filteredTransactions.length !== 1 ? 's' : ''}
          </h2>
          <button
            onClick={handleRefresh}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 transition-colors"
          >
            <RefreshCw className="h-3.5 w-3.5" />
          </button>
        </motion.div>

        <AnimatePresence mode="wait">
          {filteredTransactions.length === 0 ? (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center py-16"
            >
              <Inbox className="h-12 w-12 text-slate-700 mb-3" />
              <p className="text-slate-500 text-sm">No transactions found</p>
            </motion.div>
          ) : (
            <motion.div key="list" className="space-y-2">
              {filteredTransactions.map((txn, i) => {
                const config = TRANSACTION_TYPES_CONFIG[txn.type];
                const IconComponent = config ? ICON_MAP[config.icon] : null;
                const isCredit = ['DEPOSIT', 'PRIZE', 'REFERRAL_BONUS', 'PROMOTION_BONUS', 'REFUND', 'COMMISSION'].includes(txn.type);

                return (
                  <motion.div
                    key={txn.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: Math.min(i * 0.03, 0.3) }}
                    className="flex items-center gap-3 bg-slate-900 border border-slate-800 rounded-xl p-3.5"
                  >
                    <div className={cn('p-2 rounded-lg bg-slate-800 shrink-0', config?.color)}>
                      {IconComponent && <IconComponent className="h-4 w-4" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-white font-medium truncate">{txn.description}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className={cn('text-[10px] px-1.5 py-0.5 rounded-full font-medium', STATUS_CLASSES[txn.status])}>
                          {txn.status}
                        </span>
                        <span className="text-[10px] text-slate-600">{timeAgo(txn.createdAt)}</span>
                      </div>
                    </div>
                    <span className={cn('text-sm font-bold shrink-0', isCredit ? 'text-green-400' : 'text-red-400')}>
                      {isCredit ? '+' : '-'}{formatCurrency(txn.amount)}
                    </span>
                  </motion.div>
                );
              })}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <motion.button
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ delay: 0.3, type: 'spring', stiffness: 200 }}
        onClick={() => toast.info('Buy Coins coming soon')}
        className="fixed bottom-28 right-5 p-4 bg-gradient-to-br from-yellow-500 to-orange-500 text-black rounded-full shadow-lg shadow-orange-500/30 hover:from-yellow-400 hover:to-orange-400 transition-all z-40"
      >
        <Plus className="h-6 w-6" />
      </motion.button>
    </div>
  );
}
