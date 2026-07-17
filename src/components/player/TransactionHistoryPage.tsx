import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowDownLeft,
  ArrowUpRight,
  CreditCard,
  Trophy,
  Users,
  Gift,
  RotateCcw,
  Settings,
  Percent,
  Download,
  Inbox,
  ChevronDown,
} from 'lucide-react';
import { toast } from 'sonner';
import { useWalletStore } from '@/stores/walletStore';
import { formatCurrency, timeAgo, downloadCsv, cn } from '@/lib/utils';
import { TRANSACTION_TYPES_CONFIG } from '@/lib/constants';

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

const DATE_RANGES = [
  { key: 'TODAY', label: 'Today' },
  { key: 'WEEK', label: 'This Week' },
  { key: 'MONTH', label: 'This Month' },
  { key: 'ALL', label: 'All Time' },
] as const;

const TYPE_OPTIONS: { value: string; label: string }[] = [
  { value: 'ALL', label: 'All Types' },
  ...Object.entries(TRANSACTION_TYPES_CONFIG).map(([key, cfg]) => ({
    value: key,
    label: cfg.label,
  })),
];

const STATUS_CLASSES: Record<string, string> = {
  PENDING: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
  COMPLETED: 'bg-green-500/10 text-green-400 border-green-500/20',
  REJECTED: 'bg-red-500/10 text-red-400 border-red-500/20',
  CANCELLED: 'bg-slate-500/10 text-slate-400 border-slate-500/20',
};

function getDateRangeStart(key: string): Date {
  const now = new Date();
  switch (key) {
    case 'TODAY':
      return new Date(now.getFullYear(), now.getMonth(), now.getDate());
    case 'WEEK': {
      const day = now.getDay();
      return new Date(now.getFullYear(), now.getMonth(), now.getDate() - day);
    }
    case 'MONTH':
      return new Date(now.getFullYear(), now.getMonth(), 1);
    default:
      return new Date(0);
  }
}

export default function TransactionHistoryPage() {
  const [dateRange, setDateRange] = useState<string>('ALL');
  const [typeFilter, setTypeFilter] = useState('ALL');
  const { transactions } = useWalletStore();

  const filtered = useMemo(() => {
    const rangeStart = getDateRangeStart(dateRange);

    return transactions.filter((txn) => {
      if (new Date(txn.createdAt) < rangeStart) return false;
      if (typeFilter !== 'ALL' && txn.type !== typeFilter) return false;
      return true;
    });
  }, [transactions, dateRange, typeFilter]);

  const handleExport = () => {
    if (filtered.length === 0) {
      toast.error('No transactions to export');
      return;
    }
    const data = filtered.map((txn) => ({
      Date: txn.createdAt,
      Type: TRANSACTION_TYPES_CONFIG[txn.type]?.label ?? txn.type,
      Description: txn.description,
      Amount: txn.amount,
      Status: txn.status,
    }));
    downloadCsv(data, 'transaction-history');
    toast.success('CSV downloaded');
  };

  return (
    <div className="min-h-screen bg-slate-950 pb-24">
      <div className="px-4 pt-6">
        <motion.h1
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-xl font-bold text-white mb-5"
        >
          Transaction History
        </motion.h1>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="flex gap-2 overflow-x-auto pb-2 mb-4 scrollbar-hide"
        >
          {DATE_RANGES.map((dr) => (
            <button
              key={dr.key}
              onClick={() => setDateRange(dr.key)}
              className={cn(
                'px-4 py-2 rounded-full text-xs font-medium whitespace-nowrap transition-colors',
                dateRange === dr.key
                  ? 'bg-purple-600 text-white'
                  : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
              )}
            >
              {dr.label}
            </button>
          ))}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="relative mb-4"
        >
          <div className="relative">
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="w-full appearance-none pl-4 pr-10 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-white text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/50 transition-colors"
            >
              {TYPE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500 pointer-events-none" />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="flex items-center justify-between mb-3"
        >
          <span className="text-sm text-slate-400">
            {filtered.length} transaction{filtered.length !== 1 ? 's' : ''}
          </span>
          <button
            onClick={handleExport}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium rounded-lg transition-colors"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </button>
        </motion.div>

        <AnimatePresence mode="wait">
          {filtered.length === 0 ? (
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
              {filtered.map((txn, i) => {
                const config = TRANSACTION_TYPES_CONFIG[txn.type];
                const IconComponent = config ? ICON_MAP[config.icon] : null;
                const isCredit = ['DEPOSIT', 'PRIZE', 'REFERRAL_BONUS', 'PROMOTION_BONUS', 'REFUND', 'COMMISSION'].includes(txn.type);

                return (
                  <motion.div
                    key={txn.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: Math.min(i * 0.02, 0.2) }}
                    className="bg-slate-900 border border-slate-800 rounded-xl p-4"
                  >
                    <div className="flex items-start gap-3">
                      <div className={cn('p-2 rounded-lg bg-slate-800 shrink-0', config?.color)}>
                        {IconComponent && <IconComponent className="h-4 w-4" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-white font-medium">{txn.description}</p>
                        <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                          <span className={cn('text-[10px] px-2 py-0.5 rounded-full border font-medium', STATUS_CLASSES[txn.status])}>
                            {txn.status}
                          </span>
                          <span className="text-[10px] text-slate-600">
                            {new Date(txn.createdAt).toLocaleDateString('en-US', {
                              month: 'short',
                              day: 'numeric',
                              year: 'numeric',
                            })}
                          </span>
                          <span className="text-[10px] text-slate-600">{timeAgo(txn.createdAt)}</span>
                        </div>
                      </div>
                      <span className={cn('text-sm font-bold shrink-0', isCredit ? 'text-green-400' : 'text-red-400')}>
                        {isCredit ? '+' : '-'}{formatCurrency(txn.amount)}
                      </span>
                    </div>
                  </motion.div>
                );
              })}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
