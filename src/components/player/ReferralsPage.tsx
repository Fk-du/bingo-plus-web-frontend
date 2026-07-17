import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Copy,
  Share2,
  Users,
  Clock,
  DollarSign,
  Check,
  Gift,
  UserPlus,
  Award,
} from 'lucide-react';
import { toast } from 'sonner';
import { useAuthStore } from '@/stores/authStore';
import { MOCK_REFERRALS } from '@/lib/mockData';
import { copyToClipboard, formatCurrency, cn } from '@/lib/utils';

const STEPS = [
  {
    icon: UserPlus,
    title: 'Share Your Code',
    description: 'Send your unique referral code to friends',
    color: 'from-purple-500 to-indigo-500',
  },
  {
    icon: Gift,
    title: 'Friend Signs Up',
    description: 'They register using your referral code',
    color: 'from-amber-500 to-orange-500',
  },
  {
    icon: Award,
    title: 'Earn Rewards',
    description: 'Get bonus coins when they make their first deposit',
    color: 'from-green-500 to-emerald-500',
  },
];

const STATUS_CLASSES: Record<string, string> = {
  PENDING: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
  COMPLETED: 'bg-green-500/10 text-green-400 border-green-500/20',
};

export default function ReferralsPage() {
  const user = useAuthStore((s) => s.user);
  const [copied, setCopied] = useState(false);

  const userReferrals = MOCK_REFERRALS.filter((r) => r.referrerId === user?.id);
  const totalReferrals = userReferrals.length;
  const pendingRewards = userReferrals.filter((r) => r.status === 'PENDING');
  const completedRewards = userReferrals.filter((r) => r.status === 'COMPLETED');
  const totalEarned = completedRewards.reduce((sum, r) => sum + r.rewardAmount, 0);
  const pendingAmount = pendingRewards.reduce((sum, r) => sum + r.rewardAmount, 0);

  const handleCopy = async () => {
    if (!user?.referralCode) return;
    const ok = await copyToClipboard(user.referralCode);
    if (ok) {
      setCopied(true);
      toast.success('Referral code copied!');
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleShare = async () => {
    const shareData = {
      title: 'Join BingoPlus',
      text: `Use my referral code ${user?.referralCode} to join BingoPlus and get bonus coins!`,
      url: window.location.origin,
    };
    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else {
        await copyToClipboard(`${shareData.text} ${shareData.url}`);
        toast.success('Invite link copied!');
      }
    } catch {
      // user cancelled
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 pb-24">
      <div className="px-4 pt-6">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-br from-purple-600 to-indigo-700 rounded-2xl p-6 text-center mb-6 shadow-lg shadow-purple-900/30"
        >
          <p className="text-purple-200 text-sm mb-2">Your Referral Code</p>
          <p className="text-3xl font-bold text-white tracking-wider mb-4">{user?.referralCode}</p>
          <div className="flex gap-3">
            <button
              onClick={handleCopy}
              className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-white/15 hover:bg-white/25 rounded-xl text-sm font-semibold text-white transition-colors"
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" />
                  Copy Code
                </>
              )}
            </button>
            <button
              onClick={handleShare}
              className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-white/15 hover:bg-white/25 rounded-xl text-sm font-semibold text-white transition-colors"
            >
              <Share2 className="h-4 w-4" />
              Share
            </button>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="grid grid-cols-3 gap-3 mb-6"
        >
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-3.5 text-center">
            <Users className="h-5 w-5 text-blue-400 mx-auto mb-1.5" />
            <p className="text-xl font-bold text-white">{totalReferrals}</p>
            <p className="text-[10px] text-slate-500 mt-0.5">Total Referrals</p>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-3.5 text-center">
            <Clock className="h-5 w-5 text-amber-400 mx-auto mb-1.5" />
            <p className="text-xl font-bold text-white">{formatCurrency(pendingAmount)}</p>
            <p className="text-[10px] text-slate-500 mt-0.5">Pending</p>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-3.5 text-center">
            <DollarSign className="h-5 w-5 text-green-400 mx-auto mb-1.5" />
            <p className="text-xl font-bold text-white">{formatCurrency(totalEarned)}</p>
            <p className="text-[10px] text-slate-500 mt-0.5">Earned</p>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-6"
        >
          <h2 className="text-lg font-bold text-white mb-4">How It Works</h2>
          <div className="space-y-3">
            {STEPS.map((step, i) => (
              <div key={i} className="flex items-start gap-3">
                <div className={cn('p-2 rounded-xl bg-gradient-to-br shrink-0', step.color)}>
                  <step.icon className="h-5 w-5 text-white" />
                </div>
                <div className="pt-0.5">
                  <p className="text-sm font-semibold text-white">{step.title}</p>
                  <p className="text-xs text-slate-400 mt-0.5">{step.description}</p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
        >
          <h2 className="text-lg font-bold text-white mb-3">Your Referrals</h2>
          {userReferrals.length === 0 ? (
            <div className="text-center py-12">
              <Users className="h-10 w-10 text-slate-700 mx-auto mb-3" />
              <p className="text-slate-500 text-sm">No referrals yet. Share your code to start earning!</p>
            </div>
          ) : (
            <div className="space-y-2">
              {userReferrals.map((ref, i) => (
                <motion.div
                  key={ref.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 + i * 0.05 }}
                  className="flex items-center gap-3 bg-slate-900 border border-slate-800 rounded-xl p-4"
                >
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-slate-700 to-slate-600 flex items-center justify-center shrink-0">
                    <span className="text-sm font-bold text-white">
                      {ref.referredUserName.split(' ').map((n) => n[0]).join('')}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-white truncate">{ref.referredUserName}</p>
                    <span className={cn('text-[10px] px-1.5 py-0.5 rounded-full border font-medium inline-block mt-1', STATUS_CLASSES[ref.status])}>
                      {ref.status}
                    </span>
                  </div>
                  <span className="text-sm font-bold text-green-400 shrink-0">
                    +{formatCurrency(ref.rewardAmount)}
                  </span>
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
