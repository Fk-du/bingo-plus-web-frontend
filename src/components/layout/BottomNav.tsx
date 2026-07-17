import {
  LayoutDashboard,
  TrendingUp,
  CirclePlay,
  Wallet,
  Settings,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface BottomNavProps {
  activeView: string;
  onNavigate: (view: string) => void;
}

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Home', icon: LayoutDashboard },
  { id: 'transactions', label: 'History', icon: TrendingUp },
  { id: 'play', label: 'Play', icon: CirclePlay, isCenter: true },
  { id: 'wallet', label: 'Wallet', icon: Wallet },
  { id: 'menu', label: 'Menu', icon: Settings },
] as const;

export default function BottomNav({ activeView, onNavigate }: BottomNavProps) {
  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-slate-900/90 backdrop-blur-lg border-t border-slate-800 flex justify-around items-end py-2 px-4 z-40 md:hidden">
      {NAV_ITEMS.map((item) => {
        if (item.isCenter) {
          return (
            <div key={item.id} className="relative -top-5">
              <button
                onClick={() => onNavigate(item.id)}
                className="w-14 h-14 bg-gradient-to-br from-purple-600 to-indigo-600 rounded-full flex items-center justify-center shadow-xl shadow-purple-600/40 border-4 border-slate-950 text-white active:scale-90 transition-transform"
              >
                <item.icon className="w-8 h-8" />
              </button>
            </div>
          );
        }

        const isActive = activeView === item.id;

        return (
          <button
            key={item.id}
            onClick={() => onNavigate(item.id)}
            className={cn(
              'flex flex-col items-center gap-1 transition-all pb-1',
              isActive ? 'text-purple-400' : 'text-slate-500'
            )}
          >
            <item.icon className="w-6 h-6" />
            <span className="text-[10px] font-medium uppercase tracking-tighter">
              {item.label}
            </span>
          </button>
        );
      })}
    </nav>
  );
}
