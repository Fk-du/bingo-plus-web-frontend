import { api } from '@/lib/apiClient';
import type { Transaction } from '@/types';

interface DepositRequest {
  amount: number;
  proofUrl?: string;
  notes?: string;
}

interface WithdrawRequest {
  amount: number;
  notes?: string;
}

export const walletService = {
  getBalance: async (userId: string): Promise<{ balance: number }> => {
    return api.get<{ balance: number }>(`/users/${userId}/balance`);
  },

  requestDeposit: async (data: DepositRequest): Promise<Transaction> => {
    return api.post<Transaction>('/transactions/deposit', data);
  },

  requestWithdrawal: async (data: WithdrawRequest): Promise<Transaction> => {
    return api.post<Transaction>('/transactions/withdraw', data);
  },

  getTransactions: async (userId?: string): Promise<Transaction[]> => {
    const query = userId ? `?userId=${userId}` : '';
    return api.get<Transaction[]>(`/transactions${query}`);
  },

  approve: async (id: string): Promise<Transaction> => {
    return api.put<Transaction>(`/transactions/${id}/approve`);
  },

  reject: async (id: string, reason?: string): Promise<Transaction> => {
    return api.put<Transaction>(`/transactions/${id}/reject`, { reason });
  },
};
