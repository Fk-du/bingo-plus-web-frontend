import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  DollarSign,
  Users,
  Gamepad2,
  UserPlus,
  Settings,
  Megaphone,
  TrendingUp,
  Clock,
  Activity,
  Zap,
  ArrowRight,
  ChevronRight,
} from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { formatCurrency, timeAgo } from '@/lib/utils';
import { MOCK_USERS, MOCK_GAMES } from '@/lib/mockData';
import { StatusBadge } from '@/components/shared/StatusBadge';

const revenueData = [
  { day: 'Mon', amount: 14200 },
  { day: 'Tue', amount: 18500 },
  { day: 'Wed', amount: 12800 },
  { day: 'Thu', amount: 21300 },
  { day: 'Fri', amount: 24100 },
  { day: 'Sat', amount: 19700 },
  { day: 'Sun', amount: 13982 },
];

const maxRevenue = Math.max(...revenueData.map((d) => d.amount));

const agents = MOCK_USERS.filter((u) => u.role === 'AGENT');
const players = MOCK_USERS.filter((u) => u.role === 'PLAYER');
const gamesToday = MOCK_GAMES.filter((g) => g.state === 'IN_PROGRESS' || g.state === 'REGISTRATION_OPEN');
const activeRooms = MOCK_GAMES.filter((g) => g.state === 'IN_PROGRESS');

const kpis = [
  { label: 'Games Today', value: gamesToday.length, icon: Gamepad2, color: 'text-violet-400', bg: 'bg-violet-500/10' },
  { label: 'New Players Today', value: 12, icon: UserPlus, color: 'text-cyan-400', bg: 'bg-cyan-500/10' },
  { label: 'Active Rooms', value: activeRooms.length, icon: Activity, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
  { label: 'System Uptime', value: '99.9%', icon: Zap, color: 'text-amber-400', bg: 'bg-amber-500/10' },
];

const quickActions = [
  { label: 'Invite New Agent', icon: UserPlus, color: 'from-violet-600 to-violet-700' },
  { label: 'Platform Settings', icon: Settings, color: 'from-slate-600 to-slate-700' },
  { label: 'System Broadcast', icon: Megaphone, color: 'from-cyan-600 to-cyan-700' },
];

export default function SuperAdminDashboard() {
  const [hoveredBar, setHoveredBar] = useState<number | null>(null);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 pb-24">
      <div className="px-4 pt-6 pb-4 max-w-7xl mx-auto">
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
          <h1 className="text-2xl font-bold text-white">Super Admin Dashboard</h1>
          <p className="text-sm text-slate-400 mt-1">Platform overview and management</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-violet-600/20 via-violet-500/10 to-cyan-600/20 border border-violet-500/20 p-6 mb-6"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-violet-600/5 to-cyan-600/5" />
          <div className="relative flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <p className="text-sm text-slate-400 mb-1">Total Revenue</p>
              <p className="text-3xl font-bold text-white">{formatCurrency(124582.5)}</p>
              <p className="text-xs text-emerald-400 mt-1 flex items-center gap-1">
                <TrendingUp className="h-3 w-3" /> +12.5% from last week
              </p>
            </div>
            <div className="flex gap-6">
              <div className="text-center">
                <p className="text-2xl font-bold text-white">{agents.length}</p>
                <p className="text-xs text-slate-400">Active Agents</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-white">{players.length}</p>
                <p className="text-xs text-slate-400">Active Players</p>
              </div>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="rounded-2xl bg-slate-900/80 border border-slate-800 p-5 mb-6"
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-white">Revenue - Last 7 Days</h2>
            <span className="text-xs text-slate-500">USD</span>
          </div>
          <div className="flex items-end gap-2 h-40">
            {revenueData.map((d, i) => (
              <div key={d.day} className="flex-1 flex flex-col items-center gap-1">
                <span className={cn('text-[10px] font-medium transition-opacity', hoveredBar === i ? 'text-white opacity-100' : 'text-slate-500 opacity-0')}>
                  {formatCurrency(d.amount)}
                </span>
                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: `${(d.amount / maxRevenue) * 100}%` }}
                  transition={{ delay: 0.2 + i * 0.05, duration: 0.5, ease: 'easeOut' }}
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

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
          {kpis.map((kpi, i) => (
            <motion.div
              key={kpi.label}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 + i * 0.05 }}
              className="rounded-xl bg-slate-900/80 border border-slate-800 p-4"
            >
              <div className={cn('w-9 h-9 rounded-lg flex items-center justify-center mb-3', kpi.bg)}>
                <kpi.icon className={cn('h-4.5 w-4.5', kpi.color)} />
              </div>
              <p className="text-xl font-bold text-white">{kpi.value}</p>
              <p className="text-xs text-slate-400 mt-0.5">{kpi.label}</p>
            </motion.div>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mb-6"
        >
          <h2 className="text-sm font-semibold text-white mb-3">Quick Actions</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {quickActions.map((action, i) => (
              <motion.button
                key={action.label}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => toast.success(`${action.label} clicked`)}
                className={cn(
                  'flex items-center gap-3 p-4 rounded-xl bg-gradient-to-r text-white font-medium text-sm border border-white/5',
                  action.color
                )}
              >
                <action.icon className="h-5 w-5" />
                <span className="flex-1 text-left">{action.label}</span>
                <ArrowRight className="h-4 w-4 opacity-60" />
              </motion.button>
            ))}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
          className="rounded-2xl bg-slate-900/80 border border-slate-800 overflow-hidden"
        >
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800">
            <h2 className="text-sm font-semibold text-white">Recent Agent Activity</h2>
            <button className="text-xs text-violet-400 hover:text-violet-300 flex items-center gap-1">
              View All <ChevronRight className="h-3 w-3" />
            </button>
          </div>
          <div className="divide-y divide-slate-800/50">
            {agents.map((agent, i) => {
              const agentPlayers = players.filter((p) => p.agentId === agent.id);
              return (
                <motion.div
                  key={agent.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.4 + i * 0.05 }}
                  className="flex items-center gap-3 px-5 py-3.5 hover:bg-slate-800/30 transition-colors"
                >
                  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-violet-500 to-cyan-500 flex items-center justify-center text-white text-xs font-bold shrink-0">
                    {agent.firstName[0]}{agent.lastName[0]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-white truncate">
                      {agent.firstName} {agent.lastName}
                    </p>
                    <p className="text-xs text-slate-400">
                      {agentPlayers.length} players · {formatCurrency(agent.balance)} balance
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <StatusBadge status="ACTIVE" />
                    <span className="text-[11px] text-slate-500 flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {timeAgo(agent.updatedAt)}
                    </span>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
