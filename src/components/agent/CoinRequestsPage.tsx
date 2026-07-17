import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Coins,
  Plus,
  X,
  FileText,
  Clock,
  CheckCircle2,
  XCircle,
  Filter,
} from 'lucide-react';
import { toast } from 'sonner';
import { useAuthStore } from '@/stores/authStore';
import { MOCK_COIN_REQUESTS } from '@/lib/mockData';
import { coinRequestSchema } from '@/lib/validators';
import { cn, formatCurrency, timeAgo, generateId } from '@/lib/utils';
import { STATUS_CONFIG } from '@/lib/constants';
import type { CoinRequest, CoinRequestStatus } from '@/types';

const filterTabs: { key: CoinRequestStatus | 'ALL'; label: string }[] = [
  { key: 'ALL', label: 'All' },
  { key: 'PENDING', label: 'Pending' },
  { key: 'APPROVED', label: 'Approved' },
  { key: 'REJECTED', label: 'Rejected' },
];

export default function CoinRequestsPage() {
  const user = useAuthStore((s) => s.user);
  const [showModal, setShowModal] = useState(false);
  const [filter, setFilter] = useState<CoinRequestStatus | 'ALL'>('ALL');
  const [localRequests, setLocalRequests] = useState<CoinRequest[]>([]);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(coinRequestSchema),
  });

  const allRequests = [
    ...MOCK_COIN_REQUESTS.filter((r) => r.agentId === user?.id),
    ...localRequests.filter((r) => r.agentId === user?.id),
  ];

  const filtered =
    filter === 'ALL'
      ? allRequests
      : allRequests.filter((r) => r.status === filter);

  const sorted = [...filtered].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  const onSubmit = (data: { amount: number; reason: string }) => {
    const newRequest: CoinRequest = {
      id: generateId(),
      agentId: user?.id ?? '',
      amount: data.amount,
      reason: data.reason,
      status: 'PENDING',
      createdAt: new Date().toISOString(),
    };
    setLocalRequests((prev) => [newRequest, ...prev]);
    toast.success(`Coin request for ${formatCurrency(data.amount)} submitted`);
    reset();
    setShowModal(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-950 via-gray-900 to-gray-950 pb-24">
      <div className="p-4 space-y-4">
        <button
          onClick={() => setShowModal(true)}
          className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white text-sm font-medium shadow-lg shadow-amber-600/20 transition-all"
        >
          <Coins className="w-4 h-4" />
          Request Coins from Owner
        </button>

        <div className="flex gap-1 bg-gray-800/50 rounded-xl p-1">
          {filterTabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setFilter(tab.key)}
              className={cn(
                'flex-1 py-2 text-xs font-medium rounded-lg transition-all',
                filter === tab.key
                  ? 'bg-violet-600 text-white shadow-lg shadow-violet-600/25'
                  : 'text-gray-400 hover:text-gray-200'
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="space-y-2">
          {sorted.map((req) => {
            const statusCfg = STATUS_CONFIG[req.status];
            return (
              <motion.div
                key={req.id}
                layout
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="p-4 rounded-xl bg-gray-800/50 border border-gray-700/50"
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-amber-500/10 flex items-center justify-center">
                      <Coins className="w-4 h-4 text-amber-400" />
                    </div>
                    <p className="text-base font-bold text-white">
                      {formatCurrency(req.amount)}
                    </p>
                  </div>
                  <span
                    className={cn(
                      'text-[10px] font-medium px-2 py-0.5 rounded-md border',
                      statusCfg?.className
                    )}
                  >
                    {statusCfg?.label ?? req.status}
                  </span>
                </div>
                <p className="text-xs text-gray-400 mb-2">{req.reason}</p>
                <div className="flex items-center gap-1.5 text-[11px] text-gray-500">
                  <Clock className="w-3 h-3" />
                  {timeAgo(req.createdAt)}
                </div>
              </motion.div>
            );
          })}

          {sorted.length === 0 && (
            <div className="text-center py-16">
              <FileText className="w-12 h-12 text-gray-600 mx-auto mb-3" />
              <p className="text-sm text-gray-400">
                {filter === 'ALL'
                  ? 'No coin requests yet'
                  : `No ${filter.toLowerCase()} requests`}
              </p>
            </div>
          )}
        </div>
      </div>

      <AnimatePresence>
        {showModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
            onClick={() => setShowModal(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="w-full max-w-sm bg-gray-900 border border-gray-700/50 rounded-2xl p-5 space-y-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-white">Request Coins</h3>
                <button
                  onClick={() => setShowModal(false)}
                  className="text-gray-400 hover:text-gray-200"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <p className="text-sm text-gray-400">
                Submit a request to the owner for additional coins.
              </p>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
                <div>
                  <label className="text-xs text-gray-400 mb-1 block">Amount</label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-gray-400">$</span>
                    <input
                      {...register('amount', { valueAsNumber: true })}
                      type="number"
                      min="1"
                      placeholder="0"
                      className="w-full pl-7 pr-3 py-2.5 rounded-xl bg-gray-800/50 border border-gray-700/50 text-white text-sm placeholder-gray-500 focus:outline-none focus:border-violet-500/50 transition-colors"
                    />
                  </div>
                  {errors.amount && (
                    <p className="text-[11px] text-red-400 mt-1">{errors.amount.message}</p>
                  )}
                </div>
                <div>
                  <label className="text-xs text-gray-400 mb-1 block">Reason</label>
                  <textarea
                    {...register('reason')}
                    rows={3}
                    placeholder="Why do you need these coins?"
                    className="w-full px-3 py-2.5 rounded-xl bg-gray-800/50 border border-gray-700/50 text-white text-sm placeholder-gray-500 focus:outline-none focus:border-violet-500/50 resize-none transition-colors"
                  />
                  {errors.reason && (
                    <p className="text-[11px] text-red-400 mt-1">{errors.reason.message}</p>
                  )}
                </div>
                <div className="flex gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setShowModal(false);
                      reset();
                    }}
                    className="flex-1 py-2.5 rounded-xl bg-gray-800 text-gray-300 text-sm font-medium hover:bg-gray-700 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-sm font-medium transition-colors"
                  >
                    Submit Request
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
