import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { authService } from '@/services/authService';
import { ApiError, api } from '@/lib/apiClient';
import type { User, UserRole, RegisterData } from '@/types';
import { STORAGE_KEYS } from '@/lib/constants';
import { generateId, generateReferralCode } from '@/lib/utils';

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<boolean>;
  register: (data: RegisterData) => Promise<boolean>;
  logout: () => void;
  updateProfile: (data: Partial<User>) => void;
  switchRole: (role: UserRole) => void;
  loadSession: () => Promise<void>;
}

const DEMO_USERS: Record<UserRole, User> = {
  PLAYER: {
    id: 'u1',
    email: 'player@bingoplus.com',
    phone: '+1234567890',
    username: 'bingo_player_1',
    firstName: 'John',
    lastName: 'Doe',
    role: 'PLAYER',
    agentId: 'a1',
    balance: 500,
    createdAt: '2024-01-15T10:00:00Z',
    updatedAt: '2024-01-15T10:00:00Z',
    isVerified: true,
    referralCode: 'JOHN2024',
  },
  AGENT: {
    id: 'u2',
    email: 'agent@bingoplus.com',
    phone: '+1987654321',
    username: 'master_agent',
    firstName: 'Jane',
    lastName: 'Smith',
    role: 'AGENT',
    balance: 2500,
    createdAt: '2024-01-10T10:00:00Z',
    updatedAt: '2024-01-10T10:00:00Z',
    isVerified: true,
    referralCode: 'JANE2024',
  },
  SUPER_ADMIN: {
    id: 'u3',
    email: 'admin@bingoplus.com',
    username: 'super_admin',
    firstName: 'Admin',
    lastName: 'User',
    role: 'SUPER_ADMIN',
    balance: 10000,
    createdAt: '2024-01-01T10:00:00Z',
    updatedAt: '2024-01-01T10:00:00Z',
    isVerified: true,
    referralCode: 'ADMIN01',
  },
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,

      login: async (email: string, password: string): Promise<boolean> => {
        set({ isLoading: true, error: null });
        try {
          const response = await authService.login(email, password);
          set({
            user: response.user,
            token: response.token,
            isAuthenticated: true,
            isLoading: false,
          });
          return true;
        } catch (err) {
          // Fallback to demo users if API is unreachable
          if (err instanceof ApiError && err.status >= 500) {
            const demoUser = Object.values(DEMO_USERS).find(u => u.email === email);
            if (demoUser) {
              const demoToken = `demo_${generateId()}`;
              api.setToken(demoToken);
              set({
                user: demoUser,
                token: demoToken,
                isAuthenticated: true,
                isLoading: false,
              });
              return true;
            }
          }
          set({
            isLoading: false,
            error: err instanceof ApiError ? err.message : 'Login failed',
          });
          return false;
        }
      },

      register: async (data: RegisterData): Promise<boolean> => {
        set({ isLoading: true, error: null });
        try {
          const response = await authService.register(data);
          set({
            user: response.user,
            token: response.token,
            isAuthenticated: true,
            isLoading: false,
          });
          return true;
        } catch (err) {
          set({
            isLoading: false,
            error: err instanceof ApiError ? err.message : 'Registration failed',
          });
          return false;
        }
      },

      logout: () => {
        authService.logout();
        set({ user: null, token: null, isAuthenticated: false });
      },

      updateProfile: (data: Partial<User>) => {
        const { user } = get();
        if (user) {
          set({ user: { ...user, ...data, updatedAt: new Date().toISOString() } });
        }
      },

      switchRole: (role: UserRole) => {
        const demoUser = DEMO_USERS[role];
        const demoToken = `demo_${generateId()}`;
        api.setToken(demoToken);
        set({
          user: demoUser,
          token: demoToken,
          isAuthenticated: true,
        });
      },

      loadSession: async () => {
        const token = api.getToken();
        if (!token) return;

        set({ isLoading: true });
        try {
          const user = await authService.getMe();
          set({ user, token, isAuthenticated: true, isLoading: false });
        } catch {
          // Token invalid — clear and let user re-login
          api.clearAuth();
          set({ user: null, token: null, isAuthenticated: false, isLoading: false });
        }
      },
    }),
    {
      name: STORAGE_KEYS.AUTH_USER,
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);
