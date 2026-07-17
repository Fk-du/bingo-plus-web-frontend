import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Game, BingoCard, GameStatus, WinningPattern, Claim } from '@/types';
import { STORAGE_KEYS } from '@/lib/constants';
import { generateId } from '@/lib/utils';

interface GameState {
  currentGame: Game | null;
  playerCards: BingoCard[];
  gameHistory: Game[];
  claims: Claim[];
  setCurrentGame: (game: Game | null) => void;
  updateGameState: (gameId: string, updates: Partial<Game>) => void;
  addCalledNumber: (gameId: string, number: number) => void;
  purchaseCard: (gameId: string, playerId: string, cardNumber: number) => BingoCard;
  toggleMark: (cardId: string, number: number) => void;
  autoMarkCard: (cardId: string, calledNumbers: number[]) => void;
  submitClaim: (gameId: string, playerId: string, playerName: string, cardId: string, pattern: WinningPattern, markedNumbers: number[], cardNumbers: number[][]) => Claim;
  resolveClaim: (claimId: string, status: 'APPROVED' | 'REJECTED', reason?: string) => void;
  getGameHistory: () => Game[];
  addGame: (game: Game) => void;
}

function generateBingoCard75(): number[][] {
  const columns = [
    Array.from({ length: 15 }, (_, i) => i + 1),
    Array.from({ length: 15 }, (_, i) => i + 16),
    Array.from({ length: 15 }, (_, i) => i + 31),
    Array.from({ length: 15 }, (_, i) => i + 46),
    Array.from({ length: 15 }, (_, i) => i + 61),
  ];
  const card: number[][] = [[], [], [], [], []];
  for (let i = 0; i < 5; i++) {
    const shuffled = [...columns[i]].sort(() => Math.random() - 0.5).slice(0, 5);
    for (let j = 0; j < 5; j++) {
      card[j][i] = shuffled[j];
    }
  }
  card[2][2] = 0;
  return card;
}

export const useGameStore = create<GameState>()(
  persist(
    (set, get) => ({
      currentGame: null,
      playerCards: [],
      gameHistory: [],
      claims: [],

      setCurrentGame: (game) => set({ currentGame: game, playerCards: [] }),

      updateGameState: (gameId, updates) => {
        set(state => ({
          currentGame: state.currentGame?.id === gameId
            ? { ...state.currentGame, ...updates }
            : state.currentGame,
        }));
      },

      addCalledNumber: (gameId, number) => {
        set(state => ({
          currentGame: state.currentGame?.id === gameId
            ? { ...state.currentGame, calledNumbers: [...state.currentGame.calledNumbers, number], currentBall: number }
            : state.currentGame,
        }));
      },

      purchaseCard: (gameId, playerId, cardNumber) => {
        const card: BingoCard = {
          id: generateId(),
          gameId,
          playerId,
          cardNumber,
          numbers: generateBingoCard75(),
          markedNumbers: [0],
          isAutoMarked: false,
          hasWinningClaim: false,
          purchasedAt: new Date().toISOString(),
        };
        set(state => ({ playerCards: [...state.playerCards, card] }));
        return card;
      },

      toggleMark: (cardId, number) => {
        if (number === 0) return;
        set(state => ({
          playerCards: state.playerCards.map(card => {
            if (card.id !== cardId) return card;
            const isMarked = card.markedNumbers.includes(number);
            return {
              ...card,
              markedNumbers: isMarked
                ? card.markedNumbers.filter(n => n !== number)
                : [...card.markedNumbers, number],
            };
          }),
        }));
      },

      autoMarkCard: (cardId, calledNumbers) => {
        set(state => ({
          playerCards: state.playerCards.map(card => {
            if (card.id !== cardId) return card;
            const allNumbers = card.numbers.flat().filter(n => n !== 0);
            const marked = allNumbers.filter(n => calledNumbers.includes(n));
            return { ...card, markedNumbers: [0, ...marked], isAutoMarked: true };
          }),
        }));
      },

      submitClaim: (gameId, playerId, playerName, cardId, pattern, markedNumbers, cardNumbers) => {
        const claim: Claim = {
          id: generateId(),
          gameId,
          playerId,
          playerName,
          cardId,
          winningPattern: pattern,
          markedNumbers,
          cardNumbers,
          status: 'PENDING',
          createdAt: new Date().toISOString(),
        };
        set(state => ({ claims: [claim, ...state.claims] }));
        return claim;
      },

      resolveClaim: (claimId, status, reason) => {
        set(state => ({
          claims: state.claims.map(c =>
            c.id === claimId ? { ...c, status, rejectionReason: reason, resolvedAt: new Date().toISOString() } : c
          ),
        }));
      },

      getGameHistory: () => get().gameHistory,

      addGame: (game) => {
        set(state => ({ gameHistory: [game, ...state.gameHistory] }));
      },
    }),
    {
      name: STORAGE_KEYS.GAMES,
      partialize: (state) => ({
        gameHistory: state.gameHistory,
        claims: state.claims,
      }),
    }
  )
);
