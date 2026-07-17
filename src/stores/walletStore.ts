import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Transaction, TransactionType } from '@/types';
import { STORAGE_KEYS } from '@/lib/constants';
import { generateId } from '@/lib/utils';

interface WalletState {
  balance: number;
  transactions: Transaction[];
  setBalance: (balance: number) => void;
  addBalance: (amount: number) => void;
  deductBalance: (amount: number) => boolean;
  addTransaction: (type: TransactionType, amount: number, description: string, status?: Transaction['status']) => Transaction;
  getTransactions: (filters?: { type?: TransactionType; status?: Transaction['status'] }) => Transaction[];
  updateTransactionStatus: (id: string, status: Transaction['status']) => void;
}

export const useWalletStore = create<WalletState>()(
  persist(
    (set, get) => ({
      balance: 500,
      transactions: [],

      setBalance: (balance: number) => set({ balance }),

      addBalance: (amount: number) => {
        set(state => ({ balance: state.balance + amount }));
      },

      deductBalance: (amount: number): boolean => {
        const { balance } = get();
        if (balance < amount) return false;
        set({ balance: balance - amount });
        return true;
      },

      addTransaction: (type: TransactionType, amount: number, description: string, status: Transaction['status'] = 'COMPLETED') => {
        const transaction: Transaction = {
          id: generateId(),
          userId: 'current',
          type,
          amount,
          status,
          description,
          createdAt: new Date().toISOString(),
          completedAt: status === 'COMPLETED' ? new Date().toISOString() : undefined,
        };
        set(state => ({
          transactions: [transaction, ...state.transactions],
        }));
        return transaction;
      },

      getTransactions: (filters) => {
        const { transactions } = get();
        if (!filters) return transactions;
        return transactions.filter(t => {
          if (filters.type && t.type !== filters.type) return false;
          if (filters.status && t.status !== filters.status) return false;
          return true;
        });
      },

      updateTransactionStatus: (id: string, status: Transaction['status']) => {
        set(state => ({
          transactions: state.transactions.map(t =>
            t.id === id ? { ...t, status, completedAt: status === 'COMPLETED' ? new Date().toISOString() : t.completedAt } : t
          ),
        }));
      },
    }),
    {
      name: STORAGE_KEYS.WALLET,
    }
  )
);
