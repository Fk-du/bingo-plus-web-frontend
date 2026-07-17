import { useState, useMemo, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Search, Filter, Users, Trophy, Clock, ChevronDown, ArrowUpDown } from 'lucide-react';
import { MOCK_ROOMS } from '@/lib/mockData';
import { formatCurrency, getBingoLetter } from '@/lib/utils';
import type { BingoRoom, GameRoomStatus, GameType, WinningPattern } from '@/types';

interface GameRoomBrowserProps {
  onJoinRoom: (roomId: string) => void;
}

type SortKey = 'prizePool' | 'entryFee' | 'scheduledStart';

function StatusBadge({ status }: { status: GameRoomStatus }) {
  const configs: Record<GameRoomStatus, { label: string; className: string }> = {
    REGISTRATION_OPEN: { label: 'Open', className: 'bg-green-500/20 text-green-400 border border-green-500/30' },
    IN_PROGRESS: { label: 'In Progress', className: 'bg-amber-500/20 text-amber-400 border border-amber-500/30 animate-pulse' },
    UPCOMING: { label: 'Upcoming', className: 'bg-blue-500/20 text-blue-400 border border-blue-500/30' },
    FINISHED: { label: 'Finished', className: 'bg-slate-500/20 text-slate-400 border border-slate-500/30' },
  };
  const cfg = configs[status];
  return (
    <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${cfg.className}`}>
      {cfg.label}
    </span>
  );
}

function GameTypeBadge({ type }: { type: GameType }) {
  return (
    <span className="px-2 py-0.5 rounded text-xs font-medium bg-purple-500/20 text-purple-400 border border-purple-500/30">
      {type === '75_BALL' ? '75-Ball' : '90-Ball'}
    </span>
  );
}

function PatternTags({ patterns }: { patterns: WinningPattern[] }) {
  return (
    <div className="flex flex-wrap gap-1 mt-2">
      {patterns.map((p) => (
        <span key={p} className="px-1.5 py-0.5 rounded bg-slate-700/50 text-slate-300 text-[10px] font-medium">
          {p.replace('_', ' ')}
        </span>
      ))}
    </div>
  );
}

function CountdownTimer({ target }: { target: string }) {
  const [timeLeft, setTimeLeft] = useState('');

  useEffect(() => {
    const update = () => {
      const diff = new Date(target).getTime() - Date.now();
      if (diff <= 0) { setTimeLeft('Starting...'); return; }
      const h = Math.floor(diff / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      setTimeLeft(`${h}h ${m.toString().padStart(2, '0')}m`);
    };
    update();
    const id = setInterval(update, 30000);
    return () => clearInterval(id);
  }, [target]);

  return <span className="text-blue-400 text-sm font-medium">{timeLeft}</span>;
}

export default function GameRoomBrowser({ onJoinRoom }: GameRoomBrowserProps) {
  const [search, setSearch] = useState('');
  const [gameTypeFilter, setGameTypeFilter] = useState<'ALL' | GameType>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | GameRoomStatus>('ALL');
  const [feeRange, setFeeRange] = useState<'ALL' | 'LOW' | 'MEDIUM' | 'HIGH'>('ALL');
  const [sortBy, setSortBy] = useState<SortKey>('prizePool');
  const [sortAsc, setSortAsc] = useState(false);

  const filtered = useMemo(() => {
    let rooms = [...MOCK_ROOMS];

    if (search) {
      const q = search.toLowerCase();
      rooms = rooms.filter(r => r.name.toLowerCase().includes(q) || r.description.toLowerCase().includes(q));
    }
    if (gameTypeFilter !== 'ALL') {
      rooms = rooms.filter(r => r.gameType === gameTypeFilter);
    }
    if (statusFilter !== 'ALL') {
      rooms = rooms.filter(r => r.status === statusFilter);
    }
    if (feeRange !== 'ALL') {
      rooms = rooms.filter(r => {
        if (feeRange === 'LOW') return r.entryFee <= 25;
        if (feeRange === 'MEDIUM') return r.entryFee > 25 && r.entryFee <= 100;
        return r.entryFee > 100;
      });
    }

    rooms.sort((a, b) => {
      const mul = sortAsc ? 1 : -1;
      if (sortBy === 'prizePool') return (a.prizePool - b.prizePool) * mul;
      if (sortBy === 'entryFee') return (a.entryFee - b.entryFee) * mul;
      return (new Date(a.scheduledStart).getTime() - new Date(b.scheduledStart).getTime()) * mul;
    });

    return rooms;
  }, [search, gameTypeFilter, statusFilter, feeRange, sortBy, sortAsc]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 p-4 md:p-6">
      <div className="max-w-6xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl md:text-3xl font-bold text-white mb-1">Game Rooms</h1>
          <p className="text-slate-400 text-sm">Find and join a bingo room</p>
        </div>

        <div className="bg-slate-900/60 backdrop-blur-sm rounded-xl border border-slate-700/50 p-4 mb-6">
          <div className="flex flex-col md:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search rooms..."
                className="w-full pl-9 pr-4 py-2 bg-slate-800/80 border border-slate-600/50 rounded-lg text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
              />
            </div>
            <div className="flex gap-2 flex-wrap">
              <select
                value={gameTypeFilter}
                onChange={(e) => setGameTypeFilter(e.target.value as typeof gameTypeFilter)}
                className="px-3 py-2 bg-slate-800/80 border border-slate-600/50 rounded-lg text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
              >
                <option value="ALL">All Types</option>
                <option value="75_BALL">75 Ball</option>
                <option value="90_BALL">90 Ball</option>
              </select>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
                className="px-3 py-2 bg-slate-800/80 border border-slate-600/50 rounded-lg text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
              >
                <option value="ALL">All Status</option>
                <option value="REGISTRATION_OPEN">Open</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="UPCOMING">Upcoming</option>
                <option value="FINISHED">Finished</option>
              </select>
              <select
                value={feeRange}
                onChange={(e) => setFeeRange(e.target.value as typeof feeRange)}
                className="px-3 py-2 bg-slate-800/80 border border-slate-600/50 rounded-lg text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
              >
                <option value="ALL">All Fees</option>
                <option value="LOW">Low (≤$25)</option>
                <option value="MEDIUM">Medium ($26-$100)</option>
                <option value="HIGH">High (&gt;$100)</option>
              </select>
              <button
                onClick={() => {
                  if (sortBy === 'prizePool') setSortAsc(!sortAsc);
                  else { setSortBy('prizePool'); setSortAsc(false); }
                }}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm border transition-colors ${
                  sortBy === 'prizePool' ? 'bg-indigo-500/20 border-indigo-500/40 text-indigo-300' : 'bg-slate-800/80 border-slate-600/50 text-slate-400 hover:text-white'
                }`}
              >
                <ArrowUpDown className="size-3.5" />
                Prize
              </button>
              <button
                onClick={() => {
                  if (sortBy === 'entryFee') setSortAsc(!sortAsc);
                  else { setSortBy('entryFee'); setSortAsc(false); }
                }}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm border transition-colors ${
                  sortBy === 'entryFee' ? 'bg-indigo-500/20 border-indigo-500/40 text-indigo-300' : 'bg-slate-800/80 border-slate-600/50 text-slate-400 hover:text-white'
                }`}
              >
                <ArrowUpDown className="size-3.5" />
                Fee
              </button>
              <button
                onClick={() => {
                  if (sortBy === 'scheduledStart') setSortAsc(!sortAsc);
                  else { setSortBy('scheduledStart'); setSortAsc(true); }
                }}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm border transition-colors ${
                  sortBy === 'scheduledStart' ? 'bg-indigo-500/20 border-indigo-500/40 text-indigo-300' : 'bg-slate-800/80 border border-slate-600/50 text-slate-400 hover:text-white'
                }`}
              >
                <Clock className="size-3.5" />
                Time
              </button>
            </div>
          </div>
        </div>

        {filtered.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-20"
          >
            <Filter className="size-12 text-slate-600 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-slate-400 mb-2">No rooms found</h3>
            <p className="text-slate-500 text-sm">Try adjusting your filters or search terms</p>
          </motion.div>
        ) : (
          <motion.div
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
            initial="hidden"
            animate="visible"
            variants={{
              hidden: {},
              visible: { transition: { staggerChildren: 0.08 } },
            }}
          >
            {filtered.map((room) => (
              <RoomCard key={room.id} room={room} onJoin={onJoinRoom} />
            ))}
          </motion.div>
        )}
      </div>
    </div>
  );
}

function RoomCard({ room, onJoin }: { room: BingoRoom; onJoin: (id: string) => void }) {
  const isUpcoming = room.status === 'UPCOMING';
  const isOpen = room.status === 'REGISTRATION_OPEN';
  const isInProgress = room.status === 'IN_PROGRESS';

  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 24 },
        visible: { opacity: 1, y: 0 },
      }}
      whileHover={{ y: -2, transition: { duration: 0.2 } }}
      className={`relative bg-slate-900/80 backdrop-blur-sm rounded-xl border p-5 transition-colors ${
        isInProgress ? 'border-amber-500/40' : isOpen ? 'border-green-500/30' : 'border-slate-700/50'
      }`}
    >
      {isInProgress && (
        <div className="absolute top-3 right-3">
          <span className="flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-amber-500" />
          </span>
        </div>
      )}

      <div className="flex items-start justify-between mb-3">
        <div className="flex-1 min-w-0">
          <h3 className="text-white font-semibold text-base truncate">{room.name}</h3>
          <p className="text-slate-400 text-xs mt-0.5 line-clamp-2">{room.description}</p>
        </div>
      </div>

      <div className="flex items-center gap-2 mb-3">
        <StatusBadge status={room.status} />
        <GameTypeBadge type={room.gameType} />
      </div>

      <div className="grid grid-cols-2 gap-3 mb-3">
        <div className="bg-slate-800/60 rounded-lg p-2.5 text-center">
          <p className="text-[10px] text-slate-500 uppercase tracking-wider mb-0.5">Entry Fee</p>
          <p className="text-xl font-bold text-white">{formatCurrency(room.entryFee)}</p>
        </div>
        <div className="bg-slate-800/60 rounded-lg p-2.5 text-center">
          <p className="text-[10px] text-slate-500 uppercase tracking-wider mb-0.5">Prize Pool</p>
          <p className="text-xl font-bold text-amber-400">{formatCurrency(room.prizePool)}</p>
        </div>
      </div>

      <div className="flex items-center justify-between text-xs text-slate-400 mb-3">
        <span className="flex items-center gap-1">
          <Users className="size-3.5" />
          {Math.floor(room.maxPlayers * 0.4 + Math.random() * room.maxPlayers * 0.3)}/{room.maxPlayers}
        </span>
        <span className="flex items-center gap-1">
          <Trophy className="size-3.5" />
          Max {room.maxCardsPerPlayer} cards
        </span>
      </div>

      <PatternTags patterns={room.winningPatterns} />

      <div className="mt-4 pt-3 border-t border-slate-700/50 flex items-center justify-between">
        {isUpcoming && (
          <div className="flex items-center gap-1.5">
            <Clock className="size-3.5 text-blue-400" />
            <CountdownTimer target={room.scheduledStart} />
          </div>
        )}
        {isOpen && (
          <div className="text-xs text-slate-500">
            Starts {new Date(room.scheduledStart).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </div>
        )}
        {isInProgress && (
          <div className="flex items-center gap-1.5 text-amber-400 text-xs font-medium">
            <span className="animate-pulse">●</span>
            Game in progress
          </div>
        )}
        {room.status === 'FINISHED' && (
          <div className="text-xs text-slate-500">Game ended</div>
        )}

        {isOpen && (
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => onJoin(room.id)}
            className="px-4 py-1.5 bg-gradient-to-r from-green-500 to-emerald-600 text-white text-sm font-semibold rounded-lg hover:from-green-600 hover:to-emerald-700 transition-all shadow-lg shadow-green-500/20"
          >
            Join
          </motion.button>
        )}
        {isInProgress && (
          <span className="px-4 py-1.5 bg-amber-500/20 text-amber-400 text-sm font-semibold rounded-lg border border-amber-500/30 animate-pulse">
            In Progress
          </span>
        )}
        {isUpcoming && (
          <span className="px-4 py-1.5 bg-blue-500/20 text-blue-400 text-sm font-semibold rounded-lg border border-blue-500/30">
            Coming Soon
          </span>
        )}
      </div>
    </motion.div>
  );
}
