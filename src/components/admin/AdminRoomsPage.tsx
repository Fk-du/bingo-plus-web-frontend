import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus,
  X,
  Users,
  DollarSign,
  Tag,
  Gamepad2,
  Trash2,
  Power,
  Calendar,
  Hash,
} from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { formatCurrency, formatDate } from '@/lib/utils';
import { MOCK_ROOMS } from '@/lib/mockData';
import { WINNING_PATTERNS } from '@/lib/constants';
import { createRoomSchema } from '@/lib/validators';
import { StatusBadge } from '@/components/shared/StatusBadge';
import type { BingoRoom, GameRoomStatus, GameType, WinningPattern } from '@/types';

export default function AdminRoomsPage() {
  const [rooms, setRooms] = useState<BingoRoom[]>(MOCK_ROOMS);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    entryFee: 0,
    maxPlayers: 50,
    maxCardsPerPlayer: 4,
    gameType: '75_BALL' as GameType,
    winningPatterns: [] as string[],
    scheduledStart: '',
  });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const togglePattern = (pattern: string) => {
    setFormData((prev) => ({
      ...prev,
      winningPatterns: prev.winningPatterns.includes(pattern)
        ? prev.winningPatterns.filter((p) => p !== pattern)
        : [...prev.winningPatterns, pattern],
    }));
  };

  const handleCreateRoom = async () => {
    const result = createRoomSchema.safeParse(formData);
    if (!result.success) {
      const errors: Record<string, string> = {};
      result.error.issues.forEach((issue) => {
        errors[String(issue.path[0])] = issue.message;
      });
      setFormErrors(errors);
      return;
    }
    setFormErrors({});
    setIsSubmitting(true);
    await new Promise((r) => setTimeout(r, 500));

    const newRoom: BingoRoom = {
      id: `r_${Date.now()}`,
      tenantId: 'tenant1',
      ...result.data,
      prizePool: result.data.entryFee * 10,
      status: 'UPCOMING' as GameRoomStatus,
      createdBy: 'u19',
      createdAt: new Date().toISOString(),
    };

    setRooms((prev) => [newRoom, ...prev]);
    toast.success('Room created successfully');
    setFormData({
      name: '',
      description: '',
      entryFee: 0,
      maxPlayers: 50,
      maxCardsPerPlayer: 4,
      gameType: '75_BALL',
      winningPatterns: [],
      scheduledStart: '',
    });
    setIsSubmitting(false);
    setShowCreateModal(false);
  };

  const toggleRoomStatus = (roomId: string) => {
    setRooms((prev) =>
      prev.map((r) =>
        r.id === roomId
          ? { ...r, status: (r.status === 'UPCOMING' ? 'IN_PROGRESS' : 'UPCOMING') as GameRoomStatus }
          : r
      )
    );
    toast.success('Room status updated');
  };

  const deleteRoom = (roomId: string) => {
    setRooms((prev) => prev.filter((r) => r.id !== roomId));
    setDeleteConfirm(null);
    toast.success('Room deleted');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 pb-24">
      <div className="px-4 pt-6 max-w-7xl mx-auto">
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-white">Manage Rooms</h1>
            <p className="text-sm text-slate-400 mt-1">{rooms.length} rooms total</p>
          </div>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setShowCreateModal(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-violet-700 text-white text-sm font-medium"
          >
            <Plus className="h-4 w-4" />
            Create New Room
          </motion.button>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {rooms.map((room, i) => (
            <motion.div
              key={room.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + i * 0.03 }}
              className="rounded-2xl bg-slate-900/80 border border-slate-800 p-4 hover:border-slate-700 transition-all"
            >
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="text-sm font-semibold text-white">{room.name}</h3>
                  <p className="text-xs text-slate-500 mt-0.5 line-clamp-1">{room.description}</p>
                </div>
                <StatusBadge status={room.status} />
              </div>

              <div className="grid grid-cols-3 gap-3 mb-3">
                <div className="flex items-center gap-1.5">
                  <DollarSign className="h-3.5 w-3.5 text-emerald-400" />
                  <span className="text-xs text-emerald-400 font-medium">{formatCurrency(room.entryFee)}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Users className="h-3.5 w-3.5 text-slate-500" />
                  <span className="text-xs text-slate-300">{room.maxPlayers} max</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Gamepad2 className="h-3.5 w-3.5 text-slate-500" />
                  <span className="text-xs text-slate-300">{room.gameType.replace('_', ' ')}</span>
                </div>
              </div>

              <div className="flex flex-wrap gap-1 mb-3">
                {room.winningPatterns.map((p) => (
                  <span key={p} className="text-[10px] px-1.5 py-0.5 rounded bg-violet-500/10 text-violet-400 border border-violet-500/20">
                    {p.replace('_', ' ')}
                  </span>
                ))}
              </div>

              <div className="flex items-center gap-2 pt-2 border-t border-slate-800/50">
                <button
                  onClick={() => toggleRoomStatus(room.id)}
                  className={cn(
                    'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors',
                    room.status === 'UPCOMING'
                      ? 'bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20'
                      : 'bg-amber-500/10 text-amber-400 hover:bg-amber-500/20'
                  )}
                >
                  <Power className="h-3 w-3" />
                  {room.status === 'UPCOMING' ? 'Activate' : 'Deactivate'}
                </button>
                <button
                  onClick={() => setDeleteConfirm(room.id)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-colors"
                >
                  <Trash2 className="h-3 w-3" /> Delete
                </button>
                <span className="ml-auto text-[11px] text-slate-500 flex items-center gap-1">
                  <Calendar className="h-3 w-3" />
                  {formatDate(room.scheduledStart)}
                </span>
              </div>
            </motion.div>
          ))}
        </div>

        <AnimatePresence>
          {showCreateModal && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 z-50 flex items-end sm:items-center justify-center"
              onClick={() => setShowCreateModal(false)}
            >
              <motion.div
                initial={{ y: '100%' }}
                animate={{ y: 0 }}
                exit={{ y: '100%' }}
                transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-lg max-h-[85vh] overflow-y-auto rounded-t-2xl sm:rounded-2xl bg-slate-900 border border-slate-800"
              >
                <div className="sticky top-0 bg-slate-900/95 backdrop-blur-sm border-b border-slate-800 px-5 py-4 flex items-center justify-between">
                  <h3 className="text-lg font-bold text-white">Create New Room</h3>
                  <button onClick={() => setShowCreateModal(false)} className="p-1 rounded-lg hover:bg-slate-800 transition-colors">
                    <X className="h-5 w-5 text-slate-400" />
                  </button>
                </div>

                <div className="p-5 space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-1.5">Room Name</label>
                    <input
                      value={formData.name}
                      onChange={(e) => setFormData((p) => ({ ...p, name: e.target.value }))}
                      placeholder="Friday Night Bingo"
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500/50"
                    />
                    {formErrors.name && <p className="text-xs text-red-400 mt-1">{formErrors.name}</p>}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-1.5">Description</label>
                    <textarea
                      value={formData.description}
                      onChange={(e) => setFormData((p) => ({ ...p, description: e.target.value }))}
                      placeholder="Describe the room..."
                      rows={2}
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500/50 resize-none"
                    />
                    {formErrors.description && <p className="text-xs text-red-400 mt-1">{formErrors.description}</p>}
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-sm font-medium text-slate-300 mb-1.5">Entry Fee ($)</label>
                      <input
                        type="number"
                        value={formData.entryFee || ''}
                        onChange={(e) => setFormData((p) => ({ ...p, entryFee: Number(e.target.value) }))}
                        min="1"
                        className="w-full px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500/50"
                      />
                      {formErrors.entryFee && <p className="text-xs text-red-400 mt-1">{formErrors.entryFee}</p>}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-300 mb-1.5">Max Players</label>
                      <input
                        type="number"
                        value={formData.maxPlayers}
                        onChange={(e) => setFormData((p) => ({ ...p, maxPlayers: Number(e.target.value) }))}
                        min="2"
                        max="1000"
                        className="w-full px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500/50"
                      />
                      {formErrors.maxPlayers && <p className="text-xs text-red-400 mt-1">{formErrors.maxPlayers}</p>}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-sm font-medium text-slate-300 mb-1.5">Max Cards/Player</label>
                      <input
                        type="number"
                        value={formData.maxCardsPerPlayer}
                        onChange={(e) => setFormData((p) => ({ ...p, maxCardsPerPlayer: Number(e.target.value) }))}
                        min="1"
                        max="4"
                        className="w-full px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500/50"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-300 mb-1.5">Game Type</label>
                      <div className="flex gap-2">
                        {(['75_BALL', '90_BALL'] as GameType[]).map((gt) => (
                          <button
                            key={gt}
                            onClick={() => setFormData((p) => ({ ...p, gameType: gt }))}
                            className={cn(
                              'flex-1 py-2.5 rounded-xl text-xs font-medium transition-colors',
                              formData.gameType === gt
                                ? 'bg-violet-600 text-white'
                                : 'bg-slate-800 text-slate-400 border border-slate-700'
                            )}
                          >
                            {gt.replace('_', ' ')}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-1.5">Winning Patterns</label>
                    <div className="flex flex-wrap gap-2">
                      {WINNING_PATTERNS.map((p) => (
                        <button
                          key={p.value}
                          onClick={() => togglePattern(p.value)}
                          className={cn(
                            'px-3 py-1.5 rounded-lg text-xs font-medium transition-colors',
                            formData.winningPatterns.includes(p.value)
                              ? 'bg-violet-600 text-white'
                              : 'bg-slate-800 text-slate-400 border border-slate-700'
                          )}
                        >
                          {p.label}
                        </button>
                      ))}
                    </div>
                    {formErrors.winningPatterns && <p className="text-xs text-red-400 mt-1">{formErrors.winningPatterns}</p>}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-1.5">Scheduled Start</label>
                    <input
                      type="datetime-local"
                      value={formData.scheduledStart}
                      onChange={(e) => setFormData((p) => ({ ...p, scheduledStart: e.target.value }))}
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/50"
                    />
                    {formErrors.scheduledStart && <p className="text-xs text-red-400 mt-1">{formErrors.scheduledStart}</p>}
                  </div>

                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleCreateRoom}
                    disabled={isSubmitting}
                    className="w-full py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-violet-700 text-white text-sm font-medium disabled:opacity-50"
                  >
                    {isSubmitting ? 'Creating...' : 'Create Room'}
                  </motion.button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {deleteConfirm && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 z-[60] flex items-end sm:items-center justify-center"
              onClick={() => setDeleteConfirm(null)}
            >
              <motion.div
                initial={{ y: '100%' }}
                animate={{ y: 0 }}
                exit={{ y: '100%' }}
                transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-sm rounded-t-2xl sm:rounded-2xl bg-slate-900 border border-slate-800 p-6 text-center"
              >
                <Trash2 className="h-10 w-10 text-red-400 mx-auto mb-3" />
                <h3 className="text-lg font-bold text-white mb-1">Delete Room?</h3>
                <p className="text-sm text-slate-400 mb-5">This action cannot be undone.</p>
                <div className="flex gap-3">
                  <button
                    onClick={() => setDeleteConfirm(null)}
                    className="flex-1 py-2.5 rounded-xl bg-slate-800 text-slate-300 text-sm font-medium border border-slate-700"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => deleteRoom(deleteConfirm)}
                    className="flex-1 py-2.5 rounded-xl bg-red-600 text-white text-sm font-medium"
                  >
                    Delete
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
