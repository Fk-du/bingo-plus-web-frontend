import { Trophy, Wallet, Bell, Menu } from 'lucide-react';
import { useAuthStore } from '@/stores/authStore';
import { useNotificationStore } from '@/stores/notificationStore';
import { cn } from '@/lib/utils';

interface HeaderProps {
  onMenuToggle: () => void;
}

export default function Header({ onMenuToggle }: HeaderProps) {
  const user = useAuthStore((s) => s.user);
  const getUnreadCount = useNotificationStore((s) => s.getUnreadCount);
  const unreadCount = getUnreadCount();

  return (
    <header className="sticky top-0 z-50 bg-slate-900/80 backdrop-blur-md border-b border-slate-800 px-4 py-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 bg-gradient-to-br from-purple-600 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-purple-500/20">
            <Trophy className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold leading-none bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
              BingoPlus
            </h1>
            {user && (
              <p className="text-[10px] text-purple-400 font-medium tracking-wider uppercase">
                {user.role.replace('_', ' ')}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-slate-800 rounded-full border border-slate-700">
            <Wallet className="w-4 h-4 text-amber-400" />
            <span className="text-sm font-semibold">
              ${user?.balance.toLocaleString() ?? '0'}
            </span>
          </div>

          <button className="relative p-2 bg-slate-800 rounded-lg border border-slate-700 hover:bg-slate-700 transition-colors">
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <span
                className={cn(
                  'absolute -top-1 -right-1 min-w-[18px] h-[18px] flex items-center justify-center',
                  'bg-red-500 text-white text-[10px] font-bold rounded-full px-1'
                )}
              >
                {unreadCount > 99 ? '99+' : unreadCount}
              </span>
            )}
          </button>

          <button
            onClick={onMenuToggle}
            className="p-2 bg-slate-800 rounded-lg border border-slate-700 hover:bg-slate-700 transition-colors"
          >
            <Menu className="w-5 h-5" />
          </button>
        </div>
      </div>
    </header>
  );
}
