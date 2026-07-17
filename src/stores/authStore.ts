import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User, UserRole, RegisterData } from '@/types';
import { STORAGE_KEYS } from '@/lib/constants';
import { generateId, generateReferralCode } from '@/lib/utils';

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  register: (data: RegisterData) => Promise<boolean>;
  logout: () => void;
  updateProfile: (data: Partial<User>) => void;
  switchRole: (role: UserRole) => void;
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

      login: async (email: string, _password: string): Promise<boolean> => {
        const demoLogin = Object.values(DEMO_USERS).find(u => u.email === email);
        if (demoLogin) {
          set({ user: demoLogin, token: `mock_jwt_${generateId()}`, isAuthenticated: true });
          return true;
        }
        const stored = localStorage.getItem(STORAGE_KEYS.AUTH_USER);
        if (stored) {
          const user = JSON.parse(stored) as User;
          if (user.email === email) {
            set({ user, token: `mock_jwt_${generateId()}`, isAuthenticated: true });
            return true;
          }
        }
        return false;
      },

      register: async (data: RegisterData): Promise<boolean> => {
        const newUser: User = {
          id: generateId(),
          email: data.email,
          phone: data.phone,
          username: data.username,
          firstName: data.firstName,
          lastName: data.lastName,
          role: 'PLAYER',
          balance: 100,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          isVerified: false,
          referralCode: generateReferralCode(),
          referredBy: data.referralCode,
        };
        set({ user: newUser, token: `mock_jwt_${generateId()}`, isAuthenticated: true });
        return true;
      },

      logout: () => {
        set({ user: null, token: null, isAuthenticated: false });
      },

      updateProfile: (data: Partial<User>) => {
        const { user } = get();
        if (user) {
          set({ user: { ...user, ...data, updatedAt: new Date().toISOString() } });
        }
      },

      switchRole: (role: UserRole) => {
        set({ user: DEMO_USERS[role], token: `mock_jwt_${generateId()}`, isAuthenticated: true });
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
