import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  rememberMe: z.boolean().optional(),
});

export const registerSchema = z.object({
  firstName: z.string().min(2, 'First name must be at least 2 characters'),
  lastName: z.string().min(2, 'Last name must be at least 2 characters'),
  username: z.string().min(3, 'Username must be at least 3 characters').max(20, 'Username must be at most 20 characters').regex(/^[a-zA-Z0-9_]+$/, 'Username can only contain letters, numbers, and underscores'),
  email: z.string().email('Please enter a valid email address'),
  phone: z.string().optional(),
  password: z.string().min(8, 'Password must be at least 8 characters').regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, 'Password must contain at least one uppercase, one lowercase, and one number'),
  confirmPassword: z.string(),
  referralCode: z.string().optional(),
  acceptTerms: z.literal(true, { errorMap: () => ({ message: 'You must accept the terms and conditions' }) }),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
});

export const profileSchema = z.object({
  firstName: z.string().min(2, 'First name must be at least 2 characters'),
  lastName: z.string().min(2, 'Last name must be at least 2 characters'),
  username: z.string().min(3, 'Username must be at least 3 characters').max(20).regex(/^[a-zA-Z0-9_]+$/),
  email: z.string().email('Please enter a valid email address'),
  phone: z.string().optional(),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z.string().min(8, 'Password must be at least 8 characters').regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, 'Must contain uppercase, lowercase, and number'),
  confirmPassword: z.string(),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
});

export const depositSchema = z.object({
  amount: z.number().min(1, 'Amount must be at least 1').max(100000, 'Maximum deposit is 100,000'),
  screenshotUrl: z.string().optional(),
});

export const withdrawSchema = z.object({
  amount: z.number().min(10, 'Minimum withdrawal is 10'),
  method: z.enum(['USDT', 'BANK_TRANSFER', 'MOBILE_MONEY']),
  accountDetails: z.string().min(1, 'Account details are required'),
});

export const createRoomSchema = z.object({
  name: z.string().min(3, 'Room name must be at least 3 characters'),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  entryFee: z.number().min(1, 'Entry fee must be at least 1'),
  maxPlayers: z.number().min(2, 'Minimum 2 players').max(1000, 'Maximum 1000 players'),
  maxCardsPerPlayer: z.number().min(1).max(4),
  gameType: z.enum(['75_BALL', '90_BALL']),
  winningPatterns: z.array(z.string()).min(1, 'Select at least one winning pattern'),
  scheduledStart: z.string().min(1, 'Schedule start time is required'),
});

export const coinRequestSchema = z.object({
  amount: z.number().min(1, 'Amount must be at least 1'),
  reason: z.string().min(5, 'Please provide a reason'),
});

export const platformSettingsSchema = z.object({
  platformName: z.string().min(1, 'Platform name is required'),
  supportEmail: z.string().email('Valid email is required'),
  defaultCurrency: z.string().min(1),
  platformCommission: z.number().min(0).max(100),
  minWithdrawal: z.number().min(1),
  maxDeposit: z.number().min(100),
  defaultCallInterval: z.number().min(2000).max(15000),
  maxPlayersPerRoom: z.number().min(2).max(1000),
});

export const broadcastSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  message: z.string().min(10, 'Message must be at least 10 characters'),
});

export type LoginFormData = z.infer<typeof loginSchema>;
export type RegisterFormData = z.infer<typeof registerSchema>;
export type ProfileFormData = z.infer<typeof profileSchema>;
export type ChangePasswordFormData = z.infer<typeof changePasswordSchema>;
export type DepositFormData = z.infer<typeof depositSchema>;
export type WithdrawFormData = z.infer<typeof withdrawSchema>;
export type CreateRoomFormData = z.infer<typeof createRoomSchema>;
export type CoinRequestFormData = z.infer<typeof coinRequestSchema>;
export type PlatformSettingsFormData = z.infer<typeof platformSettingsSchema>;
export type BroadcastFormData = z.infer<typeof broadcastSchema>;
