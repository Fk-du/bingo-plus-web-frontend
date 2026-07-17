import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  ChevronDown,
  ChevronUp,
  X,
  Mail,
  UserPlus,
  Ban,
  CheckCircle,
  Eye,
  ArrowUpDown,
  Users,
  DollarSign,
  Clock,
} from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { formatCurrency, formatDate, timeAgo } from '@/lib/utils';
import { MOCK_USERS } from '@/lib/mockData';
import { StatusBadge } from '@/components/shared/StatusBadge';
import type { User } from '@/types';

const agents = MOCK_USERS.filter((u) => u.role === 'AGENT');
const players = MOCK_USERS.filter((u) => u.role === 'PLAYER');

type SortKey = 'firstName' | 'balance' | 'createdAt' | 'updatedAt';
type SortDir = 'asc' | 'desc';

export default function AdminAgentsPage() {
  const [search, setSearch] = useState('');
  const [sortKey, setSortKey] = useState<SortKey>('firstName');
  const [sortDir, setSortDir] = useState<SortDir>('asc');
  const [selectedAgent, setSelectedAgent] = useState<User | null>(null);
  const [agentStatuses, setAgentStatuses] = useState<Record<string, string>>({});
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');

  const filtered = useMemo(() => {
    let list = [...agents];
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(
        (a) =>
          a.firstName.toLowerCase().includes(q) ||
          a.lastName.toLowerCase().includes(q) ||
          a.email.toLowerCase().includes(q) ||
          a.username.toLowerCase().includes(q)
      );
    }
    list.sort((a, b) => {
      let cmp = 0;
      if (sortKey === 'firstName') cmp = a.firstName.localeCompare(b.firstName);
      else if (sortKey === 'balance') cmp = a.balance - b.balance;
      else if (sortKey === 'createdAt') cmp = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      else if (sortKey === 'updatedAt') cmp = new Date(a.updatedAt).getTime() - new Date(b.updatedAt).getTime();
      return sortDir === 'asc' ? cmp : -cmp;
    });
    return list;
  }, [search, sortKey, sortDir]);

  const getAgentPlayers = (agentId: string) => players.filter((p) => p.agentId === agentId);

  const getAgentRevenue = (agentId: string) => {
    const ap = getAgentPlayers(agentId);
    return ap.reduce((sum, p) => sum + p.balance, 0);
  };

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    else {
      setSortKey(key);
      setSortDir('asc');
    }
  };

  const SortIcon = ({ col }: { col: SortKey }) => (
    <span className="ml-1 inline-flex">
      {sortKey === col ? (
        sortDir === 'asc' ? (
          <ChevronUp className="h-3 w-3" />
        ) : (
          <ChevronDown className="h-3 w-3" />
        )
      ) : (
        <ArrowUpDown className="h-3 w-3 opacity-40" />
      )}
    </span>
  );

  const handleInvite = () => {
    if (!inviteEmail) return;
    toast.success(`Invitation sent to ${inviteEmail}`);
    setInviteEmail('');
    setShowInviteModal(false);
  };

  const toggleAgentStatus = (agentId: string) => {
    setAgentStatuses((prev) => {
      const current = prev[agentId] || 'ACTIVE';
      const next = current === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE';
      toast.success(`Agent ${next === 'ACTIVE' ? 'activated' : 'suspended'}`);
      return { ...prev, [agentId]: next };
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 pb-24">
      <div className="px-4 pt-6 max-w-7xl mx-auto">
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-white">Manage Agents</h1>
            <p className="text-sm text-slate-400 mt-1">{agents.length} agents total</p>
          </div>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setShowInviteModal(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-violet-700 text-white text-sm font-medium"
          >
            <UserPlus className="h-4 w-4" />
            Invite New Agent
          </motion.button>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="mb-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search agents..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-900/80 border border-slate-800 text-white text-sm placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500/50"
            />
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="rounded-2xl bg-slate-900/80 border border-slate-800 overflow-hidden">
          <div className="overflow-x-auto">
            <div className="min-w-[640px]">
              <div className="grid grid-cols-[1fr_100px_120px_100px_120px] gap-2 px-5 py-3 border-b border-slate-800 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                <button onClick={() => toggleSort('firstName')} className="flex items-center text-left hover:text-white transition-colors">
                  Agent Name <SortIcon col="firstName" />
                </button>
                <span className="text-center">Players</span>
                <button onClick={() => toggleSort('balance')} className="flex items-center text-left hover:text-white transition-colors">
                  Revenue <SortIcon col="balance" />
                </button>
                <span className="text-center">Status</span>
                <button onClick={() => toggleSort('updatedAt')} className="flex items-center text-left hover:text-white transition-colors">
                  Last Active <SortIcon col="updatedAt" />
                </button>
              </div>

              {filtered.map((agent, i) => {
                const agentPlayers = getAgentPlayers(agent.id);
                const status = agentStatuses[agent.id] || 'ACTIVE';
                return (
                  <motion.div
                    key={agent.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.2 + i * 0.03 }}
                    onClick={() => setSelectedAgent(agent)}
                    className="grid grid-cols-[1fr_100px_120px_100px_120px] gap-2 px-5 py-3.5 border-b border-slate-800/50 hover:bg-slate-800/30 cursor-pointer transition-colors items-center"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-500 to-cyan-500 flex items-center justify-center text-white text-xs font-bold shrink-0">
                        {agent.firstName[0]}{agent.lastName[0]}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-white truncate">{agent.firstName} {agent.lastName}</p>
                        <p className="text-xs text-slate-500 truncate">{agent.email}</p>
                      </div>
                    </div>
                    <div className="text-center">
                      <span className="text-sm text-white">{agentPlayers.length}</span>
                    </div>
                    <div className="text-center">
                      <span className="text-sm text-emerald-400 font-medium">{formatCurrency(getAgentRevenue(agent.id))}</span>
                    </div>
                    <div className="flex justify-center">
                      <StatusBadge status={status} />
                    </div>
                    <div className="flex items-center gap-1 text-xs text-slate-500">
                      <Clock className="h-3 w-3" />
                      {timeAgo(agent.updatedAt)}
                    </div>
                  </motion.div>
                );
              })}

              {filtered.length === 0 && (
                <div className="px-5 py-12 text-center text-slate-500 text-sm">No agents found</div>
              )}
            </div>
          </div>
        </motion.div>

        <AnimatePresence>
          {selectedAgent && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 z-50 flex items-end sm:items-center justify-center"
              onClick={() => setSelectedAgent(null)}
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
                  <h3 className="text-lg font-bold text-white">Agent Details</h3>
                  <button onClick={() => setSelectedAgent(null)} className="p-1 rounded-lg hover:bg-slate-800 transition-colors">
                    <X className="h-5 w-5 text-slate-400" />
                  </button>
                </div>

                <div className="p-5 space-y-5">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-full bg-gradient-to-br from-violet-500 to-cyan-500 flex items-center justify-center text-white text-xl font-bold">
                      {selectedAgent.firstName[0]}{selectedAgent.lastName[0]}
                    </div>
                    <div>
                      <p className="text-lg font-bold text-white">{selectedAgent.firstName} {selectedAgent.lastName}</p>
                      <p className="text-sm text-slate-400">{selectedAgent.email}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <StatusBadge status={agentStatuses[selectedAgent.id] || 'ACTIVE'} />
                        <span className="text-xs text-slate-500">@{selectedAgent.username}</span>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    <div className="rounded-xl bg-slate-800/50 p-3 text-center">
                      <Users className="h-4 w-4 text-violet-400 mx-auto mb-1" />
                      <p className="text-lg font-bold text-white">{getAgentPlayers(selectedAgent.id).length}</p>
                      <p className="text-[11px] text-slate-400">Players</p>
                    </div>
                    <div className="rounded-xl bg-slate-800/50 p-3 text-center">
                      <DollarSign className="h-4 w-4 text-emerald-400 mx-auto mb-1" />
                      <p className="text-lg font-bold text-white">{formatCurrency(selectedAgent.balance)}</p>
                      <p className="text-[11px] text-slate-400">Balance</p>
                    </div>
                    <div className="rounded-xl bg-slate-800/50 p-3 text-center">
                      <Clock className="h-4 w-4 text-cyan-400 mx-auto mb-1" />
                      <p className="text-sm font-bold text-white">{formatDate(selectedAgent.createdAt)}</p>
                      <p className="text-[11px] text-slate-400">Joined</p>
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="text-sm font-semibold text-white">Their Players</h4>
                    </div>
                    <div className="space-y-2 max-h-48 overflow-y-auto">
                      {getAgentPlayers(selectedAgent.id).map((p) => (
                        <div key={p.id} className="flex items-center gap-3 p-2.5 rounded-lg bg-slate-800/30">
                          <div className="w-7 h-7 rounded-full bg-slate-700 flex items-center justify-center text-white text-[10px] font-bold shrink-0">
                            {p.firstName[0]}{p.lastName[0]}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-medium text-white truncate">{p.firstName} {p.lastName}</p>
                            <p className="text-[11px] text-slate-500">{formatCurrency(p.balance)}</p>
                          </div>
                          <StatusBadge status={p.isVerified ? 'ACTIVE' : 'PENDING'} />
                        </div>
                      ))}
                      {getAgentPlayers(selectedAgent.id).length === 0 && (
                        <p className="text-xs text-slate-500 text-center py-4">No players yet</p>
                      )}
                    </div>
                  </div>

                  <div className="flex gap-3 pt-2">
                    <button
                      onClick={() => toggleAgentStatus(selectedAgent.id)}
                      className={cn(
                        'flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-medium transition-colors',
                        (agentStatuses[selectedAgent.id] || 'ACTIVE') === 'ACTIVE'
                          ? 'bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20'
                          : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 hover:bg-emerald-500/20'
                      )}
                    >
                      {(agentStatuses[selectedAgent.id] || 'ACTIVE') === 'ACTIVE' ? (
                        <><Ban className="h-4 w-4" /> Suspend</>
                      ) : (
                        <><CheckCircle className="h-4 w-4" /> Activate</>
                      )}
                    </button>
                    <button
                      onClick={() => toast.success('Viewing detailed agent report')}
                      className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-slate-800 text-white text-sm font-medium border border-slate-700 hover:bg-slate-700 transition-colors"
                    >
                      <Eye className="h-4 w-4" /> View Details
                    </button>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {showInviteModal && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 z-50 flex items-end sm:items-center justify-center"
              onClick={() => setShowInviteModal(false)}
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
                  <h3 className="text-lg font-bold text-white">Invite New Agent</h3>
                  <button onClick={() => setShowInviteModal(false)} className="p-1 rounded-lg hover:bg-slate-800 transition-colors">
                    <X className="h-5 w-5 text-slate-400" />
                  </button>
                </div>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-1.5">Email Address</label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                      <input
                        type="email"
                        value={inviteEmail}
                        onChange={(e) => setInviteEmail(e.target.value)}
                        placeholder="agent@example.com"
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500/50"
                      />
                    </div>
                  </div>
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleInvite}
                    className="w-full py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-violet-700 text-white text-sm font-medium"
                  >
                    Send Invitation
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
