import { api } from '@/lib/apiClient';
import type { BingoRoom } from '@/types';

interface CreateRoomData {
  name: string;
  description?: string;
  entryFee: number;
  maxPlayers: number;
  maxCardsPerPlayer?: number;
}

export const roomService = {
  list: async (): Promise<BingoRoom[]> => {
    return api.get<BingoRoom[]>('/rooms');
  },

  getById: async (id: string): Promise<BingoRoom> => {
    return api.get<BingoRoom>(`/rooms/${id}`);
  },

  create: async (data: CreateRoomData): Promise<BingoRoom> => {
    return api.post<BingoRoom>('/rooms', data);
  },

  update: async (id: string, updates: Partial<BingoRoom>): Promise<BingoRoom> => {
    return api.put<BingoRoom>(`/rooms/${id}`, updates);
  },

  delete: async (id: string): Promise<void> => {
    return api.delete<void>(`/rooms/${id}`);
  },
};
