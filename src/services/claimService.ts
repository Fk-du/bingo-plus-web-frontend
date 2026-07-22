import { api } from '@/lib/apiClient';
import type { Claim, WinningPattern } from '@/types';

interface SubmitClaimData {
  pattern: WinningPattern;
  cardId: string;
  markedNumbers: number[];
  cardNumbers: number[][];
}

export const claimService = {
  submit: async (gameId: string, data: SubmitClaimData): Promise<Claim> => {
    return api.post<Claim>(`/games/${gameId}/claims`, data);
  },

  getByGame: async (gameId: string): Promise<Claim[]> => {
    return api.get<Claim[]>(`/games/${gameId}/claims`);
  },

  getAll: async (): Promise<Claim[]> => {
    return api.get<Claim[]>('/claims');
  },

  approve: async (id: string): Promise<Claim> => {
    return api.put<Claim>(`/claims/${id}/approve`);
  },

  reject: async (id: string, reason?: string): Promise<Claim> => {
    return api.put<Claim>(`/claims/${id}/reject`, { reason });
  },
};
