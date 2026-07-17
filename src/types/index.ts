export type UserRole = 'PLAYER' | 'AGENT' | 'SUPER_ADMIN';

export type WinningPattern = 'FULL_HOUSE' | 'LINE' | 'TWO_LINES' | 'FOUR_CORNERS' | 'X_PATTERN' | 'CROSS_PATTERN' | 'BLACKOUT';

export type TransactionType = 'DEPOSIT' | 'WITHDRAWAL' | 'CARD_PURCHASE' | 'PRIZE' | 'REFERRAL_BONUS' | 'PROMOTION_BONUS' | 'REFUND' | 'ADJUSTMENT' | 'COMMISSION';

export type TransactionStatus = 'PENDING' | 'COMPLETED' | 'REJECTED' | 'CANCELLED';

export type GameType = '75_BALL' | '90_BALL';

export type GameRoomStatus = 'UPCOMING' | 'REGISTRATION_OPEN' | 'IN_PROGRESS' | 'FINISHED';

export type GameStatus = 'REGISTRATION_OPEN' | 'IN_PROGRESS' | 'CLAIM_PENDING' | 'PAUSED' | 'ENDED';

export type ClaimStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export type CoinRequestStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface User {
  id: string;
  email: string;
  phone?: string;
  username: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  avatar?: string;
  agentId?: string;
  balance: number;
  createdAt: string;
  updatedAt: string;
  isVerified: boolean;
  referralCode: string;
  referredBy?: string;
  password?: string;
}

export interface BingoRoom {
  id: string;
  tenantId: string;
  name: string;
  description: string;
  entryFee: number;
  maxPlayers: number;
  maxCardsPerPlayer: number;
  prizePool: number;
  scheduledStart: string;
  status: GameRoomStatus;
  gameType: GameType;
  winningPatterns: WinningPattern[];
  createdBy: string;
  createdAt: string;
}

export interface BingoCard {
  id: string;
  gameId: string;
  playerId: string;
  cardNumber: number;
  numbers: number[][];
  markedNumbers: number[];
  isAutoMarked: boolean;
  hasWinningClaim: boolean;
  purchasedAt: string;
}

export interface Game {
  id: string;
  roomId: string;
  roomName?: string;
  agentId: string;
  state: GameStatus;
  betAmount: number;
  prizePool: number;
  winningPattern: WinningPattern;
  maxPlayers: number;
  registeredCount: number;
  cardsSoldCount: number;
  callInterval: number;
  calledNumbers: number[];
  currentBall: number | null;
  winners: Winner[];
  jackpotAmount: number;
  isJackpot: boolean;
  startedAt?: string;
  endedAt?: string;
  createdAt: string;
}

export interface Winner {
  playerId: string;
  playerName: string;
  cardId: string;
  pattern: WinningPattern;
  prizeAmount: number;
  claimedAt: string;
}

export interface Transaction {
  id: string;
  userId: string;
  type: TransactionType;
  amount: number;
  status: TransactionStatus;
  description: string;
  screenshotUrl?: string;
  approvedBy?: string;
  createdAt: string;
  completedAt?: string;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'GAME' | 'WALLET' | 'SYSTEM' | 'PROMOTION';
  isRead: boolean;
  actionUrl?: string;
  createdAt: string;
}

export interface Promotion {
  id: string;
  title: string;
  description: string;
  type: 'BONUS' | 'CASHBACK' | 'REFERRAL' | 'DEPOSIT_MATCH';
  value: number;
  minDeposit?: number;
  maxBonus?: number;
  startDate: string;
  endDate: string;
  isActive: boolean;
  imageUrl?: string;
}

export interface Referral {
  id: string;
  referrerId: string;
  referredUserId: string;
  referredUserName: string;
  status: 'PENDING' | 'COMPLETED';
  rewardAmount: number;
  createdAt: string;
}

export interface Claim {
  id: string;
  gameId: string;
  playerId: string;
  playerName: string;
  cardId: string;
  winningPattern: WinningPattern;
  markedNumbers: number[];
  cardNumbers: number[][];
  status: ClaimStatus;
  rejectionReason?: string;
  verifiedBy?: string;
  createdAt: string;
  resolvedAt?: string;
}

export interface CoinRequest {
  id: string;
  agentId: string;
  amount: number;
  reason: string;
  status: CoinRequestStatus;
  approvedBy?: string;
  createdAt: string;
  resolvedAt?: string;
}

export interface RegisterData {
  email: string;
  phone?: string;
  password: string;
  firstName: string;
  lastName: string;
  username: string;
  referralCode?: string;
}

export interface GameChatMessage {
  id: string;
  gameId: string;
  userId: string;
  userName: string;
  message: string;
  type: 'USER' | 'SYSTEM';
  createdAt: string;
}
