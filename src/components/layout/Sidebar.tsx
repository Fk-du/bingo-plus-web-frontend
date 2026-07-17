import { NavLink } from 'react-router-dom';
import {
  Trophy,
  LayoutDashboard,
  Wallet,
  ArrowLeftRight,
  UserPlus,
  UserCog,
  Users,
  Coins,
  Gamepad2,
  ClipboardList,
  Settings,
  LogOut,
  X,
} from 'lucide-react';
import { useAuthStore } from '@/stores/authStore';
import { cn } from '@/lib/utils';
import type { UserRole } from '@/types';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

interface NavItem {
  to: string;
  label: string;
  icon: React.ElementType;
}

const NAV_ITEMS: Record<UserRole, NavItem[]> = {
  PLAYER: [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/wallet', label: 'Wallet', icon: Wallet },
    { to: '/transactions', label: 'Transactions', icon: ArrowLeftRight },
    { to: '/referrals', label: 'Referrals', icon: UserPlus },
    { to: '/profile', label: 'Profile', icon: UserCog },
  ],
  AGENT: [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/players', label: 'Players', icon: Users },
    { to: '/coin-requests', label: 'Coin Requests', icon: Coins },
    { to: '/games', label: 'Games', icon: Gamepad2 },
    { to: '/profile', label: 'Profile', icon: UserCog },
  ],
  SUPER_ADMIN: [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/agents', label: 'Agents', icon: Users },
    { to: '/players', label: 'Players', icon: UserCog },
    { to: '/games', label: 'Games', icon: Gamepad2 },
    { to: '/rooms', label: 'Rooms', icon: ClipboardList },
    { to: '/reports', label: 'Reports', icon: ArrowLeftRight },
    { to: '/settings', label: 'Settings', icon: Settings },
  ],
};

function SidebarContent({ onClose }: { onClose: () => void }) {
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const items = NAV_ITEMS[user?.role ?? 'PLAYER'];

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between px-5 py-5">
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
        <button
          onClick={onClose}
          className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors md:hidden"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1">
        {items.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            onClick={onClose}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all',
                isActive
                  ? 'bg-slate-800 text-white'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
              )
            }
          >
            <item.icon className="w-5 h-5" />
            {item.label}
          </NavLink>
        ))}
      </nav>

      <div className="px-3 pb-4">
        <button
          onClick={() => {
            logout();
            onClose();
          }}
          className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-sm font-medium text-red-400 hover:bg-red-500/10 border border-red-500/20 transition-all"
        >
          <LogOut className="w-5 h-5" />
          Logout
        </button>
      </div>
    </div>
  );
}

export default function Sidebar({ isOpen, onClose }: SidebarProps) {
  return (
    <>
      <aside className="hidden md:flex fixed inset-y-0 left-0 z-30 w-64 bg-slate-900 border-r border-slate-800 flex-col">
        <SidebarContent onClose={() => {}} />
      </aside>

      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 md:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 w-64 bg-slate-900 border-r border-slate-800 flex flex-col transition-transform duration-300 md:hidden',
          isOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <SidebarContent onClose={onClose} />
      </aside>
    </>
  );
}
