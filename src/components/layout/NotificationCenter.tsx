import { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trophy, Wallet, Bell, Gift, X } from 'lucide-react';
import { useNotificationStore } from '@/stores/notificationStore';
import { timeAgo } from '@/lib/utils';
import type { Notification } from '@/types';

interface NotificationCenterProps {
  isOpen: boolean;
  onClose: () => void;
}

const TYPE_ICON: Record<Notification['type'], typeof Trophy> = {
  GAME: Trophy,
  WALLET: Wallet,
  SYSTEM: Bell,
  PROMOTION: Gift,
};

const TYPE_COLOR: Record<Notification['type'], string> = {
  GAME: 'text-emerald-400 bg-emerald-500/10',
  WALLET: 'text-amber-400 bg-amber-500/10',
  SYSTEM: 'text-blue-400 bg-blue-500/10',
  PROMOTION: 'text-pink-400 bg-pink-500/10',
};

export default function NotificationCenter({ isOpen, onClose }: NotificationCenterProps) {
  const { notifications, markAsRead, markAllAsRead } = useNotificationStore();
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClick);
    }
    return () => document.removeEventListener('mousedown', handleClick);
  }, [isOpen, onClose]);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          ref={panelRef}
          initial={{ opacity: 0, y: -8, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -8, scale: 0.95 }}
          transition={{ duration: 0.15, ease: 'easeOut' }}
          className="absolute right-0 top-full mt-2 w-80 max-h-96 bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl z-50 overflow-hidden flex flex-col"
        >
          <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-semibold text-white">Notifications</h3>
              {unreadCount > 0 && (
                <span className="px-1.5 py-0.5 text-[10px] font-bold bg-purple-600 text-white rounded-full">
                  {unreadCount}
                </span>
              )}
            </div>
            <div className="flex items-center gap-2">
              {unreadCount > 0 && (
                <button
                  onClick={markAllAsRead}
                  className="text-[11px] text-purple-400 hover:text-purple-300 font-medium transition-colors"
                >
                  Mark all as read
                </button>
              )}
              <button
                onClick={onClose}
                className="p-1 text-slate-500 hover:text-slate-300 transition-colors rounded-lg hover:bg-slate-800"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="overflow-y-auto flex-1">
            {notifications.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 px-4">
                <Bell className="w-10 h-10 text-slate-700 mb-3" />
                <p className="text-sm text-slate-500 font-medium">No notifications yet</p>
              </div>
            ) : (
              <div className="divide-y divide-slate-800/50">
                {notifications.map((notification) => {
                  const Icon = TYPE_ICON[notification.type];
                  const colorClass = TYPE_COLOR[notification.type];

                  return (
                    <button
                      key={notification.id}
                      onClick={() => {
                        markAsRead(notification.id);
                        onClose();
                      }}
                      className="w-full flex items-start gap-3 px-4 py-3 hover:bg-slate-800/50 transition-colors text-left"
                    >
                      <div className={`flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center ${colorClass}`}>
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-medium text-white truncate">
                            {notification.title}
                          </p>
                          {!notification.isRead && (
                            <span className="flex-shrink-0 w-2 h-2 bg-purple-500 rounded-full" />
                          )}
                        </div>
                        <p className="text-xs text-slate-400 truncate mt-0.5">
                          {notification.message}
                        </p>
                        <p className="text-[10px] text-slate-600 mt-1">
                          {timeAgo(notification.createdAt)}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
