import React, { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'sonner';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useAuthStore } from '@/stores/authStore';
import { useUIStore } from '@/stores/uiStore';
import AppLayout from '@/components/layout/AppLayout';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import { ErrorBoundary } from '@/components/shared/ErrorBoundary';
import { OfflineIndicator } from '@/components/shared/OfflineIndicator';

const LoginPage = lazy(() => import('@/components/auth/LoginPage'));
const RegisterPage = lazy(() => import('@/components/auth/RegisterPage'));
const PlayerDashboard = lazy(() => import('@/components/player/PlayerDashboard'));
const WalletPage = lazy(() => import('@/components/player/WalletPage'));
const TransactionHistory = lazy(() => import('@/components/player/TransactionHistoryPage'));
const ProfilePage = lazy(() => import('@/components/player/ProfilePage'));
const ReferralsPage = lazy(() => import('@/components/player/ReferralsPage'));
const AgentDashboard = lazy(() => import('@/components/agent/AgentDashboard'));
const AgentPlayersPage = lazy(() => import('@/components/agent/AgentPlayersPage'));
const CoinRequestsPage = lazy(() => import('@/components/agent/CoinRequestsPage'));
const SuperAdminDashboard = lazy(() => import('@/components/admin/SuperAdminDashboard'));
const AdminAgentsPage = lazy(() => import('@/components/admin/AdminAgentsPage'));
const AdminPlayersPage = lazy(() => import('@/components/admin/AdminPlayersPage'));
const AdminGamesPage = lazy(() => import('@/components/admin/AdminGamesPage'));
const AdminRoomsPage = lazy(() => import('@/components/admin/AdminRoomsPage'));
const AdminReportsPage = lazy(() => import('@/components/admin/AdminReportsPage'));
const AdminSettingsPage = lazy(() => import('@/components/admin/AdminSettingsPage'));
const GameRoomBrowser = lazy(() => import('@/components/game/GameRoomBrowser'));
const LiveGame = lazy(() => import('@/components/game/LiveGame'));
const NotFound = lazy(() => import('@/pages/NotFound'));

function LoadingFallback() {
  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="flex flex-col items-center gap-3">
        <div className="w-10 h-10 border-3 border-purple-600 border-t-transparent rounded-full animate-spin" />
        <p className="text-sm text-slate-500 font-medium">Loading...</p>
      </div>
    </div>
  );
}

function RootRedirect() {
  const { isAuthenticated, user } = useAuthStore();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (user) {
    switch (user.role) {
      case 'PLAYER':
        return <Navigate to="/player" replace />;
      case 'AGENT':
        return <Navigate to="/agent" replace />;
      case 'SUPER_ADMIN':
        return <Navigate to="/admin" replace />;
      default:
        return <Navigate to="/login" replace />;
    }
  }

  return <Navigate to="/login" replace />;
}

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

export default function App() {
  const setOffline = useUIStore((s) => s.setOffline);
  const setBottomNavVisible = useUIStore((s) => s.setBottomNavVisible);
  const loadSession = useAuthStore((s) => s.loadSession);

  useEffect(() => {
    loadSession();
  }, [loadSession]);

  useEffect(() => {
    const handleOnline = () => setOffline(false);
    const handleOffline = () => setOffline(true);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    setOffline(!navigator.onLine);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [setOffline]);

  useEffect(() => {
    return () => {
      setBottomNavVisible(true);
    };
  }, [setBottomNavVisible]);

  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <OfflineIndicator />
          <Toaster position="top-center" richColors />
          <Suspense fallback={<LoadingFallback />}>
            <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />

            <Route element={<ProtectedRoute />}>
              <Route element={<AppLayout />}>
                <Route path="/player" element={<PlayerDashboard />} />
                <Route path="/player/wallet" element={<WalletPage />} />
                <Route path="/player/transactions" element={<TransactionHistory />} />
                <Route path="/player/profile" element={<ProfilePage />} />
                <Route path="/player/referrals" element={<ReferralsPage />} />

                <Route path="/agent" element={<AgentDashboard />} />
                <Route path="/agent/players" element={<AgentPlayersPage />} />
                <Route path="/agent/coin-requests" element={<CoinRequestsPage />} />

                <Route path="/admin" element={<SuperAdminDashboard />} />
                <Route path="/admin/agents" element={<AdminAgentsPage />} />
                <Route path="/admin/players" element={<AdminPlayersPage />} />
                <Route path="/admin/games" element={<AdminGamesPage />} />
                <Route path="/admin/rooms" element={<AdminRoomsPage />} />
                <Route path="/admin/reports" element={<AdminReportsPage />} />
                <Route path="/admin/settings" element={<AdminSettingsPage />} />

                <Route path="/game/rooms" element={<GameRoomBrowser />} />
                <Route
                  path="/game/:gameId"
                  element={
                    <GameWrapper>
                      <LiveGame />
                    </GameWrapper>
                  }
                />

                <Route path="/404" element={<NotFound />} />
                <Route path="*" element={<NotFound />} />
              </Route>
            </Route>
          </Routes>
        </Suspense>
      </BrowserRouter>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}

function GameWrapper({ children }: { children: React.ReactNode }) {
  const setBottomNavVisible = useUIStore((s) => s.setBottomNavVisible);

  useEffect(() => {
    setBottomNavVisible(false);
    return () => setBottomNavVisible(true);
  }, [setBottomNavVisible]);

  return <>{children}</>;
}
