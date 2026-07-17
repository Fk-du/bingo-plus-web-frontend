import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Users,
  Trophy,
  Hash,
  Clock,
  ChevronRight,
  Gamepad2,
  Filter,
  AlertCircle,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatCurrency, formatDate, getBingoLetter } from '@/lib/utils';
import { MOCK_GAMES, MOCK_CLAIMS } from '@/lib/mockData';
import { StatusBadge } from '@/components/shared/StatusBadge';
import type { GameStatus, Game } from '@/types';

const statusFilters: { value: string; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'REGISTRATION_OPEN', label: 'Open' },
  { value: 'IN_PROGRESS', label: 'Live' },
  { value: 'CLAIM_PENDING', label: 'Claims' },
  { value: 'ENDED', label: 'Ended' },
];

const dateRanges = ['Today', 'This Week', 'This Month', 'All Time'];

export default function AdminGamesPage() {
  const [statusFilter, setStatusFilter] = useState('all');
  const [dateRange, setDateRange] = useState('All Time');
  const [selectedGame, setSelectedGame] = useState<Game | null>(null);

  const filtered = useMemo(() => {
    let list = [...MOCK_GAMES];
    if (statusFilter !== 'all') {
      list = list.filter((g) => g.state === statusFilter);
    }
    if (dateRange !== 'All Time') {
      const now = new Date();
      const start = new Date();
      if (dateRange === 'Today') start.setHours(0, 0, 0, 0);
      else if (dateRange === 'This Week') start.setDate(now.getDate() - 7);
      else if (dateRange === 'This Month') start.setDate(now.getDate() - 30);
      list = list.filter((g) => new Date(g.createdAt) >= start);
    }
    return list;
  }, [statusFilter, dateRange]);

  const getGameClaims = (gameId: string) => MOCK_CLAIMS.filter((c) => c.gameId === gameId);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 pb-24">
      <div className="px-4 pt-6 max-w-7xl mx-auto">
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
          <h1 className="text-2xl font-bold text-white">Games Overview</h1>
          <p className="text-sm text-slate-400 mt-1">{MOCK_GAMES.length} total games</p>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="mb-6 space-y-3">
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            <Filter className="h-4 w-4 text-slate-500 shrink-0" />
            {statusFilters.map((sf) => (
              <button
                key={sf.value}
                onClick={() => setStatusFilter(sf.value)}
                className={cn(
                  'px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors',
                  statusFilter === sf.value
                    ? 'bg-violet-600 text-white'
                    : 'bg-slate-800 text-slate-400 hover:text-white'
                )}
              >
                {sf.label}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {dateRanges.map((dr) => (
              <button
                key={dr}
                onClick={() => setDateRange(dr)}
                className={cn(
                  'px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors',
                  dateRange === dr
                    ? 'bg-cyan-600 text-white'
                    : 'bg-slate-800 text-slate-400 hover:text-white'
                )}
              >
                {dr}
              </button>
            ))}
          </div>
        </motion.div>

        {filtered.length === 0 ? (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="rounded-2xl bg-slate-900/80 border border-slate-800 p-12 text-center">
            <AlertCircle className="h-12 w-12 text-slate-600 mx-auto mb-3" />
            <p className="text-slate-400 text-sm">No games match your filters</p>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {filtered.map((game, i) => (
              <motion.div
                key={game.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15 + i * 0.03 }}
                onClick={() => setSelectedGame(game)}
                className="rounded-2xl bg-slate-900/80 border border-slate-800 p-4 hover:border-slate-700 cursor-pointer transition-all group"
              >
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="text-sm font-semibold text-white group-hover:text-violet-300 transition-colors">{game.roomName}</h3>
                    <p className="text-xs text-slate-500 mt-0.5">{formatDate(game.createdAt)}</p>
                  </div>
                  <StatusBadge status={game.state} />
                </div>
                <div className="grid grid-cols-3 gap-3 mb-3">
                  <div className="flex items-center gap-1.5">
                    <Users className="h-3.5 w-3.5 text-slate-500" />
                    <span className="text-xs text-slate-300">{game.registeredCount}/{game.maxPlayers}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Trophy className="h-3.5 w-3.5 text-amber-400" />
                    <span className="text-xs text-amber-400 font-medium">{formatCurrency(game.prizePool)}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Hash className="h-3.5 w-3.5 text-slate-500" />
                    <span className="text-xs text-slate-300">{formatCurrency(game.betAmount)}</span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[11px] text-slate-500 px-2 py-0.5 rounded bg-slate-800/50">{game.winningPattern.replace('_', ' ')}</span>
                  <ChevronRight className="h-4 w-4 text-slate-600 group-hover:text-violet-400 transition-colors" />
                </div>
              </motion.div>
            ))}
          </div>
        )}

        <AnimatePresence>
          {selectedGame && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 z-50 flex items-end sm:items-center justify-center"
              onClick={() => setSelectedGame(null)}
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
                  <h3 className="text-lg font-bold text-white">{selectedGame.roomName}</h3>
                  <button onClick={() => setSelectedGame(null)} className="p-1 rounded-lg hover:bg-slate-800 transition-colors">
                    <X className="h-5 w-5 text-slate-400" />
                  </button>
                </div>

                <div className="p-5 space-y-5">
                  <div className="flex items-center gap-2">
                    <StatusBadge status={selectedGame.state} />
                    <span className="text-xs text-slate-500">{selectedGame.winningPattern.replace('_', ' ')}</span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="rounded-xl bg-slate-800/50 p-3 text-center">
                      <p className="text-lg font-bold text-white">{formatCurrency(selectedGame.prizePool)}</p>
                      <p className="text-[11px] text-slate-400">Prize Pool</p>
                    </div>
                    <div className="rounded-xl bg-slate-800/50 p-3 text-center">
                      <p className="text-lg font-bold text-white">{formatCurrency(selectedGame.betAmount)}</p>
                      <p className="text-[11px] text-slate-400">Bet Amount</p>
                    </div>
                    <div className="rounded-xl bg-slate-800/50 p-3 text-center">
                      <p className="text-lg font-bold text-white">{selectedGame.registeredCount}/{selectedGame.maxPlayers}</p>
                      <p className="text-[11px] text-slate-400">Players</p>
                    </div>
                    <div className="rounded-xl bg-slate-800/50 p-3 text-center">
                      <p className="text-lg font-bold text-white">{selectedGame.cardsSoldCount}</p>
                      <p className="text-[11px] text-slate-400">Cards Sold</p>
                    </div>
                  </div>

                  {selectedGame.calledNumbers.length > 0 && (
                    <div>
                      <h4 className="text-sm font-semibold text-white mb-2">Called Numbers ({selectedGame.calledNumbers.length})</h4>
                      <div className="flex flex-wrap gap-1.5">
                        {selectedGame.calledNumbers.map((num, idx) => (
                          <span
                            key={idx}
                            className={cn(
                              'w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold',
                              idx === selectedGame.calledNumbers.length - 1 && selectedGame.state === 'IN_PROGRESS'
                                ? 'bg-violet-600 text-white'
                                : 'bg-slate-800 text-slate-300'
                            )}
                          >
                            {getBingoLetter(num)}{num}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {selectedGame.winners.length > 0 && (
                    <div>
                      <h4 className="text-sm font-semibold text-white mb-2">Winners</h4>
                      <div className="space-y-2">
                        {selectedGame.winners.map((w, idx) => (
                          <div key={idx} className="flex items-center gap-3 p-2.5 rounded-lg bg-slate-800/30">
                            <Trophy className="h-4 w-4 text-amber-400 shrink-0" />
                            <div className="flex-1 min-w-0">
                              <p className="text-xs font-medium text-white">{w.playerName}</p>
                              <p className="text-[11px] text-slate-500">{w.pattern.replace('_', ' ')}</p>
                            </div>
                            <span className="text-sm font-bold text-emerald-400">{formatCurrency(w.prizeAmount)}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {getGameClaims(selectedGame.id).length > 0 && (
                    <div>
                      <h4 className="text-sm font-semibold text-white mb-2">Claims</h4>
                      <div className="space-y-2">
                        {getGameClaims(selectedGame.id).map((claim) => (
                          <div key={claim.id} className="flex items-center gap-3 p-2.5 rounded-lg bg-slate-800/30">
                            <div className="flex-1 min-w-0">
                              <p className="text-xs font-medium text-white">{claim.playerName}</p>
                              <p className="text-[11px] text-slate-500">{claim.winningPattern.replace('_', ' ')}</p>
                            </div>
                            <StatusBadge status={claim.status} />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
