import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Users,
  Play,
  Plus,
  ArrowUpRight,
  ArrowDownLeft,
  Settings,
  RefreshCcw,
  CheckCircle2,
  XCircle,
  Send,
  MessageSquare,
  RotateCcw,
  ThumbsUp,
  ThumbsDown,
  Flag,
  Trophy,
  Star,
} from 'lucide-react';
import { User } from '../types';
import { MOCK_TRANSACTIONS, MOCK_GAMES, MOCK_CLAIMS } from '../lib/mockData';
import { toast } from 'sonner';

interface AgentDashboardProps {
  user: User;
}

const AgentDashboard: React.FC<AgentDashboardProps> = ({ user }) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'players' | 'requests'>('overview');
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectingClaimId, setRejectingClaimId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [claims, setClaims] = useState(MOCK_CLAIMS);

  const pendingRequests = MOCK_TRANSACTIONS.filter(t => t.status === 'PENDING' || t.id === 't1');
  const pendingClaims = claims.filter(c => c.status === 'PENDING');

  const handleApproveClaim = (claimId: string) => {
    setClaims(prev => prev.map(c =>
      c.id === claimId ? { ...c, status: 'APPROVED' as const, resolvedAt: new Date().toISOString() } : c
    ));
    toast.success('Claim approved! Player has been credited.', {
      icon: <ThumbsUp className="w-5 h-5 text-green-400" />,
    });
  };

  const handleRejectOpen = (claimId: string) => {
    setRejectingClaimId(claimId);
    setRejectReason('');
    setShowRejectModal(true);
  };

  const handleRejectConfirm = () => {
    if (!rejectingClaimId) return;
    setClaims(prev => prev.map(c =>
      c.id === rejectingClaimId
        ? { ...c, status: 'REJECTED' as const, rejectionReason: rejectReason || undefined, resolvedAt: new Date().toISOString() }
        : c
    ));
    setShowRejectModal(false);
    setRejectingClaimId(null);
    setRejectReason('');
    toast.error('Claim rejected. Game resumed.', {
      icon: <RotateCcw className="w-5 h-5 text-amber-400" />,
    });
  };

  const getGameForClaim = (gameId: string) => MOCK_GAMES.find(g => g.id === gameId);

  return (
    <div className="space-y-6 pb-24">
      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-slate-900 border border-slate-800 p-5 rounded-3xl col-span-2 relative overflow-hidden">
          <div className="absolute -right-4 -bottom-4 opacity-5">
            <RefreshCcw className="w-32 h-32" />
          </div>
          <p className="text-slate-400 text-sm font-medium mb-1">Agent Wallet</p>
          <div className="flex items-baseline gap-2 mb-4">
            <span className="text-4xl font-bold">${user.balance.toLocaleString()}</span>
            <span className="text-slate-400 text-lg">coins</span>
          </div>
          <div className="flex gap-2">
            <button className="flex-1 bg-white text-slate-900 h-10 rounded-xl text-xs font-bold active:scale-95 transition-transform">Top Up Wallet</button>
            <button className="flex-1 bg-slate-800 text-white h-10 rounded-xl text-xs font-bold active:scale-95 transition-transform">Transfer</button>
          </div>
        </div>

        <div className="bg-indigo-600/10 border border-indigo-500/20 p-4 rounded-2xl">
          <Users className="w-5 h-5 text-indigo-400 mb-2" />
          <p className="text-2xl font-bold">142</p>
          <p className="text-xs text-indigo-400/70 font-medium">Total Players</p>
        </div>

        <div className="bg-amber-600/10 border border-amber-500/20 p-4 rounded-2xl">
          <Play className="w-5 h-5 text-amber-400 mb-2" />
          <p className="text-2xl font-bold">8</p>
          <p className="text-xs text-amber-400/70 font-medium">Games Today</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex bg-slate-900 p-1 rounded-xl border border-slate-800">
        {(['overview', 'players', 'requests'] as const).map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`flex-1 py-2 text-xs font-bold uppercase tracking-wider rounded-lg transition-all ${
              activeTab === tab ? 'bg-slate-800 text-white shadow-sm' : 'text-slate-500'
            }`}
          >
            {tab}
            {tab === 'requests' && pendingClaims.length > 0 && (
              <span className="ml-1.5 inline-flex items-center justify-center w-5 h-5 bg-red-500 text-white text-[9px] font-bold rounded-full">
                {pendingClaims.length}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <AnimatePresence mode="wait">
        {activeTab === 'overview' && (
          <motion.div
            key="overview"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-bold flex items-center gap-2">
                <Settings className="w-4 h-4 text-slate-400" />
                Quick Actions
              </h3>
            </div>

            <div className="grid gap-3">
              <button className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 p-4 rounded-2xl flex items-center justify-between group active:scale-[0.99] transition-transform">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center">
                    <Plus className="w-6 h-6 text-white" />
                  </div>
                  <div className="text-left">
                    <p className="font-bold text-white leading-tight">Create New Game</p>
                    <p className="text-[10px] text-white/60">Set entry fee and patterns</p>
                  </div>
                </div>
                <ArrowUpRight className="w-5 h-5 text-white/50 group-hover:text-white transition-colors" />
              </button>

              <button className="w-full bg-slate-900 border border-slate-800 p-4 rounded-2xl flex items-center justify-between active:scale-[0.99] transition-transform">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-amber-500/10 rounded-xl flex items-center justify-center">
                    <Users className="w-6 h-6 text-amber-500" />
                  </div>
                  <div className="text-left">
                    <p className="font-bold leading-tight text-slate-100">Broadcast Message</p>
                    <p className="text-[10px] text-slate-500">Notify all your players</p>
                  </div>
                </div>
                <Send className="w-5 h-5 text-slate-600" />
              </button>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
              <div className="p-4 border-b border-slate-800 flex justify-between items-center">
                <h4 className="text-xs font-bold uppercase text-slate-500">Recent Revenue</h4>
                <span className="text-green-400 text-xs font-bold">+$1,240.50</span>
              </div>
              <div className="p-4 space-y-4">
                {[1, 2, 3].map(i => (
                  <div key={i} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-slate-800 rounded-lg flex items-center justify-center">
                        <ArrowDownLeft className="w-4 h-4 text-green-400" />
                      </div>
                      <div>
                        <p className="text-sm font-medium">Commission: Game #{1024 - i}</p>
                        <p className="text-[10px] text-slate-500">2 hours ago</p>
                      </div>
                    </div>
                    <span className="text-sm font-bold text-slate-200">+$12.50</span>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {activeTab === 'requests' && (
          <motion.div
            key="requests"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-4"
          >
            {/* Bingo Claims Section */}
            {pendingClaims.length > 0 && (
              <div className="space-y-3">
                <h3 className="font-bold flex items-center gap-2 text-sm">
                  <Flag className="w-4 h-4 text-amber-400" />
                  Pending Bingo Claims
                  <span className="text-xs text-slate-500 font-normal">({pendingClaims.length})</span>
                </h3>
                {pendingClaims.map((claim) => {
                  const game = getGameForClaim(claim.gameId);
                  return (
                    <motion.div
                      key={claim.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="bg-slate-900 border border-amber-500/20 rounded-2xl p-4"
                    >
                      <div className="flex justify-between items-start mb-3">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-amber-500/10 rounded-xl flex items-center justify-center border border-amber-500/20">
                            <Trophy className="w-5 h-5 text-amber-400" />
                          </div>
                          <div>
                            <p className="font-bold text-slate-100">@{claim.playerName}</p>
                            <p className="text-[10px] text-slate-500">
                              Claimed Bingo • {new Date(claim.createdAt).toLocaleTimeString()}
                            </p>
                          </div>
                        </div>
                        <span className="text-[10px] font-bold text-amber-500 bg-amber-500/10 px-2.5 py-1 rounded-full border border-amber-500/20">
                          PENDING
                        </span>
                      </div>

                      {game && (
                        <div className="bg-slate-800/50 rounded-xl p-3 mb-3 border border-slate-700">
                          <div className="flex items-center justify-between text-xs">
                            <span className="text-slate-400">Game #{game.id.toUpperCase()}</span>
                            <span className="text-slate-300 font-medium">Bet: ${game.betAmount}</span>
                          </div>
                          <div className="flex items-center gap-2 mt-2">
                            <Star className="w-3 h-3 text-purple-400" />
                            <span className="text-xs text-slate-400">{game.winningPattern.replace('_', ' ')}</span>
                            <span className="text-xs text-slate-600 mx-1">•</span>
                            <span className="text-xs text-slate-400">{game.calledNumbers.length} numbers called</span>
                          </div>
                        </div>
                      )}

                      <div className="flex gap-2">
                        <button
                          onClick={() => handleApproveClaim(claim.id)}
                          className="flex-1 bg-green-600 h-10 rounded-xl font-bold text-xs flex items-center justify-center gap-2 active:scale-95 transition-transform"
                        >
                          <CheckCircle2 className="w-4 h-4" />
                          Approve
                        </button>
                        <button
                          onClick={() => handleRejectOpen(claim.id)}
                          className="flex-1 bg-red-600/10 text-red-500 border border-red-500/20 h-10 rounded-xl font-bold text-xs flex items-center justify-center gap-2 active:scale-95 transition-transform"
                        >
                          <XCircle className="w-4 h-4" />
                          Reject
                        </button>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )}

            {/* Payment Requests */}
            <div className="space-y-3">
              <h3 className="font-bold flex items-center gap-2 text-sm">
                <Send className="w-4 h-4 text-slate-400" />
                Payment Requests
              </h3>
              {pendingRequests.length > 0 ? (
                pendingRequests.map((req, idx) => (
                  <div key={idx} className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
                    <div className="flex justify-between items-start mb-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-slate-800 rounded-xl border border-slate-700 overflow-hidden">
                          <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${req.userId}`} alt="Avatar" />
                        </div>
                        <div>
                          <p className="font-bold text-slate-100">@player_name</p>
                          <p className="text-[10px] text-slate-500">Wants to Buy 500 Coins</p>
                        </div>
                      </div>
                      <span className="text-xl font-bold text-amber-500">$500</span>
                    </div>

                    <div className="aspect-video bg-slate-950 rounded-xl border border-slate-800 mb-4 flex items-center justify-center group cursor-pointer relative overflow-hidden">
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-end p-3">
                        <p className="text-[10px] font-bold text-white uppercase tracking-wider">Payment Screenshot.png</p>
                      </div>
                      <img src="https://images.unsplash.com/photo-1554224155-1696413565d3?auto=format&fit=crop&q=80&w=400" className="object-cover w-full h-full opacity-60 group-hover:scale-105 transition-transform" />
                    </div>

                    <div className="flex gap-2">
                      <button
                        onClick={() => toast.success('Payment approved!')}
                        className="flex-1 bg-green-600 h-10 rounded-xl font-bold text-xs flex items-center justify-center gap-2 active:scale-95 transition-transform"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        Approve
                      </button>
                      <button
                        onClick={() => toast.error('Payment rejected')}
                        className="flex-1 bg-red-600/10 text-red-500 border border-red-500/20 h-10 rounded-xl font-bold text-xs flex items-center justify-center gap-2 active:scale-95 transition-transform"
                      >
                        <XCircle className="w-4 h-4" />
                        Reject
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="py-12 text-center">
                  <p className="text-slate-500">No payment requests</p>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Reject Claim Modal */}
      <AnimatePresence>
        {showRejectModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-black/70 backdrop-blur-sm"
            onClick={() => setShowRejectModal(false)}
          >
            <motion.div
              initial={{ scale: 0.85, opacity: 0, y: 40 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.85, opacity: 0, y: 40 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              onClick={e => e.stopPropagation()}
              className="bg-slate-900 border border-slate-700 rounded-3xl p-6 w-full max-w-sm shadow-2xl shadow-red-500/10"
            >
              <div className="flex flex-col items-center text-center mb-6">
                <motion.div
                  initial={{ scale: 0, rotate: 20 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: 'spring', damping: 15, stiffness: 200, delay: 0.1 }}
                  className="w-16 h-16 bg-gradient-to-br from-red-500 to-rose-600 rounded-2xl flex items-center justify-center mb-4 shadow-lg shadow-red-500/30"
                >
                  <XCircle className="w-8 h-8 text-white" />
                </motion.div>
                <h3 className="text-xl font-black text-white mb-1">Reject Claim</h3>
                <p className="text-sm text-slate-400">
                  This will clear the claim and resume the game.
                </p>
              </div>

              <div className="mb-6">
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                  Reason (optional)
                </label>
                <div className="relative">
                  <MessageSquare className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
                  <textarea
                    value={rejectReason}
                    onChange={e => setRejectReason(e.target.value)}
                    placeholder="Why is this claim being rejected?"
                    rows={3}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl p-3 pl-10 text-sm text-white placeholder-slate-500 resize-none focus:outline-none focus:ring-2 focus:ring-red-500/50 focus:border-red-500/50"
                  />
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setShowRejectModal(false)}
                  className="flex-1 h-12 bg-slate-800 text-slate-300 rounded-xl font-bold text-sm active:scale-95 transition-transform border border-slate-700"
                >
                  Cancel
                </button>
                <button
                  onClick={handleRejectConfirm}
                  className="flex-1 h-12 bg-gradient-to-r from-red-500 to-rose-600 rounded-xl font-bold text-sm text-white shadow-lg active:scale-95 transition-transform flex items-center justify-center gap-2"
                >
                  <RotateCcw className="w-4 h-4" />
                  Reject & Resume
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AgentDashboard;