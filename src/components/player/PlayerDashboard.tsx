import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Gamepad2,
  Coins,
  ArrowDownLeft,
  ArrowUpRight,
  Trophy,
  Users,
  TrendingUp,
  Star,
  Sparkles,
  ChevronRight,
  Wallet,
} from 'lucide-react';
import { toast } from 'sonner';
import { useAuthStore } from '@/stores/authStore';
import { useWalletStore } from '@/stores/walletStore';
import { MOCK_GAMES, MOCK_PROMOTIONS } from '@/lib/mockData';
import { formatCurrency, getTimeOfDayGreeting, cn } from '@/lib/utils';

interface PlayerDashboardProps {
  onJoinGame?: (gameId: string) => void;
}

const STATS = [
  { label: 'Games Played', value: '12', icon: Gamepad2, color: 'text-blue-400' },
  { label: 'Total Won', value: '$890', icon: Trophy, color: 'text-amber-400' },
  { label: 'Win Rate', value: '34%', icon: TrendingUp, color: 'text-green-400' },
  { label: 'Referrals', value: '5', icon: Users, color: 'text-purple-400' },
];

const fadeUp = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.35 },
};

export default function PlayerDashboard({ onJoinGame }: PlayerDashboardProps) {
  const navigate = useNavigate();
  const joinGame = onJoinGame ?? ((gameId: string) => navigate(`/game/${gameId}`));
  const user = useAuthStore((s) => s.user);
  const balance = useWalletStore((s) => s.balance);

  const openGames = MOCK_GAMES.filter((g) => g.state === 'REGISTRATION_OPEN');
  const activePromotions = MOCK_PROMOTIONS.filter((p) => p.isActive);

  return (
    <div className="min-h-screen bg-slate-950 pb-24">
      <div className="px-4 pt-6">
        <motion.div {...fadeUp}>
          <p className="text-sm text-slate-400">{getTimeOfDayGreeting()},</p>
          <h1 className="text-2xl font-bold text-white">{user?.firstName}</h1>
        </motion.div>
      </div>

      <div className="px-4 mt-5">
        <motion.div
          {...fadeUp}
          transition={{ duration: 0.35, delay: 0.05 }}
          className="rounded-2xl bg-gradient-to-br from-purple-600 to-indigo-700 p-5 text-white shadow-lg shadow-purple-900/30"
        >
          <div className="flex items-center gap-2 text-purple-200 text-sm mb-1">
            <Wallet className="h-4 w-4" />
            <span>Wallet Balance</span>
          </div>
          <p className="text-3xl font-bold mb-4">{formatCurrency(balance)}</p>
          <div className="flex gap-3">
            <button
              onClick={() => navigate('/player/wallet')}
              className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-white/15 hover:bg-white/25 rounded-xl text-sm font-semibold transition-colors"
            >
              <Coins className="h-4 w-4" />
              Buy Coins
            </button>
            <button
              onClick={() => {
                toast.info('Withdrawal feature coming soon');
              }}
              className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-white/15 hover:bg-white/25 rounded-xl text-sm font-semibold transition-colors"
            >
              <ArrowUpRight className="h-4 w-4" />
              Withdraw
            </button>
          </div>
        </motion.div>
      </div>

      <div className="px-4 mt-5">
        <motion.div {...fadeUp} transition={{ duration: 0.35, delay: 0.1 }} className="grid grid-cols-3 gap-3">
          <button
            onClick={() => toast.info('Join a game below!')}
            className="flex flex-col items-center gap-2 py-3.5 bg-slate-900 border border-slate-800 rounded-xl hover:border-slate-700 transition-colors"
          >
            <div className="p-2 rounded-lg bg-blue-500/10">
              <Gamepad2 className="h-5 w-5 text-blue-400" />
            </div>
            <span className="text-xs font-medium text-slate-300">Join Game</span>
          </button>
          <button
            onClick={() => navigate('/player/wallet')}
            className="flex flex-col items-center gap-2 py-3.5 bg-slate-900 border border-slate-800 rounded-xl hover:border-slate-700 transition-colors"
          >
            <div className="p-2 rounded-lg bg-amber-500/10">
              <Coins className="h-5 w-5 text-amber-400" />
            </div>
            <span className="text-xs font-medium text-slate-300">Buy Coins</span>
          </button>
          <button
            onClick={() => navigate('/player/wallet')}
            className="flex flex-col items-center gap-2 py-3.5 bg-slate-900 border border-slate-800 rounded-xl hover:border-slate-700 transition-colors"
          >
            <div className="p-2 rounded-lg bg-green-500/10">
              <ArrowUpRight className="h-5 w-5 text-green-400" />
            </div>
            <span className="text-xs font-medium text-slate-300">Withdraw</span>
          </button>
        </motion.div>
      </div>

      <div className="px-4 mt-6">
        <motion.div {...fadeUp} transition={{ duration: 0.35, delay: 0.15 }} className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-bold text-white">Active Games</h2>
          <span className="text-xs text-slate-500">{openGames.length} available</span>
        </motion.div>
        <div className="space-y-3">
          {openGames.map((game, i) => (
            <motion.div
              key={game.id}
              {...fadeUp}
              transition={{ duration: 0.3, delay: 0.2 + i * 0.05 }}
              className="bg-slate-900 border border-slate-800 rounded-xl p-4 hover:border-slate-700 transition-colors"
            >
              <div className="flex items-start justify-between mb-2">
                <div>
                  <h3 className="text-white font-semibold">{game.roomName}</h3>
                  <p className="text-xs text-slate-500 mt-0.5">{game.winningPattern.replace('_', ' ')}</p>
                </div>
                <span className="text-xs px-2 py-1 bg-green-500/10 text-green-400 rounded-full font-medium">
                  Open
                </span>
              </div>
              <div className="flex items-center gap-4 text-xs text-slate-400 mb-3">
                <span className="flex items-center gap-1">
                  <Coins className="h-3.5 w-3.5" />
                  Entry: {formatCurrency(game.betAmount)}
                </span>
                <span className="flex items-center gap-1">
                  <Users className="h-3.5 w-3.5" />
                  {game.registeredCount}/{game.maxPlayers}
                </span>
                <span className="flex items-center gap-1">
                  <Trophy className="h-3.5 w-3.5" />
                  {formatCurrency(game.prizePool)}
                </span>
              </div>
              <button
                onClick={() => joinGame(game.id)}
                className="w-full py-2.5 bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-400 hover:to-orange-400 text-black text-sm font-bold rounded-xl transition-all"
              >
                Join Game
              </button>
            </motion.div>
          ))}
          {openGames.length === 0 && (
            <p className="text-center text-slate-500 py-8 text-sm">No active games right now</p>
          )}
        </div>
      </div>

      <div className="px-4 mt-6">
        <motion.div {...fadeUp} transition={{ duration: 0.35, delay: 0.25 }}>
          <h2 className="text-lg font-bold text-white mb-3">Your Stats</h2>
          <div className="grid grid-cols-2 gap-3">
            {STATS.map((stat) => (
              <div
                key={stat.label}
                className="bg-slate-900 border border-slate-800 rounded-xl p-4"
              >
                <stat.icon className={cn('h-5 w-5 mb-2', stat.color)} />
                <p className="text-xl font-bold text-white">{stat.value}</p>
                <p className="text-xs text-slate-500 mt-0.5">{stat.label}</p>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {activePromotions.length > 0 && (
        <div className="px-4 mt-6">
          <motion.div {...fadeUp} transition={{ duration: 0.35, delay: 0.3 }}>
            <h2 className="text-lg font-bold text-white mb-3">Promotions</h2>
            <div className="space-y-3">
              {activePromotions.map((promo) => (
                <div
                  key={promo.id}
                  className="bg-gradient-to-r from-amber-500/10 to-orange-500/10 border border-amber-500/20 rounded-xl p-4"
                >
                  <div className="flex items-start gap-3">
                    <div className="p-2 rounded-lg bg-amber-500/20 shrink-0">
                      <Sparkles className="h-5 w-5 text-amber-400" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-white font-semibold text-sm">{promo.title}</h3>
                      <p className="text-xs text-slate-400 mt-0.5 line-clamp-2">{promo.description}</p>
                    </div>
                    <ChevronRight className="h-4 w-4 text-slate-500 shrink-0 mt-1" />
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      )}

      <div className="px-4 mt-8">
        <motion.div {...fadeUp} transition={{ duration: 0.35, delay: 0.35 }}>
          <button
            onClick={() => navigate('/player/referrals')}
            className="w-full flex items-center gap-3 bg-slate-900 border border-slate-800 rounded-xl p-4 hover:border-purple-500/30 transition-colors"
          >
            <div className="p-2 rounded-lg bg-purple-500/10">
              <Star className="h-5 w-5 text-purple-400" />
            </div>
            <div className="flex-1 text-left">
              <p className="text-white font-semibold text-sm">Refer Friends</p>
              <p className="text-xs text-slate-500">Earn rewards for every referral</p>
            </div>
            <ArrowDownLeft className="h-4 w-4 text-slate-500 rotate-[-135deg]" />
          </button>
        </motion.div>
      </div>
    </div>
  );
}
