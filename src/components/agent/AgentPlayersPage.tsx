import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  UserPlus,
  ChevronDown,
  Mail,
  Phone,
  User,
  X,
  Users,
  ArrowUpDown,
} from 'lucide-react';
import { toast } from 'sonner';
import { useAuthStore } from '@/stores/authStore';
import { MOCK_USERS } from '@/lib/mockData';
import { registerSchema } from '@/lib/validators';
import { cn, formatCurrency, timeAgo, generateId } from '@/lib/utils';
import { STATUS_CONFIG } from '@/lib/constants';
import type { User as UserType } from '@/types';

type SortOption = 'name' | 'balance' | 'lastActive';
const sortLabels: Record<SortOption, string> = {
  name: 'Name',
  balance: 'Balance',
  lastActive: 'Last Active',
};

export default function AgentPlayersPage() {
  const user = useAuthStore((s) => s.user);
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState<SortOption>('lastActive');
  const [showSortMenu, setShowSortMenu] = useState(false);
  const [showRegisterForm, setShowRegisterForm] = useState(false);
  const [localPlayers, setLocalPlayers] = useState<UserType[]>([]);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(registerSchema.pick({
      firstName: true,
      lastName: true,
      email: true,
      username: true,
      phone: true,
      password: true,
      confirmPassword: true,
      acceptTerms: true,
    })),
  });

  const allPlayers = [
    ...MOCK_USERS.filter((u) => u.role === 'PLAYER' && u.agentId === user?.id),
    ...localPlayers.filter((u) => u.agentId === user?.id),
  ];

  const filtered = allPlayers
    .filter((p) =>
      `${p.firstName} ${p.lastName} ${p.username} ${p.email}`
        .toLowerCase()
        .includes(search.toLowerCase())
    )
    .sort((a, b) => {
      if (sort === 'name') return `${a.firstName}${a.lastName}`.localeCompare(`${b.firstName}${b.lastName}`);
      if (sort === 'balance') return b.balance - a.balance;
      return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
    });

  const onSubmit = (data: Record<string, unknown>) => {
    const newPlayer: UserType = {
      id: generateId(),
      email: data.email as string,
      phone: data.phone as string | undefined,
      username: data.username as string,
      firstName: data.firstName as string,
      lastName: data.lastName as string,
      role: 'PLAYER',
      agentId: user?.id,
      balance: 100,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      isVerified: false,
      referralCode: generateId().slice(0, 8).toUpperCase(),
    };
    setLocalPlayers((prev) => [newPlayer, ...prev]);
    toast.success(`Player ${newPlayer.firstName} registered successfully`);
    reset();
    setShowRegisterForm(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-950 via-gray-900 to-gray-950 pb-24">
      <div className="p-4 space-y-4">
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search players..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-3 rounded-xl bg-gray-800/50 border border-gray-700/50 text-white text-sm placeholder-gray-500 focus:outline-none focus:border-violet-500/50 transition-colors"
            />
          </div>
          <div className="relative">
            <button
              onClick={() => setShowSortMenu(!showSortMenu)}
              className="flex items-center gap-1.5 px-3 py-3 rounded-xl bg-gray-800/50 border border-gray-700/50 text-gray-300 text-sm hover:border-violet-500/30 transition-colors"
            >
              <ArrowUpDown className="w-4 h-4" />
              <ChevronDown className={cn('w-3 h-3 transition-transform', showSortMenu && 'rotate-180')} />
            </button>
            <AnimatePresence>
              {showSortMenu && (
                <motion.div
                  initial={{ opacity: 0, y: -5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -5 }}
                  className="absolute right-0 top-full mt-1 z-30 w-36 bg-gray-800 border border-gray-700/50 rounded-xl overflow-hidden shadow-xl"
                >
                  {(Object.keys(sortLabels) as SortOption[]).map((opt) => (
                    <button
                      key={opt}
                      onClick={() => {
                        setSort(opt);
                        setShowSortMenu(false);
                      }}
                      className={cn(
                        'w-full px-3 py-2.5 text-left text-sm transition-colors',
                        sort === opt
                          ? 'bg-violet-600/20 text-violet-300'
                          : 'text-gray-300 hover:bg-gray-700/50'
                      )}
                    >
                      {sortLabels[opt]}
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        <button
          onClick={() => setShowRegisterForm(!showRegisterForm)}
          className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-sm font-medium transition-colors"
        >
          <UserPlus className="w-4 h-4" />
          Register New Player
        </button>

        <AnimatePresence>
          {showRegisterForm && (
            <motion.form
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              onSubmit={handleSubmit(onSubmit)}
              className="overflow-hidden space-y-3"
            >
              <div className="rounded-xl bg-gray-800/50 border border-gray-700/50 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-medium text-white">New Player</h3>
                  <button
                    type="button"
                    onClick={() => {
                      setShowRegisterForm(false);
                      reset();
                    }}
                    className="text-gray-400 hover:text-gray-200"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
                      <input
                        {...register('firstName')}
                        placeholder="First name"
                        className="w-full pl-9 pr-3 py-2.5 rounded-lg bg-gray-900/50 border border-gray-700/50 text-white text-sm placeholder-gray-500 focus:outline-none focus:border-violet-500/50 transition-colors"
                      />
                    </div>
                    {errors.firstName && (
                      <p className="text-[11px] text-red-400 mt-1">{errors.firstName.message}</p>
                    )}
                  </div>
                  <div>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
                      <input
                        {...register('lastName')}
                        placeholder="Last name"
                        className="w-full pl-9 pr-3 py-2.5 rounded-lg bg-gray-900/50 border border-gray-700/50 text-white text-sm placeholder-gray-500 focus:outline-none focus:border-violet-500/50 transition-colors"
                      />
                    </div>
                    {errors.lastName && (
                      <p className="text-[11px] text-red-400 mt-1">{errors.lastName.message}</p>
                    )}
                  </div>
                </div>
                <div>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
                    <input
                      {...register('email')}
                      type="email"
                      placeholder="Email"
                      className="w-full pl-9 pr-3 py-2.5 rounded-lg bg-gray-900/50 border border-gray-700/50 text-white text-sm placeholder-gray-500 focus:outline-none focus:border-violet-500/50 transition-colors"
                    />
                  </div>
                  {errors.email && (
                    <p className="text-[11px] text-red-400 mt-1">{errors.email.message}</p>
                  )}
                </div>
                <div>
                  <input
                    {...register('username')}
                    placeholder="Username"
                    className="w-full px-3 py-2.5 rounded-lg bg-gray-900/50 border border-gray-700/50 text-white text-sm placeholder-gray-500 focus:outline-none focus:border-violet-500/50 transition-colors"
                  />
                  {errors.username && (
                    <p className="text-[11px] text-red-400 mt-1">{errors.username.message}</p>
                  )}
                </div>
                <div>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
                    <input
                      {...register('phone')}
                      placeholder="Phone (optional)"
                      className="w-full pl-9 pr-3 py-2.5 rounded-lg bg-gray-900/50 border border-gray-700/50 text-white text-sm placeholder-gray-500 focus:outline-none focus:border-violet-500/50 transition-colors"
                    />
                  </div>
                </div>
                <div>
                  <input
                    {...register('password')}
                    type="password"
                    placeholder="Password"
                    className="w-full px-3 py-2.5 rounded-lg bg-gray-900/50 border border-gray-700/50 text-white text-sm placeholder-gray-500 focus:outline-none focus:border-violet-500/50 transition-colors"
                  />
                  {errors.password && (
                    <p className="text-[11px] text-red-400 mt-1">{errors.password.message}</p>
                  )}
                </div>
                <div>
                  <input
                    {...register('confirmPassword')}
                    type="password"
                    placeholder="Confirm password"
                    className="w-full px-3 py-2.5 rounded-lg bg-gray-900/50 border border-gray-700/50 text-white text-sm placeholder-gray-500 focus:outline-none focus:border-violet-500/50 transition-colors"
                  />
                  {errors.confirmPassword && (
                    <p className="text-[11px] text-red-400 mt-1">{errors.confirmPassword.message}</p>
                  )}
                </div>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    {...register('acceptTerms')}
                    className="w-4 h-4 rounded border-gray-600 bg-gray-800 text-violet-500 focus:ring-violet-500"
                  />
                  <span className="text-xs text-gray-400">I accept the terms and conditions</span>
                </label>
                {errors.acceptTerms && (
                  <p className="text-[11px] text-red-400">{errors.acceptTerms.message}</p>
                )}
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-sm font-medium disabled:opacity-50 transition-colors"
                >
                  Register Player
                </button>
              </div>
            </motion.form>
          )}
        </AnimatePresence>

        <div className="space-y-2">
          {filtered.map((player) => {
            const statusCfg = STATUS_CONFIG[player.isVerified ? 'ACTIVE' : 'PENDING'];
            return (
              <motion.div
                key={player.id}
                layout
                className="flex items-center gap-3 p-3 rounded-xl bg-gray-800/50 border border-gray-700/50"
              >
                <img
                  src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${player.username}`}
                  alt={player.username}
                  className="w-11 h-11 rounded-full bg-gray-700"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-medium text-white truncate">
                      {player.firstName} {player.lastName}
                    </p>
                    <span
                      className={cn(
                        'text-[9px] font-medium px-1.5 py-0.5 rounded-md border',
                        statusCfg?.className
                      )}
                    >
                      {statusCfg?.label}
                    </span>
                  </div>
                  <p className="text-xs text-gray-400 truncate">{player.email}</p>
                  <p className="text-[11px] text-gray-500 mt-0.5">
                    Active {timeAgo(player.updatedAt)}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold text-white">
                    {formatCurrency(player.balance)}
                  </p>
                </div>
              </motion.div>
            );
          })}
          {filtered.length === 0 && (
            <div className="text-center py-16">
              <Users className="w-12 h-12 text-gray-600 mx-auto mb-3" />
              <p className="text-sm text-gray-400">No players found</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
