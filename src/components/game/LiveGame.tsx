import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Volume2, VolumeX, Star, Trophy, X, Send, Minus, Plus, RotateCcw } from 'lucide-react';
import { toast } from 'sonner';
import { useGameStore } from '@/stores/gameStore';
import { BingoEngine75, checkWinningPattern } from '@/lib/bingoEngine';
import { getBingoLetter, formatCurrency } from '@/lib/utils';
import { MOCK_GAMES, MOCK_GAME_CHAT_MESSAGES } from '@/lib/mockData';
import { BINGO_LETTERS } from '@/lib/constants';
import type { WinningPattern, GameChatMessage } from '@/types';

interface LiveGameProps {
  gameId: string;
  onBack: () => void;
}

const EMOJIS = ['🎉', '🔥', '😢', '👑', '💰'] as const;
const EMOJI_LABELS: Record<string, string> = { '🎉': 'celebrate', '🔥': 'fire', '😢': 'sad', '👑': 'crown', '💰': 'jackpot' };

function playDing() {
  try {
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.frequency.value = 880;
    osc.type = 'sine';
    gain.gain.setValueAtTime(0.15, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.3);
  } catch {}
}

function playWinSound() {
  try {
    const ctx = new AudioContext();
    const notes = [523, 659, 784, 1047];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.frequency.value = freq;
      osc.type = 'sine';
      const t = ctx.currentTime + i * 0.15;
      gain.gain.setValueAtTime(0.12, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
      osc.start(t);
      osc.stop(t + 0.3);
    });
  } catch {}
}

function playClaimSound() {
  try {
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.frequency.value = 660;
    osc.type = 'triangle';
    gain.gain.setValueAtTime(0.1, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.2);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.2);
  } catch {}
}

function speakNumber(num: number, muted: boolean) {
  if (muted || !window.speechSynthesis) return;
  const letter = getBingoLetter(num);
  const utter = new SpeechSynthesisUtterance(`${letter} ${num}`);
  utter.rate = 0.85;
  utter.pitch = 1.1;
  window.speechSynthesis.speak(utter);
}

function Confetti() {
  const colors = ['bg-red-500', 'bg-amber-400', 'bg-green-400', 'bg-blue-400', 'bg-purple-500', 'bg-pink-500'];
  return (
    <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
      {Array.from({ length: 60 }).map((_, i) => (
        <motion.div
          key={i}
          initial={{ y: -20, x: Math.random() * (typeof window !== 'undefined' ? window.innerWidth : 1000), opacity: 1 }}
          animate={{ y: typeof window !== 'undefined' ? window.innerHeight + 20 : 1000, opacity: 0 }}
          transition={{ duration: 2 + Math.random() * 2, delay: Math.random() * 0.8, ease: 'easeIn' }}
          className={`absolute w-2 h-3 ${colors[i % colors.length]} rounded-sm`}
          style={{ rotate: Math.random() * 360 }}
        />
      ))}
    </div>
  );
}

function CircularTimer({ interval, elapsed }: { interval: number; elapsed: number }) {
  const progress = Math.min(elapsed / interval, 1);
  const r = 18;
  const circ = 2 * Math.PI * r;
  const offset = circ * (1 - progress);
  return (
    <svg width="44" height="44" className="transform -rotate-90">
      <circle cx="22" cy="22" r={r} fill="none" stroke="rgb(51,65,85)" strokeWidth="3" />
      <circle
        cx="22" cy="22" r={r} fill="none"
        stroke={progress >= 0.9 ? 'rgb(239,68,68)' : 'rgb(99,102,241)'}
        strokeWidth="3"
        strokeDasharray={circ}
        strokeDashoffset={offset}
        strokeLinecap="round"
        className="transition-all duration-1000"
      />
    </svg>
  );
}

export default function LiveGame({ gameId, onBack }: LiveGameProps) {
  const { currentGame, playerCards, updateGameState, addCalledNumber, purchaseCard, toggleMark, autoMarkCard, submitClaim } = useGameStore();
  const game = currentGame ?? MOCK_GAMES.find(g => g.id === gameId);
  const engineRef = useRef<BingoEngine75 | null>(null);

  const [muted, setMuted] = useState(false);
  const [cardCount, setCardCount] = useState(1);
  const [purchased, setPurchased] = useState(false);
  const [gamePhase, setGamePhase] = useState<'WAITING' | 'IN_PROGRESS' | 'CLAIM_PENDING' | 'ENDED'>('WAITING');
  const [showClaimModal, setShowClaimModal] = useState(false);
  const [claimCardId, setClaimCardId] = useState<string | null>(null);
  const [winningCards, setWinningCards] = useState<string[]>([]);
  const [floatingEmojis, setFloatingEmojis] = useState<{ id: number; emoji: string; x: number }[]>([]);
  const [showEmojiTray, setShowEmojiTray] = useState(false);
  const [chatMessages, setChatMessages] = useState<GameChatMessage[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [callElapsed, setCallElapsed] = useState(0);
  const [wonPrize, setWonPrize] = useState(0);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const emojiIdRef = useRef(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const gameData = game;
  if (!gameData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 flex items-center justify-center">
        <p className="text-slate-400">Game not found</p>
      </div>
    );
  }

  const myCards = playerCards.filter(c => c.gameId === gameId);
  const maxCards = gameData.maxPlayers > 100 ? 4 : 3;

  const initChat = useCallback(() => {
    const msgs = MOCK_GAME_CHAT_MESSAGES.filter(m => m.gameId === gameId).slice(-5);
    setChatMessages(msgs);
  }, [gameId]);

  useEffect(() => {
    initChat();
    if (!engineRef.current) {
      engineRef.current = new BingoEngine75();
    }
    if (gameData.state === 'IN_PROGRESS' && gameData.calledNumbers.length > 0) {
      gameData.calledNumbers.forEach((n, i) => {
        if (i < gameData.calledNumbers.length - 1 && engineRef.current) {
          engineRef.current.callNumber();
        }
      });
      setGamePhase('IN_PROGRESS');
      setPurchased(true);
    }
    if (gameData.state === 'ENDED') {
      setGamePhase('ENDED');
    }
    if (gameData.state === 'CLAIM_PENDING') {
      setGamePhase('CLAIM_PENDING');
      setPurchased(true);
    }
  }, [gameData, gameId, initChat]);

  useEffect(() => {
    if (!purchased || gamePhase !== 'IN_PROGRESS' || !engineRef.current) return;
    intervalRef.current = setInterval(() => {
      const num = engineRef.current?.callNumber();
      if (num === null) {
        if (intervalRef.current) clearInterval(intervalRef.current);
        setGamePhase('ENDED');
        return;
      }
      addCalledNumber(gameId, num);
      speakNumber(num, muted);
      playDing();
      setCallElapsed(0);

      setChatMessages(prev => [
        ...prev,
        {
          id: `sys_${Date.now()}`,
          gameId,
          userId: 'system',
          userName: 'System',
          message: `Number ${getBingoLetter(num)}-${num} called!`,
          type: 'SYSTEM',
          createdAt: new Date().toISOString(),
        },
      ]);
    }, gameData.callInterval);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [purchased, gamePhase, muted, gameId, gameData.callInterval, addCalledNumber]);

  useEffect(() => {
    if (gamePhase !== 'IN_PROGRESS') return;
    const id = setInterval(() => setCallElapsed(p => p + 1000), 1000);
    return () => clearInterval(id);
  }, [gamePhase]);

  useEffect(() => {
    if (!purchased || gamePhase !== 'IN_PROGRESS') return;
    myCards.forEach(card => {
      if (card.isAutoMarked) {
        autoMarkCard(card.id, gameData.calledNumbers);
      }
    });
    const winners: string[] = [];
    myCards.forEach(card => {
      const hasWin = BingoEngine75.checkWin(card.markedNumbers, card.numbers, gameData.winningPattern);
      if (hasWin && !card.hasWinningClaim) {
        winners.push(card.id);
      }
    });
    if (winners.length > 0) setWinningCards(winners);
  }, [gameData.calledNumbers, purchased, gamePhase, myCards, autoMarkCard, gameData.winningPattern]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);

  function handleBuyCards() {
    for (let i = 0; i < cardCount; i++) {
      purchaseCard(gameId, 'u1', i + 1);
    }
    setPurchased(true);
    setGamePhase('IN_PROGRESS');
    toast.success(`${cardCount} card${cardCount > 1 ? 's' : ''} purchased!`);
    setChatMessages(prev => [
      ...prev,
      { id: `sys_${Date.now()}`, gameId, userId: 'system', userName: 'System', message: 'Game started! Good luck everyone!', type: 'SYSTEM', createdAt: new Date().toISOString() },
    ]);
  }

  function handleClaim(cardId: string) {
    const card = myCards.find(c => c.id === cardId);
    if (!card) return;
    if (!BingoEngine75.checkWin(card.markedNumbers, card.numbers, gameData.winningPattern)) {
      toast.error('No winning pattern detected on this card!');
      return;
    }
    setClaimCardId(cardId);
    setShowClaimModal(true);
  }

  function confirmClaim() {
    if (!claimCardId || !claimCardId) return;
    const card = myCards.find(c => c.id === claimCardId);
    if (!card) return;
    submitClaim(gameId, 'u1', 'You', claimCardId, gameData.winningPattern, card.markedNumbers, card.numbers);
    setGamePhase('CLAIM_PENDING');
    setShowClaimModal(false);
    playClaimSound();
    toast.info('Claim submitted! Validating...');
    setTimeout(() => {
      const prize = Math.floor(gameData.prizePool / Math.max(1, gameData.winners.length + 1));
      setWonPrize(prize);
      setGamePhase('ENDED');
      playWinSound();
      toast.success(`Claim approved! You won ${formatCurrency(prize)}!`);
    }, 3000);
  }

  function handleSendChat() {
    if (!chatInput.trim()) return;
    setChatMessages(prev => [
      ...prev,
      { id: `user_${Date.now()}`, gameId, userId: 'u1', userName: 'You', message: chatInput.trim(), type: 'USER', createdAt: new Date().toISOString() },
    ]);
    setChatInput('');
  }

  function spawnEmoji(emoji: string) {
    const id = emojiIdRef.current++;
    const x = 20 + Math.random() * 60;
    setFloatingEmojis(prev => [...prev, { id, emoji, x }]);
    setTimeout(() => setFloatingEmojis(prev => prev.filter(e => e.id !== id)), 2000);
  }

  function handleAutoMark(cardId: string) {
    autoMarkCard(cardId, gameData.calledNumbers);
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 relative overflow-hidden">
      {gamePhase === 'ENDED' && wonPrize > 0 && <Confetti />}

      <AnimatePresence>
        {floatingEmojis.map(fe => (
          <motion.div
            key={fe.id}
            initial={{ opacity: 1, y: 0, scale: 1 }}
            animate={{ opacity: 0, y: -200, scale: 1.5 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 2, ease: 'easeOut' }}
            className="fixed text-3xl z-50 pointer-events-none"
            style={{ left: `${fe.x}%`, bottom: 100 }}
          >
            {fe.emoji}
          </motion.div>
        ))}
      </AnimatePresence>

      <div className="sticky top-0 z-30 bg-slate-950/90 backdrop-blur-md border-b border-slate-700/50">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={onBack} className="p-2 rounded-lg bg-slate-800/80 text-slate-400 hover:text-white transition-colors">
              <ArrowLeft className="size-4" />
            </button>
            <div>
              <h1 className="text-white font-bold text-sm md:text-base">Live Bingo</h1>
              <div className="flex items-center gap-1.5">
                {gamePhase === 'IN_PROGRESS' && (
                  <>
                    <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
                    <span className="text-green-400 text-[10px]">LIVE</span>
                  </>
                )}
                {gamePhase === 'WAITING' && <span className="text-blue-400 text-[10px]">WAITING</span>}
                {gamePhase === 'CLAIM_PENDING' && <span className="text-amber-400 text-[10px]">VALIDATING</span>}
                {gamePhase === 'ENDED' && <span className="text-slate-500 text-[10px]">ENDED</span>}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setMuted(!muted)}
              className="p-2 rounded-lg bg-slate-800/80 text-slate-400 hover:text-white transition-colors"
            >
              {muted ? <VolumeX className="size-4" /> : <Volume2 className="size-4" />}
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-4">
        {gamePhase === 'WAITING' && !purchased && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
            <div className="bg-slate-900/80 rounded-xl border border-slate-700/50 p-5">
              <h2 className="text-white font-bold text-lg mb-1">{gameData.roomName}</h2>
              <div className="grid grid-cols-3 gap-3 mt-4">
                <div className="bg-slate-800/60 rounded-lg p-3 text-center">
                  <p className="text-[10px] text-slate-500 uppercase">Entry Fee</p>
                  <p className="text-xl font-bold text-white">{formatCurrency(gameData.betAmount)}</p>
                </div>
                <div className="bg-slate-800/60 rounded-lg p-3 text-center">
                  <p className="text-[10px] text-slate-500 uppercase">Prize Pool</p>
                  <p className="text-xl font-bold text-amber-400">{formatCurrency(gameData.prizePool)}</p>
                </div>
                <div className="bg-slate-800/60 rounded-lg p-3 text-center">
                  <p className="text-[10px] text-slate-500 uppercase">Pattern</p>
                  <p className="text-sm font-bold text-purple-400">{gameData.winningPattern.replace('_', ' ')}</p>
                </div>
              </div>
              {gameData.isJackpot && gameData.jackpotAmount > 0 && (
                <div className="mt-3 bg-amber-500/10 border border-amber-500/30 rounded-lg p-3 text-center">
                  <p className="text-amber-400 text-sm font-semibold">🔥 Jackpot: {formatCurrency(gameData.jackpotAmount)}</p>
                </div>
              )}
            </div>

            <div className="bg-slate-900/80 rounded-xl border border-slate-700/50 p-5">
              <h3 className="text-white font-semibold mb-3">Select Cards</h3>
              <div className="flex items-center justify-center gap-4">
                <button
                  onClick={() => setCardCount(Math.max(1, cardCount - 1))}
                  className="w-10 h-10 rounded-full bg-slate-700/80 text-white flex items-center justify-center hover:bg-slate-600/80 transition-colors"
                >
                  <Minus className="size-4" />
                </button>
                <div className="text-center">
                  <span className="text-3xl font-bold text-white">{cardCount}</span>
                  <p className="text-xs text-slate-400 mt-1">Total: {formatCurrency(cardCount * gameData.betAmount)}</p>
                </div>
                <button
                  onClick={() => setCardCount(Math.min(maxCards, cardCount + 1))}
                  className="w-10 h-10 rounded-full bg-slate-700/80 text-white flex items-center justify-center hover:bg-slate-600/80 transition-colors"
                >
                  <Plus className="size-4" />
                </button>
              </div>
            </div>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleBuyCards}
              className="w-full py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-bold rounded-xl text-lg shadow-lg shadow-indigo-500/20 hover:shadow-indigo-500/30 transition-shadow"
            >
              Buy {cardCount} Card{cardCount > 1 ? 's' : ''} — {formatCurrency(cardCount * gameData.betAmount)}
            </motion.button>
          </motion.div>
        )}

        {(purchased || gamePhase !== 'WAITING') && gamePhase !== 'ENDED' && (
          <div className="space-y-4">
            {gameData.currentBall && (
              <motion.div
                key={gameData.currentBall}
                initial={{ scale: 0.3, opacity: 0, rotate: -180 }}
                animate={{ scale: 1, opacity: 1, rotate: 0 }}
                transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                className="flex justify-center mb-2"
              >
                <div className="relative">
                  <div className="w-20 h-20 md:w-24 md:h-24 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center shadow-lg shadow-amber-500/30">
                    <div className="text-center">
                      <p className="text-white text-[10px] font-bold">{getBingoLetter(gameData.currentBall)}</p>
                      <p className="text-white text-2xl md:text-3xl font-black leading-none">{gameData.currentBall}</p>
                    </div>
                  </div>
                  {gamePhase === 'IN_PROGRESS' && (
                    <div className="absolute -top-1 -right-1">
                      <CircularTimer interval={gameData.callInterval} elapsed={callElapsed} />
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {gameData.calledNumbers.length > 0 && (
              <div className="flex gap-1.5 overflow-x-auto pb-2 px-1 scrollbar-hide">
                {gameData.calledNumbers.slice(-10).map((num, i) => {
                  const isLatest = i === gameData.calledNumbers.slice(-10).length - 1;
                  return (
                    <motion.div
                      key={`${num}-${i}`}
                      initial={isLatest ? { scale: 0 } : false}
                      animate={{ scale: 1 }}
                      className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center text-xs font-bold ${
                        isLatest
                          ? 'bg-amber-500/20 text-amber-400 border-2 border-amber-500/40'
                          : 'bg-slate-800/80 text-slate-400 border border-slate-700/50'
                      }`}
                    >
                      {num}
                    </motion.div>
                  );
                })}
              </div>
            )}

            <div className={`grid gap-3 ${
              myCards.length === 1 ? 'grid-cols-1' :
              myCards.length === 2 ? 'grid-cols-2' :
              'grid-cols-2'
            }`}>
              {myCards.map(card => (
                <BingoCard
                  key={card.id}
                  card={card}
                  calledNumbers={gameData.calledNumbers}
                  onToggleMark={toggleMark}
                  onAutoMark={handleAutoMark}
                  onClaim={handleClaim}
                  isWinning={winningCards.includes(card.id)}
                  canClaim={winningCards.includes(card.id) && gamePhase === 'IN_PROGRESS'}
                />
              ))}
            </div>

            {winningCards.length > 0 && gamePhase === 'IN_PROGRESS' && (
              <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} className="flex justify-center">
                <motion.button
                  animate={{ scale: [1, 1.05, 1] }}
                  transition={{ repeat: Infinity, duration: 1.5 }}
                  onClick={() => handleClaim(winningCards[0])}
                  className="px-8 py-3 bg-gradient-to-r from-amber-500 to-orange-500 text-white font-black rounded-xl text-lg shadow-lg shadow-amber-500/30"
                >
                  🎯 CLAIM BINGO!
                </motion.button>
              </motion.div>
            )}

            {gamePhase === 'CLAIM_PENDING' && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center gap-3 py-6">
                <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1.5, ease: 'linear' }}>
                  <RotateCcw className="size-8 text-amber-400" />
                </motion.div>
                <p className="text-white font-semibold">Validating your claim...</p>
                <p className="text-slate-400 text-sm">Agent is reviewing your bingo</p>
              </motion.div>
            )}
          </div>
        )}

        {gamePhase === 'ENDED' && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col items-center gap-4 py-8">
            {wonPrize > 0 ? (
              <>
                <motion.div animate={{ scale: [1, 1.2, 1] }} transition={{ repeat: Infinity, duration: 2 }}>
                  <Trophy className="size-16 text-amber-400" />
                </motion.div>
                <h2 className="text-3xl font-black text-white">YOU WON!</h2>
                <p className="text-4xl font-black text-amber-400">{formatCurrency(wonPrize)}</p>
              </>
            ) : (
              <>
                <Trophy className="size-12 text-slate-500" />
                <h2 className="text-xl font-bold text-white">Game Ended</h2>
                {gameData.winners.length > 0 && (
                  <div className="bg-slate-900/80 rounded-xl border border-slate-700/50 p-4 w-full max-w-sm">
                    <h3 className="text-white font-semibold mb-2 text-sm">Winners</h3>
                    {gameData.winners.map((w, i) => (
                      <div key={i} className="flex justify-between items-center py-1.5 border-b border-slate-700/30 last:border-0">
                        <span className="text-slate-300 text-sm">{w.playerName}</span>
                        <span className="text-amber-400 font-semibold text-sm">{formatCurrency(w.prizeAmount)}</span>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={onBack}
              className="px-6 py-2.5 bg-slate-700/80 text-white font-semibold rounded-xl hover:bg-slate-600/80 transition-colors mt-4"
            >
              Back to Lobby
            </motion.button>
          </motion.div>
        )}

        <div className="mt-6">
          <h3 className="text-white font-semibold text-sm mb-2">Chat</h3>
          <div className="bg-slate-900/60 rounded-xl border border-slate-700/50 max-h-40 overflow-y-auto p-3 space-y-2">
            {chatMessages.map(msg => (
              <div key={msg.id} className={`text-xs ${msg.type === 'SYSTEM' ? 'text-slate-500 italic' : ''}`}>
                {msg.type === 'USER' && <span className="text-indigo-400 font-semibold">{msg.userName}: </span>}
                <span className={msg.type === 'SYSTEM' ? '' : 'text-slate-300'}>{msg.message}</span>
              </div>
            ))}
            <div ref={chatEndRef} />
          </div>
          {gamePhase !== 'ENDED' && (
            <div className="flex gap-2 mt-2">
              <input
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSendChat()}
                placeholder="Type a message..."
                className="flex-1 px-3 py-2 bg-slate-800/80 border border-slate-600/50 rounded-lg text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-1 focus:ring-indigo-500/50"
              />
              <button onClick={handleSendChat} className="p-2 bg-indigo-600/80 rounded-lg text-white hover:bg-indigo-500/80 transition-colors">
                <Send className="size-4" />
              </button>
            </div>
          )}
        </div>
      </div>

      {gamePhase !== 'WAITING' && gamePhase !== 'ENDED' && (
        <div className="fixed bottom-4 right-4 z-40">
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={() => setShowEmojiTray(!showEmojiTray)}
            className="w-12 h-12 rounded-full bg-slate-800/90 border border-slate-600/50 text-xl flex items-center justify-center shadow-lg"
          >
            😄
          </motion.button>
          <AnimatePresence>
            {showEmojiTray && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.8, y: 10 }}
                className="absolute bottom-14 right-0 flex gap-1 bg-slate-800/95 rounded-xl border border-slate-600/50 p-2 shadow-xl"
              >
                {EMOJIS.map(emoji => (
                  <motion.button
                    key={emoji}
                    whileHover={{ scale: 1.3 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => { spawnEmoji(emoji); setShowEmojiTray(false); }}
                    className="w-10 h-10 flex items-center justify-center text-xl rounded-lg hover:bg-slate-700/50"
                    title={EMOJI_LABELS[emoji]}
                  >
                    {emoji}
                  </motion.button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      <AnimatePresence>
        {showClaimModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4"
            onClick={() => setShowClaimModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-slate-900 rounded-2xl border border-slate-700/50 p-6 max-w-sm w-full shadow-2xl"
            >
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-white font-bold text-lg">Confirm Bingo Claim</h3>
                <button onClick={() => setShowClaimModal(false)} className="text-slate-400 hover:text-white">
                  <X className="size-5" />
                </button>
              </div>
              <div className="bg-amber-500/10 border border-amber-500/30 rounded-lg p-3 mb-4">
                <p className="text-amber-400 text-sm font-medium">⚠️ Warning: False claims may result in account penalties. Make sure you have a valid bingo pattern.</p>
              </div>
              <p className="text-slate-300 text-sm mb-4">
                You are claiming <span className="text-white font-semibold">{gameData.winningPattern.replace('_', ' ')}</span> on your card.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowClaimModal(false)}
                  className="flex-1 py-2.5 bg-slate-700/80 text-white font-semibold rounded-xl hover:bg-slate-600/80 transition-colors"
                >
                  Cancel
                </button>
                <motion.button
                  whileTap={{ scale: 0.95 }}
                  onClick={confirmClaim}
                  className="flex-1 py-2.5 bg-gradient-to-r from-amber-500 to-orange-500 text-white font-bold rounded-xl shadow-lg"
                >
                  Confirm Claim
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

interface BingoCardProps {
  card: {
    id: string;
    numbers: number[][];
    markedNumbers: number[];
    isAutoMarked: boolean;
  };
  calledNumbers: number[];
  onToggleMark: (cardId: string, number: number) => void;
  onAutoMark: (cardId: string) => void;
  onClaim: (cardId: string) => void;
  isWinning: boolean;
  canClaim: boolean;
}

function BingoCard({ card, calledNumbers, onToggleMark, onAutoMark, onClaim, isWinning, canClaim }: BingoCardProps) {
  return (
    <motion.div
      layout
      className={`bg-slate-900/90 rounded-xl border p-3 ${
        isWinning ? 'border-amber-500/60 shadow-lg shadow-amber-500/20' : 'border-slate-700/50'
      }`}
    >
      <div className="flex items-center justify-between mb-2">
        <span className="text-slate-400 text-xs font-medium">Card #{card.id.slice(-4).toUpperCase()}</span>
        <button
          onClick={() => onAutoMark(card.id)}
          className={`text-[10px] px-2 py-0.5 rounded font-medium transition-colors ${
            card.isAutoMarked ? 'bg-indigo-500/20 text-indigo-400' : 'bg-slate-700/50 text-slate-400 hover:text-white'
          }`}
        >
          Auto: {card.isAutoMarked ? 'ON' : 'OFF'}
        </button>
      </div>
      <div className="grid grid-cols-5 gap-0.5">
        {BINGO_LETTERS.map(letter => (
          <div key={letter} className="bg-indigo-600/80 text-center py-1 text-white text-xs font-bold rounded-sm">
            {letter}
          </div>
        ))}
        {card.numbers.map((row, ri) =>
          row.map((num, ci) => {
            const isFree = num === 0;
            const isMarked = card.markedNumbers.includes(num);
            const isCalled = calledNumbers.includes(num);
            const isNew = calledNumbers[calledNumbers.length - 1] === num && isCalled;

            return (
              <motion.button
                key={`${ri}-${ci}`}
                onClick={() => !isFree && onToggleMark(card.id, num)}
                whileTap={!isFree ? { scale: 0.9 } : undefined}
                animate={isNew ? { scale: [1, 1.15, 1] } : undefined}
                transition={isNew ? { duration: 0.4 } : undefined}
                className={`relative aspect-square flex items-center justify-center text-[10px] md:text-xs font-bold rounded-sm transition-all ${
                  isFree
                    ? 'bg-indigo-600 text-white'
                    : isMarked
                    ? 'bg-purple-600 text-white'
                    : isCalled
                    ? 'bg-slate-800 text-white ring-2 ring-amber-500/60'
                    : 'bg-slate-800/60 text-slate-300 hover:bg-slate-700/60'
                }`}
                disabled={isFree}
              >
                {isFree && <Star className="size-3 text-white" />}
                {!isFree && num}
                {isNew && !isMarked && (
                  <span className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 bg-amber-400 rounded-full" />
                )}
              </motion.button>
            );
          })
        )}
      </div>
      {isWinning && canClaim && (
        <motion.button
          animate={{ scale: [1, 1.03, 1] }}
          transition={{ repeat: Infinity, duration: 1.2 }}
          onClick={() => onClaim(card.id)}
          className="w-full mt-2 py-1.5 bg-gradient-to-r from-amber-500 to-orange-500 text-white text-xs font-bold rounded-lg"
        >
          CLAIM BINGO!
        </motion.button>
      )}
    </motion.div>
  );
}
