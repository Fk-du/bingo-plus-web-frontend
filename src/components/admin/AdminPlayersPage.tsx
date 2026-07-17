import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  X,
  Ban,
  CheckCircle,
  DollarSign,
  ArrowDownLeft,
  ArrowUpRight,
  Eye,
  ChevronDown,
} from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { formatCurrency, timeAgo } from '@/lib/utils';
import { MOCK_USERS } from '@/lib/mockData';
import { StatusBadge } from '@/components/shared/StatusBadge';
import type { User } from '@/types';

const players = MOCK_USERS.filter((u) => u.role === 'PLAYER');
const agents = MOCK_USERS.filter((u) => u.role === 'AGENT');

export default function AdminPlayersPage() {
  const [search, setSearch] = useState('');
  const [agentFilter, setAgentFilter] = useState<string>('all');
  const [selectedPlayer, setSelectedPlayer] = useState<User | null>(null);
  const [playerStatuses, setPlayerStatuses] = useState<Record<string, string>>({});
  const [showBalanceModal, setShowBalanceModal] = useState(false);
  const [balanceAdjust, setBalanceAdjust] = useState('');
  const [adjustType, setAdjustType] = useState<'add' | 'subtract'>('add');

  const filtered = useMemo(() => {
    let list = [...players];
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(
        (p) =>
          p.firstName.toLowerCase().includes(q) ||
          p.lastName.toLowerCase().includes(q) ||
          p.email.toLowerCase().includes(q) ||
          p.username.toLowerCase().includes(q)
      );
    }
    if (agentFilter !== 'all') {
      list = list.filter((p) => p.agentId === agentFilter);
    }
    return list;
  }, [search, agentFilter]);

  const getAgentName = (agentId?: string) => {
    if (!agentId) return 'Unassigned';
    const agent = agents.find((a) => a.id === agentId);
    return agent ? `${agent.firstName} ${agent.lastName}` : 'Unknown';
  };

  const toggleStatus = (playerId: string) => {
    setPlayerStatuses((prev) => {
      const current = prev[playerId] || 'ACTIVE';
      const next = current === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE';
      toast.success(`Player ${next === 'ACTIVE' ? 'activated' : 'suspended'}`);
      return { ...prev, [playerId]: next };
    });
  };

  const handleBalanceAdjust = () => {
    if (!selectedPlayer || !balanceAdjust) return;
    const amount = parseFloat(balanceAdjust);
    if (isNaN(amount)) return;
    toast.success(`Balance ${adjustType === 'add' ? 'added' : 'subtracted'}: ${formatCurrency(amount)}`);
    setBalanceAdjust('');
    setShowBalanceModal(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 pb-24">
      <div className="px-4 pt-6 max-w-7xl mx-auto">
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
          <h1 className="text-2xl font-bold text-white">Manage Players</h1>
          <p className="text-sm text-slate-400 mt-1">{players.length} players total</p>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="flex flex-col sm:flex-row gap-3 mb-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search players..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-900/80 border border-slate-800 text-white text-sm placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500/50"
            />
          </div>
          <div className="relative">
            <select
              value={agentFilter}
              onChange={(e) => setAgentFilter(e.target.value)}
              className="appearance-none pl-4 pr-10 py-2.5 rounded-xl bg-slate-900/80 border border-slate-800 text-white text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/50 cursor-pointer"
            >
              <option value="all">All Agents</option>
              {agents.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.firstName} {a.lastName}
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500 pointer-events-none" />
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="rounded-2xl bg-slate-900/80 border border-slate-800 overflow-hidden">
          <div className="overflow-x-auto">
            <div className="min-w-[640px]">
              <div className="grid grid-cols-[1fr_120px_100px_100px_100px] gap-2 px-5 py-3 border-b border-slate-800 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                <span>Player Name</span>
                <span className="text-center">Agent</span>
                <span className="text-right">Balance</span>
                <span className="text-center">Games</span>
                <span className="text-center">Status</span>
              </div>

              {filtered.map((player, i) => (
                <motion.div
                  key={player.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.2 + i * 0.02 }}
                  onClick={() => setSelectedPlayer(player)}
                  className="grid grid-cols-[1fr_120px_100px_100px_100px] gap-2 px-5 py-3.5 border-b border-slate-800/50 hover:bg-slate-800/30 cursor-pointer transition-colors items-center"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-cyan-500 to-violet-500 flex items-center justify-center text-white text-xs font-bold shrink-0">
                      {player.firstName[0]}{player.lastName[0]}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-white truncate">{player.firstName} {player.lastName}</p>
                      <p className="text-xs text-slate-500 truncate">@{player.username}</p>
                    </div>
                  </div>
                  <div className="text-center">
                    <span className="text-xs text-slate-300 truncate block">{getAgentName(player.agentId)}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-sm text-emerald-400 font-medium">{formatCurrency(player.balance)}</span>
                  </div>
                  <div className="text-center">
                    <span className="text-sm text-white">{Math.floor(Math.random() * 30) + 5}</span>
                  </div>
                  <div className="flex justify-center">
                    <StatusBadge status={playerStatuses[player.id] || (player.isVerified ? 'ACTIVE' : 'PENDING')} />
                  </div>
                </motion.div>
              ))}

              {filtered.length === 0 && (
                <div className="px-5 py-12 text-center text-slate-500 text-sm">No players found</div>
              )}
            </div>
          </div>
        </motion.div>

        <AnimatePresence>
          {selectedPlayer && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 z-50 flex items-end sm:items-center justify-center"
              onClick={() => setSelectedPlayer(null)}
            >
              <motion.div
                initial={{ y: '100%' }}
                animate={{ y: 0 }}
                exit={{ y: '100%' }}
                transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-lg max-h-[85vh] overflow-y-auto rounded-t-2xl sm:rounded-2xl bg-slate-900 border border-slate-800"
              >
                <div className="sticky top-0 bg-slate-900/95 backdrop-blur-sm border-b border-slate-800 px-5 py-4 flex items-center justify-between">
                  <h3 className="text-lg font-bold text-white">Player Details</h3>
                  <button onClick={() => setSelectedPlayer(null)} className="p-1 rounded-lg hover:bg-slate-800 transition-colors">
                    <X className="h-5 w-5 text-slate-400" />
                  </button>
                </div>

                <div className="p-5 space-y-5">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-full bg-gradient-to-br from-cyan-500 to-violet-500 flex items-center justify-center text-white text-xl font-bold">
                      {selectedPlayer.firstName[0]}{selectedPlayer.lastName[0]}
                    </div>
                    <div>
                      <p className="text-lg font-bold text-white">{selectedPlayer.firstName} {selectedPlayer.lastName}</p>
                      <p className="text-sm text-slate-400">{selectedPlayer.email}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <StatusBadge status={playerStatuses[selectedPlayer.id] || (selectedPlayer.isVerified ? 'ACTIVE' : 'PENDING')} />
                        <span className="text-xs text-slate-500">@{selectedPlayer.username}</span>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    <div className="rounded-xl bg-slate-800/50 p-3 text-center">
                      <DollarSign className="h-4 w-4 text-emerald-400 mx-auto mb-1" />
                      <p className="text-lg font-bold text-white">{formatCurrency(selectedPlayer.balance)}</p>
                      <p className="text-[11px] text-slate-400">Balance</p>
                    </div>
                    <div className="rounded-xl bg-slate-800/50 p-3 text-center">
                      <p className="text-lg font-bold text-white">{getAgentName(selectedPlayer.agentId)}</p>
                      <p className="text-[11px] text-slate-400">Agent</p>
                    </div>
                    <div className="rounded-xl bg-slate-800/50 p-3 text-center">
                      <p className="text-sm font-bold text-white">{timeAgo(selectedPlayer.updatedAt)}</p>
                      <p className="text-[11px] text-slate-400">Last Active</p>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <button
                      onClick={() => toast.success('Viewing transaction history')}
                      className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-slate-800 text-white text-sm font-medium border border-slate-700 hover:bg-slate-700 transition-colors"
                    >
                      <Eye className="h-4 w-4" /> View Transactions
                    </button>
                    <button
                      onClick={() => toggleStatus(selectedPlayer.id)}
                      className={cn(
                        'flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-medium transition-colors',
                        (playerStatuses[selectedPlayer.id] || 'ACTIVE') === 'ACTIVE'
                          ? 'bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20'
                          : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 hover:bg-emerald-500/20'
                      )}
                    >
                      {(playerStatuses[selectedPlayer.id] || 'ACTIVE') === 'ACTIVE' ? (
                        <><Ban className="h-4 w-4" /> Suspend</>
                      ) : (
                        <><CheckCircle className="h-4 w-4" /> Activate</>
                      )}
                    </button>
                  </div>

                  <button
                    onClick={() => setShowBalanceModal(true)}
                    className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-violet-500/10 text-violet-400 text-sm font-medium border border-violet-500/20 hover:bg-violet-500/20 transition-colors"
                  >
                    <DollarSign className="h-4 w-4" /> Adjust Balance
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {showBalanceModal && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 z-[60] flex items-end sm:items-center justify-center"
              onClick={() => setShowBalanceModal(false)}
            >
              <motion.div
                initial={{ y: '100%' }}
                animate={{ y: 0 }}
                exit={{ y: '100%' }}
                transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-md rounded-t-2xl sm:rounded-2xl bg-slate-900 border border-slate-800 p-6"
              >
                <div className="flex items-center justify-between mb-5">
                  <h3 className="text-lg font-bold text-white">Adjust Balance</h3>
                  <button onClick={() => setShowBalanceModal(false)} className="p-1 rounded-lg hover:bg-slate-800 transition-colors">
                    <X className="h-5 w-5 text-slate-400" />
                  </button>
                </div>
                <div className="space-y-4">
                  <div className="flex gap-2">
                    <button
                      onClick={() => setAdjustType('add')}
                      className={cn(
                        'flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-medium transition-colors',
                        adjustType === 'add'
                          ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                          : 'bg-slate-800 text-slate-400 border border-slate-700'
                      )}
                    >
                      <ArrowDownLeft className="h-4 w-4" /> Add
                    </button>
                    <button
                      onClick={() => setAdjustType('subtract')}
                      className={cn(
                        'flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-medium transition-colors',
                        adjustType === 'subtract'
                          ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                          : 'bg-slate-800 text-slate-400 border border-slate-700'
                      )}
                    >
                      <ArrowUpRight className="h-4 w-4" /> Subtract
                    </button>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-1.5">Amount</label>
                    <input
                      type="number"
                      value={balanceAdjust}
                      onChange={(e) => setBalanceAdjust(e.target.value)}
                      placeholder="0.00"
                      min="0"
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500/50"
                    />
                  </div>
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleBalanceAdjust}
                    className="w-full py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-violet-700 text-white text-sm font-medium"
                  >
                    Confirm Adjustment
                  </motion.button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
