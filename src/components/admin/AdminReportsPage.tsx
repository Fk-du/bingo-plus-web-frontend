import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  Download,
  TrendingUp,
  Users,
  Gamepad2,
  DollarSign,
  Calendar,
  BarChart3,
} from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { formatCurrency, downloadCsv } from '@/lib/utils';
import { MOCK_USERS, MOCK_TRANSACTIONS, MOCK_GAMES } from '@/lib/mockData';

const agents = MOCK_USERS.filter((u) => u.role === 'AGENT');
const players = MOCK_USERS.filter((u) => u.role === 'PLAYER');

const dateRanges = ['Today', 'This Week', 'This Month', 'All Time'];

const revenueByDay = [
  { day: 'Mon', revenue: 8200 },
  { day: 'Tue', revenue: 11400 },
  { day: 'Wed', revenue: 7800 },
  { day: 'Thu', revenue: 13200 },
  { day: 'Fri', revenue: 15600 },
  { day: 'Sat', revenue: 12100 },
  { day: 'Sun', revenue: 9400 },
];

const maxDayRevenue = Math.max(...revenueByDay.map((d) => d.revenue));

export default function AdminReportsPage() {
  const [dateRange, setDateRange] = useState('All Time');
  const [hoveredBar, setHoveredBar] = useState<number | null>(null);

  const totalRevenue = MOCK_TRANSACTIONS
    .filter((t) => t.type === 'CARD_PURCHASE' && t.status === 'COMPLETED')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalDeposits = MOCK_TRANSACTIONS
    .filter((t) => t.type === 'DEPOSIT' && t.status === 'COMPLETED')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalPrizes = MOCK_TRANSACTIONS
    .filter((t) => t.type === 'PRIZE' && t.status === 'COMPLETED')
    .reduce((sum, t) => sum + t.amount, 0);

  const agentPerformance = useMemo(() => {
    return agents.map((agent) => {
      const agentPlayers = players.filter((p) => p.agentId === agent.id);
      const agentGames = MOCK_GAMES.filter((g) => g.agentId === agent.id);
      const agentRevenue = agentPlayers.reduce((sum, p) => sum + p.balance, 0);
      return {
        id: agent.id,
        name: `${agent.firstName} ${agent.lastName}`,
        gamesRun: agentGames.length,
        revenue: agentRevenue,
        players: agentPlayers.length,
      };
    });
  }, []);

  const handleExport = () => {
    const data = agentPerformance.map((a) => ({
      Agent: a.name,
      'Games Run': a.gamesRun,
      Revenue: a.revenue,
      Players: a.players,
    }));
    downloadCsv(data, `bingoplus-reports-${dateRange.toLowerCase().replace(/\s/g, '-')}`);
    toast.success('Report exported as CSV');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 pb-24">
      <div className="px-4 pt-6 max-w-7xl mx-auto">
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-white">Reports</h1>
            <p className="text-sm text-slate-400 mt-1">Analytics and performance data</p>
          </div>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleExport}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-violet-700 text-white text-sm font-medium"
          >
            <Download className="h-4 w-4" />
            Export CSV
          </motion.button>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="flex gap-2 overflow-x-auto pb-2 mb-6">
          {dateRanges.map((dr) => (
            <button
              key={dr}
              onClick={() => setDateRange(dr)}
              className={cn(
                'px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-colors',
                dateRange === dr
                  ? 'bg-violet-600 text-white'
                  : 'bg-slate-800 text-slate-400 hover:text-white border border-slate-700'
              )}
            >
              {dr}
            </button>
          ))}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="rounded-2xl bg-gradient-to-r from-violet-600/20 via-violet-500/10 to-cyan-600/20 border border-violet-500/20 p-6 mb-6"
        >
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-violet-500/20 flex items-center justify-center">
              <DollarSign className="h-5 w-5 text-violet-400" />
            </div>
            <div>
              <p className="text-sm text-slate-400">Total Revenue</p>
              <p className="text-2xl font-bold text-white">{formatCurrency(totalRevenue)}</p>
            </div>
          </div>
          <div className="flex gap-6 mt-3">
            <div>
              <p className="text-xs text-slate-400">Deposits</p>
              <p className="text-sm font-bold text-emerald-400">{formatCurrency(totalDeposits)}</p>
            </div>
            <div>
              <p className="text-xs text-slate-400">Prizes Paid</p>
              <p className="text-sm font-bold text-amber-400">{formatCurrency(totalPrizes)}</p>
            </div>
            <div>
              <p className="text-xs text-slate-400">Net</p>
              <p className="text-sm font-bold text-white">{formatCurrency(totalDeposits - totalPrizes)}</p>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="rounded-2xl bg-slate-900/80 border border-slate-800 p-5 mb-6"
        >
          <div className="flex items-center gap-2 mb-4">
            <BarChart3 className="h-4 w-4 text-slate-500" />
            <h2 className="text-sm font-semibold text-white">Revenue - Last 7 Days</h2>
          </div>
          <div className="flex items-end gap-2 h-36">
            {revenueByDay.map((d, i) => (
              <div key={d.day} className="flex-1 flex flex-col items-center gap-1">
                <span className={cn('text-[10px] font-medium transition-opacity', hoveredBar === i ? 'text-white opacity-100' : 'text-slate-500 opacity-0')}>
                  {formatCurrency(d.revenue)}
                </span>
                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: `${(d.revenue / maxDayRevenue) * 100}%` }}
                  transition={{ delay: 0.25 + i * 0.05, duration: 0.5, ease: 'easeOut' }}
                  onMouseEnter={() => setHoveredBar(i)}
                  onMouseLeave={() => setHoveredBar(null)}
                  className={cn(
                    'w-full rounded-t-md cursor-pointer transition-all',
                    hoveredBar === i
                      ? 'bg-gradient-to-t from-violet-600 to-cyan-400'
                      : 'bg-gradient-to-t from-violet-600/60 to-violet-500/40'
                  )}
                />
                <span className="text-[10px] text-slate-500 mt-1">{d.day}</span>
              </div>
            ))}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="rounded-2xl bg-slate-900/80 border border-slate-800 overflow-hidden mb-6"
        >
          <div className="px-5 py-4 border-b border-slate-800">
            <h2 className="text-sm font-semibold text-white">Agent Performance</h2>
          </div>
          <div className="overflow-x-auto">
            <div className="min-w-[500px]">
              <div className="grid grid-cols-[1fr_80px_100px_80px] gap-2 px-5 py-3 border-b border-slate-800 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                <span>Agent Name</span>
                <span className="text-center">Games Run</span>
                <span className="text-right">Revenue</span>
                <span className="text-center">Players</span>
              </div>
              {agentPerformance.map((a, i) => (
                <motion.div
                  key={a.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.3 + i * 0.05 }}
                  className="grid grid-cols-[1fr_80px_100px_80px] gap-2 px-5 py-3.5 border-b border-slate-800/50 items-center"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-500 to-cyan-500 flex items-center justify-center text-white text-xs font-bold shrink-0">
                      {a.name.split(' ').map((n) => n[0]).join('')}
                    </div>
                    <span className="text-sm font-medium text-white truncate">{a.name}</span>
                  </div>
                  <div className="text-center">
                    <span className="text-sm text-white">{a.gamesRun}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-sm text-emerald-400 font-medium">{formatCurrency(a.revenue)}</span>
                  </div>
                  <div className="text-center">
                    <span className="text-sm text-white">{a.players}</span>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="grid grid-cols-3 gap-3"
        >
          <div className="rounded-2xl bg-slate-900/80 border border-slate-800 p-4 text-center">
            <Users className="h-5 w-5 text-violet-400 mx-auto mb-2" />
            <p className="text-xl font-bold text-white">{players.length}</p>
            <p className="text-xs text-slate-400">Total Players</p>
          </div>
          <div className="rounded-2xl bg-slate-900/80 border border-slate-800 p-4 text-center">
            <Gamepad2 className="h-5 w-5 text-cyan-400 mx-auto mb-2" />
            <p className="text-xl font-bold text-white">{players.filter((p) => p.isVerified).length}</p>
            <p className="text-xs text-slate-400">Active Today</p>
          </div>
          <div className="rounded-2xl bg-slate-900/80 border border-slate-800 p-4 text-center">
            <TrendingUp className="h-5 w-5 text-emerald-400 mx-auto mb-2" />
            <p className="text-xl font-bold text-white">{players.filter((p) => new Date(p.createdAt) > new Date(Date.now() - 7 * 86400000)).length}</p>
            <p className="text-xs text-slate-400">New This Week</p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
