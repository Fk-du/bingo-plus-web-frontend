import type { WinningPattern } from '@/types';

export const APP_NAME = 'BingoPlus';
export const APP_DESCRIPTION = 'Play Bingo Online';

export const STORAGE_KEYS = {
  AUTH_USER: 'bingoplus_user',
  AUTH_TOKEN: 'bingoplus_token',
  WALLET: 'bingoplus_wallet',
  GAMES: 'bingoplus_games',
  NOTIFICATIONS: 'bingoplus_notifications',
  SETTINGS: 'bingoplus_settings',
  TRANSACTIONS: 'bingoplus_transactions',
  CLAIMS: 'bingoplus_claims',
  PROMOTIONS: 'bingoplus_promotions',
  REFERRALS: 'bingoplus_referrals',
  COIN_REQUESTS: 'bingoplus_coin_requests',
  ROOMS: 'bingoplus_rooms',
} as const;

export const BINGO_LETTERS = ['B', 'I', 'N', 'G', 'O'] as const;

export const BINGO_RANGES: Record<string, [number, number]> = {
  B: [1, 15],
  I: [16, 30],
  N: [31, 45],
  G: [46, 60],
  O: [61, 75],
};

export const BINGO_CALLS: Record<number, string> = {
  1: "Kelly's Eye",
  2: "One Little Duck",
  5: "Man Alive",
  7: "Lucky Seven",
  8: "Garden Gate",
  9: "Doctor's Orders",
  10: "Cock and Hen",
  11: "Legs Eleven",
  12: "One Dozen",
  13: "Unlucky for Some",
  14: "Valentine's Day",
  16: "Sweet Sixteen",
  17: "Dancing Queen",
  18: "Coming of Age",
  21: "Key of the Door",
  22: "Two Little Ducks",
  23: "Thee and Me",
  25: "Duck and Dive",
  26: "Two and Six",
  27: "Duck and a Crutch",
  29: "Rise and Shine",
  30: "Dirty Gertie",
  32: "Buckle My Shoe",
  33: "All the Threes",
  34: "Ask for More",
  35: "Jump and Jive",
  37: "More Than Hot",
  38: "Christmas Cake",
  39: "39 Steps",
  40: "Life Begins",
  41: "Time for Fun",
  42: "Winnie the Pooh",
  44: "Droopy Drawers",
  45: "Halfway There",
  46: "Up to Tricks",
  47: "Four and Seven",
  48: "Four Dozen",
  50: "Bullseye",
  52: "Chicken Vindaloo",
  53: "Stuck in the Tree",
  55: "Snakes Alive",
  56: "Was She Worth It?",
  57: "Heinz Varieties",
  58: "The Old Man",
  59: "The Brighton Line",
  60: "Five Dozen",
  62: "Turn the Screw",
  63: "Topsy Turvy",
  65: "Stop Work",
  66: "Clickety Click",
  67: "Stairway to Heaven",
  69: "Anyway Up",
  70: "Three Score and Ten",
  71: "Bang on the Drum",
  72: "Six Dozen",
  73: "Queen Bee",
  74: "Candy Store",
  75: "Seventy-Five",
};

export const WINNING_PATTERNS: { value: WinningPattern; label: string; description: string }[] = [
  { value: 'LINE', label: 'One Line', description: 'Complete any single row' },
  { value: 'TWO_LINES', label: 'Two Lines', description: 'Complete any two rows' },
  { value: 'FOUR_CORNERS', label: 'Four Corners', description: 'Mark all four corner numbers' },
  { value: 'X_PATTERN', label: 'X Pattern', description: 'Complete both diagonals' },
  { value: 'CROSS_PATTERN', label: 'Cross Pattern', description: 'Complete middle row and column' },
  { value: 'FULL_HOUSE', label: 'Full House', description: 'Mark all numbers on your card' },
  { value: 'BLACKOUT', label: 'Blackout', description: 'Mark every single number' },
];

export const TRANSACTION_TYPES_CONFIG: Record<string, { label: string; color: string; icon: string }> = {
  DEPOSIT: { label: 'Deposit', color: 'text-green-400', icon: 'ArrowDownLeft' },
  WITHDRAWAL: { label: 'Withdrawal', color: 'text-red-400', icon: 'ArrowUpRight' },
  CARD_PURCHASE: { label: 'Card Purchase', color: 'text-purple-400', icon: 'CreditCard' },
  PRIZE: { label: 'Prize', color: 'text-amber-400', icon: 'Trophy' },
  REFERRAL_BONUS: { label: 'Referral Bonus', color: 'text-blue-400', icon: 'Users' },
  PROMOTION_BONUS: { label: 'Promotion Bonus', color: 'text-pink-400', icon: 'Gift' },
  REFUND: { label: 'Refund', color: 'text-cyan-400', icon: 'RotateCcw' },
  ADJUSTMENT: { label: 'Adjustment', color: 'text-slate-400', icon: 'Settings' },
  COMMISSION: { label: 'Commission', color: 'text-emerald-400', icon: 'Percent' },
};

export const STATUS_CONFIG: Record<string, { label: string; className: string }> = {
  PENDING: { label: 'Pending', className: 'bg-amber-500/10 text-amber-400 border-amber-500/20' },
  COMPLETED: { label: 'Completed', className: 'bg-green-500/10 text-green-400 border-green-500/20' },
  APPROVED: { label: 'Approved', className: 'bg-green-500/10 text-green-400 border-green-500/20' },
  REJECTED: { label: 'Rejected', className: 'bg-red-500/10 text-red-400 border-red-500/20' },
  CANCELLED: { label: 'Cancelled', className: 'bg-slate-500/10 text-slate-400 border-slate-500/20' },
  ACTIVE: { label: 'Active', className: 'bg-green-500/10 text-green-400 border-green-500/20' },
  SUSPENDED: { label: 'Suspended', className: 'bg-red-500/10 text-red-400 border-red-500/20' },
};

export const DEFAULT_CALL_INTERVAL = 5000;
export const MAX_CARDS_PER_PLAYER = 4;
export const MIN_BALANCE_TO_PLAY = 10;
