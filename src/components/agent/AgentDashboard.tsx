import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Wallet,
  TrendingUp,
  ArrowUpRight,
  ArrowDownLeft,
  Plus,
  Send,
  Users,
  Gamepad2,
  DollarSign,
  Search,
  Check,
  X,
  MessageSquare,
  BarChart3,
  Clock,
} from 'lucide-react';
import { toast } from 'sonner';
import { useAuthStore } from '@/stores/authStore';
import { useGameStore } from '@/stores/gameStore';
import { MOCK_USERS, MOCK_CLAIMS, MOCK_COIN_REQUESTS, MOCK_GAMES } from '@/lib/mockData';
import { cn, formatCurrency, timeAgo } from '@/lib/utils';
import { STATUS_CONFIG, WINNING_PATTERNS } from '@/lib/constants';
import type { ClaimStatus } from '@/types';

const tabs = ['Overview', 'Players', 'Requests'] as const;
type Tab = (typeof tabs)[number];

const revenueData = [65, 40, 85, 50, 95, 70, 30];

export default function AgentDashboard() {
  const user = useAuthStore((s) => s.user);
  const resolveClaim = useGameStore((s) => s.resolveClaim);
  const claims = useGameStore((s) => s.claims);
  const [activeTab, setActiveTab] = useState<Tab>('Overview');
  const [playerSearch, setPlayerSearch] = useState('');
  const [rejectModalClaimId, setRejectModalClaimId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState('');

  const myPlayers = MOCK_USERS.filter(
    (u) => u.role === 'PLAYER' && u.agentId === user?.id
  );

  const pendingClaims = [...MOCK_CLAIMS, ...claims].filter(
    (c) => c.status === 'PENDING'
  );

  const myCoinRequests = MOCK_COIN_REQUESTS.filter(
    (r) => r.agentId === user?.id
  );

  const todayGames = MOCK_GAMES.filter(
    (g) => g.agentId === user?.id
  ).length;

  const todayCommission = MOCK_COIN_REQUESTS.filter(
    (r) => r.agentId === user?.id && r.status === 'APPROVED'
  ).reduce((sum, r) => sum + r.amount * 0.1, 0);

  const filteredPlayers = myPlayers.filter((p) =>
    `${p.firstName} ${p.lastName} ${p.username}`
      .toLowerCase()
      .includes(playerSearch.toLowerCase())
  );

  const handleApprove = (claimId: string) => {
    resolveClaim(claimId, 'APPROVED');
    toast.success('Claim approved successfully');
  };

  const handleReject = () => {
    if (!rejectModalClaimId || !rejectReason.trim()) return;
    resolveClaim(rejectModalClaimId, 'REJECTED', rejectReason.trim());
    toast.success('Claim rejected');
    setRejectModalClaimId(null);
    setRejectReason('');
  };

  const handleOpenReject = (claimId: string) => {
    setRejectModalClaimId(claimId);
    setRejectReason('');
  };

  const maxRevenue = Math.max(...revenueData);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-950 via-gray-900 to-gray-950 pb-24">
      <div className="p-4 space-y-4">
        <div className="rounded-2xl bg-gradient-to-r from-violet-600/20 via-purple-600/20 to-fuchsia-600/20 border border-violet-500/20 p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-sm text-gray-400">Agent Wallet</p>
              <p className="text-3xl font-bold text-white mt-1">
                {formatCurrency(user?.balance ?? 0)}
              </p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-violet-500/20 flex items-center justify-center">
              <Wallet className="w-6 h-6 text-violet-400" />
            </div>
          </div>
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="w-4 h-4 text-green-400" />
            <span className="text-sm text-green-400">
              +{formatCurrency(todayCommission)} today
            </span>
          </div>
          <div className="flex gap-2">
            <button className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-sm font-medium transition-colors">
              <ArrowDownLeft className="w-4 h-4" />
              Top Up
            </button>
            <button className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white text-sm font-medium transition-colors">
              <ArrowUpRight className="w-4 h-4" />
              Transfer
            </button>
          </div>
        </div>

        <div className="flex gap-1 bg-gray-800/50 rounded-xl p-1">
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={cn(
                'flex-1 py-2.5 text-sm font-medium rounded-lg transition-all duration-200',
                activeTab === tab
                  ? 'bg-violet-600 text-white shadow-lg shadow-violet-600/25'
                  : 'text-gray-400 hover:text-gray-200'
              )}
            >
              {tab}
              {tab === 'Requests' && pendingClaims.length > 0 && (
                <span className="ml-1.5 inline-flex items-center justify-center w-5 h-5 text-[10px] font-bold bg-red-500 text-white rounded-full">
                  {pendingClaims.length}
                </span>
              )}
            </button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            {activeTab === 'Overview' && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <button className="flex items-center gap-3 p-4 rounded-xl bg-gray-800/50 border border-gray-700/50 hover:border-violet-500/30 transition-colors">
                    <div className="w-10 h-10 rounded-lg bg-emerald-500/20 flex items-center justify-center">
                      <Plus className="w-5 h-5 text-emerald-400" />
                    </div>
                    <div className="text-left">
                      <p className="text-sm font-medium text-white">Create Game</p>
                      <p className="text-xs text-gray-400">New room</p>
                    </div>
                  </button>
                  <button className="flex items-center gap-3 p-4 rounded-xl bg-gray-800/50 border border-gray-700/50 hover:border-violet-500/30 transition-colors">
                    <div className="w-10 h-10 rounded-lg bg-blue-500/20 flex items-center justify-center">
                      <Send className="w-5 h-5 text-blue-400" />
                    </div>
                    <div className="text-left">
                      <p className="text-sm font-medium text-white">Broadcast</p>
                      <p className="text-xs text-gray-400">Message</p>
                    </div>
                  </button>
                </div>

                <div className="rounded-xl bg-gray-800/50 border border-gray-700/50 p-4">
                  <div className="flex items-center gap-2 mb-4">
                    <BarChart3 className="w-4 h-4 text-violet-400" />
                    <h3 className="text-sm font-medium text-white">Revenue (7 days)</h3>
                  </div>
                  <div className="flex items-end gap-2 h-32">
                    {revenueData.map((val, i) => (
                      <div key={i} className="flex-1 flex flex-col items-center gap-1">
                        <div
                          className="w-full rounded-t-md bg-gradient-to-t from-violet-600 to-fuchsia-500 transition-all duration-500"
                          style={{ height: `${(val / maxRevenue) * 100}%` }}
                        />
                        <span className="text-[10px] text-gray-500">
                          {['M', 'T', 'W', 'T', 'F', 'S', 'S'][i]}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div className="rounded-xl bg-gray-800/50 border border-gray-700/50 p-4 text-center">
                    <Gamepad2 className="w-5 h-5 text-violet-400 mx-auto mb-2" />
                    <p className="text-xl font-bold text-white">{todayGames}</p>
                    <p className="text-[11px] text-gray-400 mt-1">Games Run</p>
                  </div>
                  <div className="rounded-xl bg-gray-800/50 border border-gray-700/50 p-4 text-center">
                    <Users className="w-5 h-5 text-blue-400 mx-auto mb-2" />
                    <p className="text-xl font-bold text-white">{myPlayers.length}</p>
                    <p className="text-[11px] text-gray-400 mt-1">Players</p>
                  </div>
                  <div className="rounded-xl bg-gray-800/50 border border-gray-700/50 p-4 text-center">
                    <DollarSign className="w-5 h-5 text-green-400 mx-auto mb-2" />
                    <p className="text-xl font-bold text-white">
                      {formatCurrency(todayCommission)}
                    </p>
                    <p className="text-[11px] text-gray-400 mt-1">Revenue</p>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'Players' && (
              <div className="space-y-3">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search players..."
                    value={playerSearch}
                    onChange={(e) => setPlayerSearch(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 rounded-xl bg-gray-800/50 border border-gray-700/50 text-white text-sm placeholder-gray-500 focus:outline-none focus:border-violet-500/50 transition-colors"
                  />
                </div>
                <div className="space-y-2">
                  {filteredPlayers.map((player) => (
                    <div
                      key={player.id}
                      className="flex items-center gap-3 p-3 rounded-xl bg-gray-800/50 border border-gray-700/50"
                    >
                      <img
                        src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${player.username}`}
                        alt={player.username}
                        className="w-10 h-10 rounded-full bg-gray-700"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-white truncate">
                          {player.firstName} {player.lastName}
                        </p>
                        <p className="text-xs text-gray-400 truncate">@{player.username}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium text-white">
                          {formatCurrency(player.balance)}
                        </p>
                        <p className="text-[11px] text-gray-400">
                          {Math.floor(Math.random() * 50) + 5} games
                        </p>
                      </div>
                    </div>
                  ))}
                  {filteredPlayers.length === 0 && (
                    <div className="text-center py-12">
                      <Users className="w-10 h-10 text-gray-600 mx-auto mb-3" />
                      <p className="text-sm text-gray-400">No players found</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeTab === 'Requests' && (
              <div className="space-y-4">
                {pendingClaims.length > 0 && (
                  <div>
                    <h3 className="text-sm font-medium text-white mb-3 flex items-center gap-2">
                      <Clock className="w-4 h-4 text-amber-400" />
                      Pending Bingo Claims
                    </h3>
                    <div className="space-y-2">
                      {pendingClaims.map((claim) => {
                        const pattern = WINNING_PATTERNS.find(
                          (p) => p.value === claim.winningPattern
                        );
                        return (
                          <div
                            key={claim.id}
                            className="p-4 rounded-xl bg-gray-800/50 border border-gray-700/50 space-y-3"
                          >
                            <div className="flex items-start justify-between">
                              <div>
                                <p className="text-sm font-medium text-white">
                                  {claim.playerName}
                                </p>
                                <p className="text-xs text-gray-400 mt-0.5">
                                  Game: {MOCK_GAMES.find((g) => g.id === claim.gameId)?.roomName ?? claim.gameId}
                                </p>
                              </div>
                              <span className="text-[10px] text-gray-500">
                                {timeAgo(claim.createdAt)}
                              </span>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="text-xs px-2 py-0.5 rounded-md bg-purple-500/10 text-purple-400 border border-purple-500/20">
                                {pattern?.label ?? claim.winningPattern}
                              </span>
                            </div>
                            <div className="flex gap-2">
                              <button
                                onClick={() => handleApprove(claim.id)}
                                className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg bg-green-600 hover:bg-green-500 text-white text-xs font-medium transition-colors"
                              >
                                <Check className="w-3.5 h-3.5" />
                                Approve
                              </button>
                              <button
                                onClick={() => handleOpenReject(claim.id)}
                                className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg bg-red-600/80 hover:bg-red-500 text-white text-xs font-medium transition-colors"
                              >
                                <X className="w-3.5 h-3.5" />
                                Reject
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {pendingClaims.length === 0 && (
                  <div className="text-center py-8">
                    <Check className="w-10 h-10 text-gray-600 mx-auto mb-3" />
                    <p className="text-sm text-gray-400">No pending claims</p>
                  </div>
                )}

                <div>
                  <h3 className="text-sm font-medium text-white mb-3">Coin Request History</h3>
                  <div className="space-y-2">
                    {myCoinRequests.map((req) => {
                      const statusCfg = STATUS_CONFIG[req.status];
                      return (
                        <div
                          key={req.id}
                          className="flex items-center justify-between p-3 rounded-xl bg-gray-800/50 border border-gray-700/50"
                        >
                          <div>
                            <p className="text-sm font-medium text-white">
                              {formatCurrency(req.amount)}
                            </p>
                            <p className="text-xs text-gray-400 mt-0.5 max-w-[200px] truncate">
                              {req.reason}
                            </p>
                          </div>
                          <div className="text-right space-y-1">
                            <span
                              className={cn(
                                'inline-block text-[10px] font-medium px-2 py-0.5 rounded-md border',
                                statusCfg?.className
                              )}
                            >
                              {statusCfg?.label ?? req.status}
                            </span>
                            <p className="text-[10px] text-gray-500">
                              {timeAgo(req.createdAt)}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {rejectModalClaimId && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
            onClick={() => setRejectModalClaimId(null)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="w-full max-w-sm bg-gray-900 border border-gray-700/50 rounded-2xl p-5 space-y-4"
              onClick={(e) => e.stopPropagation()}
            >
              <h3 className="text-lg font-semibold text-white">Reject Claim</h3>
              <p className="text-sm text-gray-400">Please provide a reason for rejecting this claim.</p>
              <textarea
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                rows={3}
                placeholder="Enter rejection reason..."
                className="w-full px-3 py-2.5 rounded-xl bg-gray-800/50 border border-gray-700/50 text-white text-sm placeholder-gray-500 focus:outline-none focus:border-red-500/50 resize-none transition-colors"
              />
              <div className="flex gap-2">
                <button
                  onClick={() => setRejectModalClaimId(null)}
                  className="flex-1 py-2.5 rounded-xl bg-gray-800 text-gray-300 text-sm font-medium hover:bg-gray-700 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleReject}
                  disabled={!rejectReason.trim()}
                  className="flex-1 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white text-sm font-medium disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  Reject Claim
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
