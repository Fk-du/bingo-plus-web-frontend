import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { motion } from 'framer-motion';
import { Mail, Lock, Eye, EyeOff, LogIn, User, Shield, Crown, Trophy } from 'lucide-react';
import { toast } from 'sonner';
import { loginSchema, type LoginFormData } from '@/lib/validators';
import { useAuthStore } from '@/stores/authStore';
import { cn } from '@/lib/utils';
import type { UserRole } from '@/types';

const ROLE_DASHBOARDS: Record<UserRole, string> = {
  PLAYER: '/player',
  AGENT: '/agent',
  SUPER_ADMIN: '/admin',
};

const DEMO_ROLES: { role: UserRole; label: string; icon: typeof User; color: string }[] = [
  { role: 'PLAYER', label: 'Player', icon: User, color: 'from-blue-600 to-blue-500' },
  { role: 'AGENT', label: 'Agent', icon: Shield, color: 'from-emerald-600 to-emerald-500' },
  { role: 'SUPER_ADMIN', label: 'Admin', icon: Crown, color: 'from-purple-600 to-purple-500' },
];

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();
  const { login, switchRole, isAuthenticated, user } = useAuthStore();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  if (isAuthenticated && user) {
    return <Navigate to={ROLE_DASHBOARDS[user.role]} replace />;
  }

  const onSubmit = async (data: LoginFormData) => {
    await new Promise((r) => setTimeout(r, 800));
    const success = await login(data.email, data.password);
    if (success) {
      const updatedUser = useAuthStore.getState().user;
      toast.success('Welcome back!');
      navigate(ROLE_DASHBOARDS[updatedUser!.role]);
    } else {
      toast.error('Invalid email or password');
    }
  };

  const handleDemoLogin = (role: UserRole) => {
    switchRole(role);
    toast.success(`Logged in as ${role}`);
    navigate(ROLE_DASHBOARDS[role]);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 px-4 py-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-md"
      >
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 mb-3">
            <Trophy className="h-8 w-8 text-yellow-400" />
            <span className="text-3xl font-bold bg-gradient-to-r from-yellow-400 to-orange-500 bg-clip-text text-transparent">
              BingoPlus
            </span>
          </div>
          <p className="text-slate-400 text-sm">Sign in to your account</p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-xl">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                <input
                  type="email"
                  {...register('email')}
                  className={cn(
                    'w-full pl-10 pr-4 py-2.5 bg-slate-800 border rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-yellow-500/50 transition-colors',
                    errors.email ? 'border-red-500' : 'border-slate-700'
                  )}
                  placeholder="you@example.com"
                />
              </div>
              {errors.email && (
                <p className="mt-1 text-xs text-red-400">{errors.email.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  {...register('password')}
                  className={cn(
                    'w-full pl-10 pr-10 py-2.5 bg-slate-800 border rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-yellow-500/50 transition-colors',
                    errors.password ? 'border-red-500' : 'border-slate-700'
                  )}
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1 text-xs text-red-400">{errors.password.message}</p>
              )}
            </div>

            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  {...register('rememberMe')}
                  className="w-4 h-4 rounded border-slate-600 bg-slate-800 text-yellow-500 focus:ring-yellow-500/50"
                />
                <span className="text-sm text-slate-400">Remember me</span>
              </label>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className={cn(
                'w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg font-medium text-white transition-all',
                'bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-400 hover:to-orange-400',
                'disabled:opacity-50 disabled:cursor-not-allowed'
              )}
            >
              {isSubmitting ? (
                <div className="h-5 w-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <LogIn className="h-4 w-4" />
                  Sign In
                </>
              )}
            </button>
          </form>

          <p className="text-center text-sm text-slate-400 mt-6">
            Don't have an account?{' '}
            <Link to="/register" className="text-yellow-400 hover:text-yellow-300 font-medium">
              Register
            </Link>
          </p>
        </div>

        <div className="mt-6">
          <p className="text-center text-xs text-slate-500 mb-3">Quick Demo Login</p>
          <div className="grid grid-cols-3 gap-3">
            {DEMO_ROLES.map(({ role, label, icon: Icon, color }) => (
              <button
                key={role}
                onClick={() => handleDemoLogin(role)}
                className={cn(
                  'flex flex-col items-center gap-1.5 py-3 px-2 rounded-xl border border-slate-800 bg-slate-900/50',
                  'hover:border-slate-700 hover:bg-slate-800 transition-all text-sm text-slate-300'
                )}
              >
                <div className={cn('p-2 rounded-lg bg-gradient-to-br', color)}>
                  <Icon className="h-4 w-4 text-white" />
                </div>
                {label}
              </button>
            ))}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
