import { useState } from 'react';
import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Save,
  Settings,
  DollarSign,
  Gamepad2,
  Palette,
  Loader2,
} from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { platformSettingsSchema } from '@/lib/validators';
import type { PlatformSettingsFormData } from '@/lib/validators';

const defaultValues: PlatformSettingsFormData = {
  platformName: 'BingoPlus',
  supportEmail: 'support@bingoplus.com',
  defaultCurrency: 'USD',
  platformCommission: 10,
  minWithdrawal: 50,
  maxDeposit: 50000,
  defaultCallInterval: 5000,
  maxPlayersPerRoom: 100,
};

export default function AdminSettingsPage() {
  const [isSaving, setIsSaving] = useState(false);
  const [primaryColor, setPrimaryColor] = useState('#7c3aed');

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<PlatformSettingsFormData>({
    resolver: zodResolver(platformSettingsSchema),
    defaultValues,
  });

  const onSubmit = async (data: PlatformSettingsFormData) => {
    setIsSaving(true);
    await new Promise((r) => setTimeout(r, 1000));
    toast.success('Settings saved successfully', { description: `${data.platformName} settings updated` });
    setIsSaving(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 pb-24">
      <div className="px-4 pt-6 max-w-3xl mx-auto">
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
          <h1 className="text-2xl font-bold text-white">Platform Settings</h1>
          <p className="text-sm text-slate-400 mt-1">Configure platform-wide settings</p>
        </motion.div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="rounded-2xl bg-slate-900/80 border border-slate-800 overflow-hidden"
          >
            <div className="flex items-center gap-2 px-5 py-4 border-b border-slate-800">
              <Settings className="h-4 w-4 text-violet-400" />
              <h2 className="text-sm font-semibold text-white">Platform</h2>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1.5">Platform Name</label>
                <input
                  {...register('platformName')}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500/50"
                />
                {errors.platformName && <p className="text-xs text-red-400 mt-1">{errors.platformName.message}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1.5">Support Email</label>
                <input
                  {...register('supportEmail')}
                  type="email"
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500/50"
                />
                {errors.supportEmail && <p className="text-xs text-red-400 mt-1">{errors.supportEmail.message}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1.5">Default Currency</label>
                <input
                  {...register('defaultCurrency')}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500/50"
                />
                {errors.defaultCurrency && <p className="text-xs text-red-400 mt-1">{errors.defaultCurrency.message}</p>}
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="rounded-2xl bg-slate-900/80 border border-slate-800 overflow-hidden"
          >
            <div className="flex items-center gap-2 px-5 py-4 border-b border-slate-800">
              <DollarSign className="h-4 w-4 text-emerald-400" />
              <h2 className="text-sm font-semibold text-white">Fees</h2>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1.5">Platform Commission (%)</label>
                <input
                  {...register('platformCommission', { valueAsNumber: true })}
                  type="number"
                  min="0"
                  max="100"
                  step="0.5"
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500/50"
                />
                {errors.platformCommission && <p className="text-xs text-red-400 mt-1">{errors.platformCommission.message}</p>}
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1.5">Min Withdrawal ($)</label>
                  <input
                    {...register('minWithdrawal', { valueAsNumber: true })}
                    type="number"
                    min="1"
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500/50"
                  />
                  {errors.minWithdrawal && <p className="text-xs text-red-400 mt-1">{errors.minWithdrawal.message}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1.5">Max Deposit ($)</label>
                  <input
                    {...register('maxDeposit', { valueAsNumber: true })}
                    type="number"
                    min="100"
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500/50"
                  />
                  {errors.maxDeposit && <p className="text-xs text-red-400 mt-1">{errors.maxDeposit.message}</p>}
                </div>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="rounded-2xl bg-slate-900/80 border border-slate-800 overflow-hidden"
          >
            <div className="flex items-center gap-2 px-5 py-4 border-b border-slate-800">
              <Gamepad2 className="h-4 w-4 text-cyan-400" />
              <h2 className="text-sm font-semibold text-white">Game</h2>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1.5">Default Call Interval</label>
                <select
                  {...register('defaultCallInterval', { valueAsNumber: true })}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/50 cursor-pointer"
                >
                  <option value={3000}>3 seconds</option>
                  <option value={5000}>5 seconds</option>
                  <option value={7000}>7 seconds</option>
                  <option value={10000}>10 seconds</option>
                </select>
                {errors.defaultCallInterval && <p className="text-xs text-red-400 mt-1">{errors.defaultCallInterval.message}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1.5">Max Players Per Room</label>
                <input
                  {...register('maxPlayersPerRoom', { valueAsNumber: true })}
                  type="number"
                  min="2"
                  max="1000"
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500/50"
                />
                {errors.maxPlayersPerRoom && <p className="text-xs text-red-400 mt-1">{errors.maxPlayersPerRoom.message}</p>}
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
            className="rounded-2xl bg-slate-900/80 border border-slate-800 overflow-hidden"
          >
            <div className="flex items-center gap-2 px-5 py-4 border-b border-slate-800">
              <Palette className="h-4 w-4 text-amber-400" />
              <h2 className="text-sm font-semibold text-white">Branding</h2>
            </div>
            <div className="p-5">
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Primary Color</label>
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  value={primaryColor}
                  onChange={(e) => setPrimaryColor(e.target.value)}
                  className="w-12 h-10 rounded-lg border border-slate-700 cursor-pointer bg-transparent"
                />
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg border border-slate-700" style={{ backgroundColor: primaryColor }} />
                  <span className="text-sm text-slate-400 font-mono">{primaryColor}</span>
                </div>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <motion.button
              type="submit"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              disabled={isSaving}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-gradient-to-r from-violet-600 to-violet-700 text-white text-sm font-medium disabled:opacity-50"
            >
              {isSaving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  Save Settings
                </>
              )}
            </motion.button>
          </motion.div>
        </form>
      </div>
    </div>
  );
}
