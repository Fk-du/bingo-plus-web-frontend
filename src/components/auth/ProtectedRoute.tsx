import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuthStore } from '@/stores/authStore';
import type { UserRole } from '@/types';

const ROLE_DASHBOARDS: Record<UserRole, string> = {
  PLAYER: '/player',
  AGENT: '/agent',
  SUPER_ADMIN: '/admin',
};

interface ProtectedRouteProps {
  children?: React.ReactNode;
  allowedRoles?: UserRole[];
}

export default function ProtectedRoute({ children, allowedRoles }: ProtectedRouteProps) {
  const { isAuthenticated, user } = useAuthStore();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles && user && !allowedRoles.includes(user.role)) {
    return <Navigate to={ROLE_DASHBOARDS[user.role]} replace />;
  }

  if (isAuthenticated && location.pathname === '/login' && user) {
    return <Navigate to={ROLE_DASHBOARDS[user.role]} replace />;
  }

  return children ? <>{children}</> : <Outlet />;
}
