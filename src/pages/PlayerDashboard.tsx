import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Wallet, Plus, Play, History, Users, ArrowRight, Star } from 'lucide-react';
import { User, Game } from '../types';
import { MOCK_GAMES } from '../lib/mockData';
import { toast } from 'sonner';

interface PlayerDashboardProps {
  user: User;
  onJoinGame: (gameId: string) => void;
}

const PlayerDashboard: React.FC<PlayerDashboardProps> = ({ user, onJoinGame }) => {
  const [showBuyCoins, setShowBuyCoins] = useState(false);

  const handleJoin = (game: Game) => {
    if (user.balance < game.betAmount) {
      toast.error('Insufficient balance! Please top up.');
      return;
    }
    onJoinGame(game.id);
  };

  return (
    <div className="space-y-6 pb-24">
      {/* Wallet Card */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden bg-gradient-to-br from-purple-600 to-indigo-700 rounded-3xl p-6 shadow-2xl shadow-purple-500/20"
      >
        <div className="absolute top-0 right-0 p-4 opacity-10">
          <Wallet className="w-32 h-32 rotate-12" />
        </div>
        <div className="relative z-10">
          <p className="text-purple-200 text-sm font-medium mb-1">Available Balance</p>
          <div className="flex items-baseline gap-2 mb-6">
            <span className="text-4xl font-bold">${user.balance.toLocaleString()}</span>
            <span className="text-purple-200 text-lg">coins</span>
          </div>
          <div className="flex gap-3">
            <button 
              onClick={() => setShowBuyCoins(true)}
              className="flex-1 bg-white text-purple-700 font-bold py-3 rounded-2xl flex items-center justify-center gap-2 hover:bg-purple-50 transition-colors shadow-lg"
            >
              <Plus className="w-5 h-5" />
              Buy Coins
            </button>
            <button className="flex-1 bg-purple-500/30 text-white font-bold py-3 rounded-2xl border border-purple-400/30 backdrop-blur-sm hover:bg-purple-500/40 transition-colors">
              Withdraw
            </button>
          </div>
        </div>
      </motion.div>

      {/* Active Games Section */}
      <section className="space-y-4">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <Play className="w-5 h-5 text-purple-400" />
            Active Games
          </h2>
          <button className="text-sm text-purple-400 font-medium hover:text-purple-300">View All</button>
        </div>

        <div className="grid gap-4">
          {MOCK_GAMES.filter(g => g.state === 'REGISTRATION_OPEN').map((game, idx) => (
            <motion.div
              key={game.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.1 }}
              className="bg-slate-900 border border-slate-800 rounded-2xl p-4 hover:border-purple-500/50 transition-all group"
            >
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="font-bold text-lg text-slate-100 mb-1">Friday Night Bingo</h3>
                  <div className="flex items-center gap-3 text-xs text-slate-400">
                    <span className="flex items-center gap-1 bg-slate-800 px-2 py-1 rounded-md">
                      <Users className="w-3 h-3" />
                      {game.registeredCount}/{game.maxPlayers}
                    </span>
                    <span className="flex items-center gap-1 bg-slate-800 px-2 py-1 rounded-md">
                      <Star className="w-3 h-3 text-amber-500" />
                      {game.winningPattern.replace('_', ' ')}
                    </span>
                  </div>
                </div>
                <div className="bg-purple-500/10 text-purple-400 px-3 py-1 rounded-full text-xs font-bold border border-purple-500/20">
                  Open
                </div>
              </div>

              <div className="flex items-center justify-between gap-4">
                <div className="flex flex-col">
                  <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Entry Fee</span>
                  <span className="text-xl font-bold text-amber-500">${game.betAmount}</span>
                </div>
                <button 
                  onClick={() => handleJoin(game)}
                  className="bg-slate-800 group-hover:bg-purple-600 px-6 py-2.5 rounded-xl font-bold transition-all flex items-center gap-2"
                >
                  Join Game
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Stats/Referral Row */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl">
          <History className="w-6 h-6 text-indigo-400 mb-2" />
          <p className="text-2xl font-bold">12</p>
          <p className="text-xs text-slate-500 font-medium">Games Played</p>
        </div>
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl">
          <Users className="w-6 h-6 text-purple-400 mb-2" />
          <p className="text-2xl font-bold">5</p>
          <p className="text-xs text-slate-500 font-medium">Referrals</p>
        </div>
      </div>

      {/* Buy Coins Modal Mock */}
      {showBuyCoins && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-slate-900 w-full max-w-sm rounded-3xl p-6 border border-slate-800"
          >
            <h3 className="text-xl font-bold mb-4">Top Up Coins</h3>
            <p className="text-slate-400 text-sm mb-6">Send USDT/TON to the agent's wallet and upload a screenshot of the transaction.</p>
            
            <div className="space-y-4 mb-6">
              <div className="bg-slate-800 p-3 rounded-xl border border-slate-700">
                <p className="text-[10px] text-slate-500 uppercase font-bold">Wallet Address</p>
                <p className="font-mono text-sm break-all">EQC_tH6B0B...fX9Y2p</p>
              </div>
              <div className="border-2 border-dashed border-slate-700 rounded-2xl p-8 flex flex-col items-center justify-center gap-2 cursor-pointer hover:bg-slate-800/50 transition-colors">
                <Plus className="w-8 h-8 text-slate-500" />
                <span className="text-sm text-slate-400">Upload Screenshot</span>
              </div>
            </div>

            <div className="flex gap-3">
              <button 
                onClick={() => setShowBuyCoins(false)}
                className="flex-1 bg-slate-800 py-3 rounded-xl font-bold"
              >
                Cancel
              </button>
              <button 
                onClick={() => {
                  toast.success('Request submitted for agent approval!');
                  setShowBuyCoins(false);
                }}
                className="flex-1 bg-purple-600 py-3 rounded-xl font-bold"
              >
                Submit
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default PlayerDashboard;