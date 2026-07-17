import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { motion, AnimatePresence } from 'framer-motion';
import {
  User,
  Mail,
  Phone,
  AtSign,
  ChevronDown,
  ChevronUp,
  Copy,
  Share2,
  LogOut,
  Trash2,
  Calendar,
  Gamepad2,
  Trophy,
  Shield,
  Eye,
  EyeOff,
  Save,
  Check,
} from 'lucide-react';
import { toast } from 'sonner';
import { useAuthStore } from '@/stores/authStore';
import { profileSchema, changePasswordSchema, type ProfileFormData, type ChangePasswordFormData } from '@/lib/validators';
import { formatDate, copyToClipboard, cn } from '@/lib/utils';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';

export default function ProfilePage() {
  const navigate = useNavigate();
  const { user, updateProfile, logout } = useAuthStore();
  const [showPassword, setShowPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passwordExpanded, setPasswordExpanded] = useState(false);
  const [showLogoutDialog, setShowLogoutDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [copied, setCopied] = useState(false);

  const {
    register: registerProfile,
    handleSubmit: handleProfileSubmit,
    formState: { errors: profileErrors, isSubmitting: profileSubmitting },
  } = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      firstName: user?.firstName ?? '',
      lastName: user?.lastName ?? '',
      username: user?.username ?? '',
      email: user?.email ?? '',
      phone: user?.phone ?? '',
    },
  });

  const {
    register: registerPassword,
    handleSubmit: handlePasswordSubmit,
    formState: { errors: passwordErrors, isSubmitting: passwordSubmitting },
    reset: resetPassword,
  } = useForm<ChangePasswordFormData>({
    resolver: zodResolver(changePasswordSchema),
  });

  const onProfileSubmit = (data: ProfileFormData) => {
    updateProfile(data);
    toast.success('Profile updated successfully');
  };

  const onPasswordSubmit = () => {
    toast.success('Password changed successfully');
    resetPassword();
    setPasswordExpanded(false);
  };

  const handleCopyCode = async () => {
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
      text: `Use my referral code ${user?.referralCode} to join BingoPlus!`,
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
      // user cancelled share
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
    toast.success('Logged out successfully');
  };

  const initials = user ? `${user.firstName?.[0] ?? ''}${user.lastName?.[0] ?? ''}`.toUpperCase() : '??';

  const stats = [
    { label: 'Member Since', value: user?.createdAt ? formatDate(user.createdAt) : '-', icon: Calendar },
    { label: 'Games Played', value: '12', icon: Gamepad2 },
    { label: 'Total Won', value: '$890', icon: Trophy },
  ];

  const inputClass = (hasError: boolean) =>
    cn(
      'w-full pl-10 pr-4 py-2.5 bg-slate-800 border rounded-lg text-white placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/50 transition-colors',
      hasError ? 'border-red-500' : 'border-slate-700'
    );

  const passwordInputClass = (hasError: boolean) =>
    cn(
      'w-full pl-10 pr-10 py-2.5 bg-slate-800 border rounded-lg text-white placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/50 transition-colors',
      hasError ? 'border-red-500' : 'border-slate-700'
    );

  return (
    <div className="min-h-screen bg-slate-950 pb-24">
      <div className="px-4 pt-6">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col items-center mb-6"
        >
          <div className="w-20 h-20 rounded-full bg-gradient-to-br from-purple-600 to-indigo-700 flex items-center justify-center mb-3">
            <span className="text-2xl font-bold text-white">{initials}</span>
          </div>
          <h1 className="text-xl font-bold text-white">{user?.firstName} {user?.lastName}</h1>
          <p className="text-sm text-slate-400">@{user?.username}</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="grid grid-cols-3 gap-3 mb-6"
        >
          {stats.map((stat) => (
            <div key={stat.label} className="bg-slate-900 border border-slate-800 rounded-xl p-3 text-center">
              <stat.icon className="h-4 w-4 text-slate-500 mx-auto mb-1.5" />
              <p className="text-sm font-bold text-white">{stat.value}</p>
              <p className="text-[10px] text-slate-500 mt-0.5">{stat.label}</p>
            </div>
          ))}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-slate-900 border border-slate-800 rounded-2xl p-4 mb-5"
        >
          <h2 className="text-sm font-semibold text-white mb-4">Edit Profile</h2>
          <form onSubmit={handleProfileSubmit(onProfileSubmit)} className="space-y-3">
            <div>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                <input
                  {...registerProfile('firstName')}
                  className={inputClass(!!profileErrors.firstName)}
                  placeholder="First Name"
                />
              </div>
              {profileErrors.firstName && (
                <p className="mt-1 text-xs text-red-400">{profileErrors.firstName.message}</p>
              )}
            </div>
            <div>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                <input
                  {...registerProfile('lastName')}
                  className={inputClass(!!profileErrors.lastName)}
                  placeholder="Last Name"
                />
              </div>
              {profileErrors.lastName && (
                <p className="mt-1 text-xs text-red-400">{profileErrors.lastName.message}</p>
              )}
            </div>
            <div>
              <div className="relative">
                <AtSign className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                <input
                  {...registerProfile('username')}
                  className={inputClass(!!profileErrors.username)}
                  placeholder="Username"
                />
              </div>
              {profileErrors.username && (
                <p className="mt-1 text-xs text-red-400">{profileErrors.username.message}</p>
              )}
            </div>
            <div>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                <input
                  {...registerProfile('email')}
                  type="email"
                  className={inputClass(!!profileErrors.email)}
                  placeholder="Email"
                />
              </div>
              {profileErrors.email && (
                <p className="mt-1 text-xs text-red-400">{profileErrors.email.message}</p>
              )}
            </div>
            <div>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                <input
                  {...registerProfile('phone')}
                  className={inputClass(false)}
                  placeholder="Phone (optional)"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={profileSubmitting}
              className="w-full flex items-center justify-center gap-2 py-2.5 bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white text-sm font-semibold rounded-xl transition-colors"
            >
              {profileSubmitting ? (
                <div className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  Save Changes
                </>
              )}
            </button>
          </form>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="bg-slate-900 border border-slate-800 rounded-2xl mb-5 overflow-hidden"
        >
          <button
            onClick={() => setPasswordExpanded(!passwordExpanded)}
            className="w-full flex items-center justify-between p-4 hover:bg-slate-800/50 transition-colors"
          >
            <div className="flex items-center gap-3">
              <Shield className="h-5 w-5 text-slate-400" />
              <span className="text-sm font-semibold text-white">Change Password</span>
            </div>
            {passwordExpanded ? (
              <ChevronUp className="h-4 w-4 text-slate-500" />
            ) : (
              <ChevronDown className="h-4 w-4 text-slate-500" />
            )}
          </button>
          <AnimatePresence>
            {passwordExpanded && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden"
              >
                <div className="px-4 pb-4 space-y-3 border-t border-slate-800 pt-3">
                  <div>
                    <div className="relative">
                      <Shield className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        {...registerPassword('currentPassword')}
                        className={passwordInputClass(!!passwordErrors.currentPassword)}
                        placeholder="Current Password"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                    {passwordErrors.currentPassword && (
                      <p className="mt-1 text-xs text-red-400">{passwordErrors.currentPassword.message}</p>
                    )}
                  </div>
                  <div>
                    <div className="relative">
                      <Shield className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                      <input
                        type={showNewPassword ? 'text' : 'password'}
                        {...registerPassword('newPassword')}
                        className={passwordInputClass(!!passwordErrors.newPassword)}
                        placeholder="New Password"
                      />
                      <button
                        type="button"
                        onClick={() => setShowNewPassword(!showNewPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
                      >
                        {showNewPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                    {passwordErrors.newPassword && (
                      <p className="mt-1 text-xs text-red-400">{passwordErrors.newPassword.message}</p>
                    )}
                  </div>
                  <div>
                    <div className="relative">
                      <Shield className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                      <input
                        type={showConfirmPassword ? 'text' : 'password'}
                        {...registerPassword('confirmPassword')}
                        className={passwordInputClass(!!passwordErrors.confirmPassword)}
                        placeholder="Confirm New Password"
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
                      >
                        {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                    {passwordErrors.confirmPassword && (
                      <p className="mt-1 text-xs text-red-400">{passwordErrors.confirmPassword.message}</p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={handlePasswordSubmit(onPasswordSubmit)}
                    disabled={passwordSubmitting}
                    className="w-full flex items-center justify-center gap-2 py-2.5 bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white text-sm font-semibold rounded-xl transition-colors"
                  >
                    {passwordSubmitting ? (
                      <div className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      'Update Password'
                    )}
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-slate-900 border border-slate-800 rounded-2xl p-4 mb-5"
        >
          <h2 className="text-sm font-semibold text-white mb-3">Referral Code</h2>
          <div className="flex items-center gap-2 mb-3">
            <div className="flex-1 px-4 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-center">
              <span className="text-lg font-bold text-purple-400 tracking-wider">{user?.referralCode}</span>
            </div>
            <button
              onClick={handleCopyCode}
              className="p-2.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-xl transition-colors"
            >
              {copied ? (
                <Check className="h-4 w-4 text-green-400" />
              ) : (
                <Copy className="h-4 w-4 text-slate-300" />
              )}
            </button>
          </div>
          <button
            onClick={handleShare}
            className="w-full flex items-center justify-center gap-2 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-xl transition-colors"
          >
            <Share2 className="h-4 w-4" />
            Share Referral Link
          </button>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="space-y-3"
        >
          <button
            onClick={() => setShowLogoutDialog(true)}
            className="w-full flex items-center justify-center gap-2 py-3 bg-slate-900 border border-slate-800 hover:border-red-500/30 text-red-400 text-sm font-semibold rounded-xl transition-colors"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
          <button
            onClick={() => setShowDeleteDialog(true)}
            className="w-full flex items-center justify-center gap-2 py-3 bg-red-500/10 border border-red-500/20 hover:border-red-500/40 text-red-400 text-sm font-semibold rounded-xl transition-colors"
          >
            <Trash2 className="h-4 w-4" />
            Delete Account
          </button>
        </motion.div>
      </div>

      <ConfirmDialog
        isOpen={showLogoutDialog}
        onClose={() => setShowLogoutDialog(false)}
        onConfirm={handleLogout}
        title="Logout"
        message="Are you sure you want to log out of your account?"
        confirmLabel="Logout"
        variant="warning"
      />
      <ConfirmDialog
        isOpen={showDeleteDialog}
        onClose={() => setShowDeleteDialog(false)}
        onConfirm={() => {
          toast.error('Account deletion is not available in demo mode');
        }}
        title="Delete Account"
        message="This action is irreversible. All your data will be permanently deleted. Are you absolutely sure?"
        confirmLabel="Delete"
        variant="danger"
      />
    </div>
  );
}
