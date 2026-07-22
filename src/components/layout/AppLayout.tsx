import { useEffect } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import Header from '@/components/layout/Header';
import BottomNav from '@/components/layout/BottomNav';
import Sidebar from '@/components/layout/Sidebar';
import { useUIStore } from '@/stores/uiStore';
import { useAuthStore } from '@/stores/authStore';

const PLAYER_NAV_MAP: Record<string, string> = {
  dashboard: '/player',
  transactions: '/player/transactions',
  play: '/game/rooms',
  wallet: '/player/wallet',
  menu: '/player/profile',
};

const ROLE_ROOTS: Record<string, string> = {
  PLAYER: '/player',
  AGENT: '/agent',
  SUPER_ADMIN: '/admin',
};

export default function AppLayout() {
  const isSidebarOpen = useUIStore((s) => s.isSidebarOpen);
  const setSidebarOpen = useUIStore((s) => s.setSidebarOpen);
  const toggleSidebar = useUIStore((s) => s.toggleSidebar);
  const navigate = useNavigate();
  const location = useLocation();
  const user = useAuthStore((s) => s.user);

  const activeView = (() => {
    const path = location.pathname;
    if (path === '/player' || path === '/agent' || path === '/admin') return 'dashboard';
    if (path.includes('/transactions')) return 'transactions';
    if (path.includes('/game')) return 'play';
    if (path.includes('/wallet')) return 'wallet';
    if (path.includes('/profile') || path.includes('/settings') || path.includes('/agents') || path.includes('/players') || path.includes('/rooms') || path.includes('/reports') || path.includes('/coin-requests')) return 'menu';
    return 'dashboard';
  })();

  const handleBottomNav = (view: string) => {
    const roleRoot = ROLE_ROOTS[user?.role ?? 'PLAYER'];
    const path = PLAYER_NAV_MAP[view] ?? roleRoot;
    navigate(path);
  };

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768) {
        setSidebarOpen(false);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [setSidebarOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isSidebarOpen) {
        setSidebarOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isSidebarOpen, setSidebarOpen]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-50 font-sans selection:bg-purple-500/30">
      <Header onMenuToggle={toggleSidebar} />

      <Sidebar isOpen={isSidebarOpen} onClose={() => setSidebarOpen(false)} />

      <main className="max-w-4xl mx-auto px-4 py-6 pb-24 md:pb-6">
        <Outlet />
      </main>

      <div className="md:hidden">
        <BottomNav activeView={activeView} onNavigate={handleBottomNav} />
      </div>
    </div>
  );
}
