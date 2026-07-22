import { api } from '@/lib/apiClient';
import type { Game } from '@/types';

interface CreateGameData {
  roomId: string;
  betAmount: number;
  winningPattern: string;
  callInterval?: number;
}

interface CallNumberResponse {
  game: Game;
  calledNumber: number;
}

export const gameService = {
  list: async (status?: string): Promise<Game[]> => {
    const query = status ? `?status=${status}` : '';
    return api.get<Game[]>(`/games${query}`);
  },

  getById: async (id: string): Promise<Game> => {
    return api.get<Game>(`/games/${id}`);
  },

  create: async (data: CreateGameData): Promise<Game> => {
    return api.post<Game>('/games', data);
  },

  update: async (id: string, updates: Partial<Game>): Promise<Game> => {
    return api.put<Game>(`/games/${id}`, updates);
  },

  start: async (id: string): Promise<Game> => {
    return api.post<Game>(`/games/${id}/start`);
  },

  callNumber: async (id: string): Promise<CallNumberResponse> => {
    return api.post<CallNumberResponse>(`/games/${id}/call-number`);
  },

  end: async (id: string): Promise<Game> => {
    return api.post<Game>(`/games/${id}/end`);
  },
};
