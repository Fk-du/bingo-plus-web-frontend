import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronLeft, Trophy, Flag, Sparkles, Star, CheckCircle, TriangleAlert,
  Volume2, VolumeOff, Mic, PartyPopper, ThumbsUp, Music, Smile
} from 'lucide-react';
import { Game, User } from '../types';
import { toast } from 'sonner';

interface LiveGameProps {
  game: Game;
  user: User;
  onBack: () => void;
}

// Map number to BINGO column letter
function getBingoLetter(n: number): string {
  if (n >= 1 && n <= 15) return 'B';
  if (n >= 16 && n <= 30) return 'I';
  if (n >= 31 && n <= 45) return 'N';
  if (n >= 46 && n <= 60) return 'G';
  return 'O';
}

// Speech synthesis for caller effect
function speakNumber(n: number, muted: boolean): void {
  if (muted || !window.speechSynthesis) return;
  const letter = getBingoLetter(n);
  const utterance = new SpeechSynthesisUtterance(`${letter}... ${n}!`);
  utterance.rate = 0.9;
  utterance.pitch = 1.15;
  utterance.volume = 0.85;
  // Pick a voice if available
  const voices = window.speechSynthesis.getVoices();
  const preferred = voices.find(v => v.lang.startsWith('en') && v.name.includes('Female'));
  if (preferred) utterance.voice = preferred;
  window.speechSynthesis.speak(utterance);
}

// Check if a 5x5 grid has a winning line (row, column, or diagonal)
function checkWinningPattern(marked: number[], card: number[][]): boolean {
  if (card.length !== 5 || card[0]?.length !== 5) return false;
  for (let r = 0; r < 5; r++) {
    if (card[r].every(n => n === 0 || marked.includes(n))) return true;
  }
  for (let c = 0; c < 5; c++) {
    if (card.every(row => row[c] === 0 || marked.includes(row[c]))) return true;
  }
  if (card.every((row, i) => row[i] === 0 || marked.includes(row[i]))) return true;
  if (card.every((row, i) => row[4 - i] === 0 || marked.includes(row[4 - i]))) return true;
  return false;
}

// Emoji config for reactions
const EMOJI_REACTIONS = [
  { emoji: '🎉', label: 'Celebrate' },
  { emoji: '🔥', label: 'Fire' },
  { emoji: '😢', label: 'Unlucky' },
  { emoji: '👑', label: 'King' },
  { emoji: '🎰', label: 'Jackpot' },
];

interface FloatingEmoji {
  id: number;
  emoji: string;
  x: number;
  y: number;
  rotation: number;
  scale: number;
}

const LiveGame: React.FC<LiveGameProps> = ({ game, user, onBack }) => {
  const [calledNumbers, setCalledNumbers] = useState<number[]>(game.calledNumbers);
  const [lastBall, setLastBall] = useState<number | null>(game.currentBall ?? null);
  const [card, setCard] = useState<number[][]>([]);
  const [marked, setMarked] = useState<number[]>([]);
  const [gameState, setGameState] = useState(game.state);
  const [isWinner, setIsWinner] = useState(false);
  const [showClaimModal, setShowClaimModal] = useState(false);
  const [claiming, setClaiming] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [floatingEmojis, setFloatingEmojis] = useState<FloatingEmoji[]>([]);
  const [showEmojiTray, setShowEmojiTray] = useState(false);
  const emojiIdRef = useRef(0);
  const prevBallRef = useRef<number | null>(null);

  // Generate a random bingo card
  useEffect(() => {
    const columns = [
      Array.from({ length: 15 }, (_, i) => i + 1),
      Array.from({ length: 15 }, (_, i) => i + 16),
      Array.from({ length: 15 }, (_, i) => i + 31),
      Array.from({ length: 15 }, (_, i) => i + 46),
      Array.from({ length: 15 }, (_, i) => i + 61),
    ];
    const newCard: number[][] = [[], [], [], [], []];
    for (let i = 0; i < 5; i++) {
      const col = columns[i].sort(() => Math.random() - 0.5).slice(0, 5);
      for (let j = 0; j < 5; j++) {
        newCard[j][i] = col[j];
      }
    }
    newCard[2][2] = 0;
    setCard(newCard);
    setMarked([0]);
  }, []);

  // Simulate calling numbers + TTS
  useEffect(() => {
    if (gameState === 'IN_PROGRESS') {
      const interval = setInterval(() => {
        setCalledNumbers(prev => {
          if (prev.length >= 75) return prev;
          let next: number;
          do {
            next = Math.floor(Math.random() * 75) + 1;
          } while (prev.includes(next));
          setLastBall(next);
          return [...prev, next];
        });
      }, 5000);
      return () => clearInterval(interval);
    }
  }, [gameState]);

  // Speak the new ball when it changes
  useEffect(() => {
    if (lastBall && lastBall !== prevBallRef.current) {
      speakNumber(lastBall, isMuted);
      prevBallRef.current = lastBall;
    }
  }, [lastBall, isMuted]);

  const toggleMark = useCallback((num: number) => {
    if (num === 0 || gameState !== 'IN_PROGRESS') return;
    setMarked(prev =>
      prev.includes(num) ? prev.filter(n => n !== num) : [...prev, num]
    );
  }, [gameState]);

  const handleClaimOpen = () => {
    const validMarks = marked.filter(n => n === 0 || calledNumbers.includes(n));
    if (validMarks.length >= 5 && checkWinningPattern(marked, card)) {
      setShowClaimModal(true);
    } else {
      toast.error('No valid winning pattern detected! Keep marking numbers.');
    }
  };

  const handleClaimConfirm = () => {
    setClaiming(true);
    setShowClaimModal(false);
    setGameState('CLAIM_PENDING');
    toast.info('Validating your Bingo claim...');
    setTimeout(() => {
      setIsWinner(true);
      setGameState('ENDED');
      toast.success('BINGO! You won the prize pool!', {
        icon: <Trophy className="w-5 h-5 text-amber-400" />,
      });
      setClaiming(false);
    }, 3000);
  };

  const startDemo = () => {
    setGameState('IN_PROGRESS');
    toast.success('Game started! Good luck.');
  };

  // Fire a floating emoji reaction
  const fireEmoji = useCallback((emoji: string) => {
    const id = ++emojiIdRef.current;
    const newEmoji: FloatingEmoji = {
      id,
      emoji,
      x: Math.random() * 60 + 20, // 20-80% horizontal
      y: 0,
      rotation: Math.random() * 60 - 30,
      scale: Math.random() * 0.4 + 0.8,
    };
    setFloatingEmojis(prev => [...prev, newEmoji]);
    // Remove after animation
    setTimeout(() => {
      setFloatingEmojis(prev => prev.filter(e => e.id !== id));
    }, 2500);
  }, []);

  return (
    <div className="space-y-6 pb-24">
      {/* Game Header */}
      <div className="flex items-center justify-between">
        <button onClick={onBack} className="p-2 hover:bg-slate-900 rounded-lg transition-colors active:scale-95">
          <ChevronLeft className="w-6 h-6" />
        </button>
        <div className="text-center">
          <h2 className="font-bold text-lg">Live Bingo</h2>
          <p className="text-[10px] text-purple-400 font-bold uppercase tracking-widest">
            {gameState === 'CLAIM_PENDING' ? 'CLAIM PENDING...' : gameState.replace('_', ' ')}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {/* Sound Toggle */}
          <button
            onClick={() => setIsMuted(!isMuted)}
            className="p-2 hover:bg-slate-900 rounded-lg transition-colors active:scale-95"
            title={isMuted ? 'Unmute caller' : 'Mute caller'}
          >
            {isMuted ? <VolumeOff className="w-5 h-5 text-slate-500" /> : <Volume2 className="w-5 h-5 text-amber-400" />}
          </button>
        </div>
      </div>

      {/* Current Ball Display */}
      <div className="relative flex justify-center py-8">
        <AnimatePresence mode="wait">
          {lastBall ? (
            <motion.div
              key={lastBall}
              initial={{ scale: 0.5, opacity: 0, rotate: -45 }}
              animate={{ scale: 1, opacity: 1, rotate: 0 }}
              exit={{ scale: 1.5, opacity: 0, y: 50 }}
              className="w-24 h-24 rounded-full bg-gradient-to-br from-white to-slate-200 shadow-2xl shadow-white/20 border-4 border-amber-400 flex items-center justify-center"
            >
              <div className="text-center">
                <span className="text-[11px] font-black text-purple-600 block leading-none">{getBingoLetter(lastBall)}</span>
                <span className="text-3xl font-black text-slate-950 leading-none">{lastBall}</span>
              </div>
            </motion.div>
          ) : (
            <div className="w-24 h-24 rounded-full bg-slate-900 border-4 border-slate-800 border-dashed flex items-center justify-center">
              <span className="text-slate-600 font-bold text-2xl">?</span>
            </div>
          )}
        </AnimatePresence>
        {/* Called numbers history */}
        <div className="absolute bottom-0 flex gap-1 px-4 overflow-x-auto max-w-full">
          {calledNumbers.slice(-10).reverse().map((n, i) => (
            <div
              key={i}
              className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border shrink-0 ${
                i === 0
                  ? 'bg-amber-500/20 border-amber-500 text-amber-500'
                  : 'bg-slate-900 border-slate-700 text-slate-400'
              }`}
            >
              {n}
            </div>
          ))}
        </div>
        {/* Caller mic indicator */}
        {!isMuted && gameState === 'IN_PROGRESS' && lastBall && (
          <motion.div
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="absolute -top-2 right-1/4"
          >
            <div className="flex items-center gap-1 px-2 py-0.5 bg-purple-600/30 rounded-full border border-purple-500/40">
              <Mic className="w-3 h-3 text-purple-400" />
              <span className="text-[9px] text-purple-300 font-semibold">CALLER</span>
            </div>
          </motion.div>
        )}
      </div>

      {/* Responsive Bingo Card */}
      <div className="flex justify-center">
        <div className="w-full max-w-[min(90vw,420px)] bg-slate-900 p-2 rounded-3xl border border-slate-800 shadow-xl">
          <div className="grid grid-cols-5 gap-[2px] mb-[2px]">
            {['B', 'I', 'N', 'G', 'O'].map(letter => (
              <div
                key={letter}
                className="h-8 sm:h-10 flex items-center justify-center font-black text-lg sm:text-xl text-purple-500"
              >
                {letter}
              </div>
            ))}
          </div>
          <div className="grid grid-cols-5 gap-[2px]">
            {card.flat().map((num, i) => {
              const isFree = num === 0;
              const isMarked = marked.includes(num);
              const isCalled = calledNumbers.includes(num);
              const isNewCall = isCalled && !isMarked && !isFree;
              return (
                <button
                  key={i}
                  onClick={() => toggleMark(num)}
                  disabled={gameState === 'ENDED' || gameState === 'CLAIM_PENDING'}
                  className={`
                    aspect-square rounded-xl flex items-center justify-center
                    text-[clamp(10px,3.5vw,18px)] font-bold transition-all duration-150 relative
                    ${isFree ? 'bg-indigo-600 text-white' : ''}
                    ${!isFree && isMarked ? 'bg-purple-600 text-white shadow-lg shadow-purple-600/30 scale-[0.93]' : ''}
                    ${!isFree && !isMarked && !isCalled ? 'bg-slate-800 text-slate-300 hover:bg-slate-700' : ''}
                    ${!isFree && !isMarked && isCalled ? 'bg-slate-800 text-slate-300 ring-2 ring-amber-500/60' : ''}
                    ${gameState === 'ENDED' || gameState === 'CLAIM_PENDING' ? 'opacity-80' : 'active:scale-90'}
                  `}
                >
                  {isFree ? (
                    <Star className="w-4 h-4 sm:w-6 sm:h-6 fill-current" />
                  ) : (
                    num
                  )}
                  {isNewCall && (
                    <div className="absolute -top-1 -right-1 w-3.5 h-3.5 sm:w-4 sm:h-4 bg-amber-500 rounded-full flex items-center justify-center border-2 border-slate-900">
                      <span className="text-[8px] font-bold text-white">!</span>
                    </div>
                  )}
                  {isMarked && isCalled && !isFree && (
                    <div className="absolute -top-1 -right-1 w-3.5 h-3.5 sm:w-4 sm:h-4 bg-green-500 rounded-full flex items-center justify-center border-2 border-slate-900">
                      <CheckCircle className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-white" />
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex gap-4">
        {gameState === 'REGISTRATION_OPEN' ? (
          <button
            onClick={startDemo}
            className="flex-1 bg-gradient-to-r from-purple-600 to-indigo-600 h-14 rounded-2xl font-bold text-lg shadow-lg active:scale-95 transition-transform"
          >
            Start Game (Demo)
          </button>
        ) : gameState === 'IN_PROGRESS' ? (
          <button
            onClick={handleClaimOpen}
            className="flex-1 bg-gradient-to-r from-amber-500 to-orange-600 h-14 rounded-2xl font-bold text-lg shadow-lg active:scale-95 transition-transform flex items-center justify-center gap-2"
          >
            <Flag className="w-5 h-5" />
            CLAIM BINGO!
          </button>
        ) : claiming ? (
          <div className="flex-1 bg-purple-600/30 text-purple-400 border border-purple-500/30 h-14 rounded-2xl flex items-center justify-center gap-2 font-bold">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
            >
              <Sparkles className="w-5 h-5" />
            </motion.div>
            Validating...
          </div>
        ) : isWinner ? (
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="flex-1 bg-green-500/20 text-green-400 border border-green-500/30 h-14 rounded-2xl flex items-center justify-center gap-2 font-bold"
          >
            <Trophy className="w-6 h-6" />
            YOU WON $450!
          </motion.div>
        ) : (
          <button
            onClick={onBack}
            className="flex-1 bg-slate-800 h-14 rounded-2xl font-bold text-lg active:scale-95 transition-transform"
          >
            Back to Lobby
          </button>
        )}
      </div>

      {/* Winning Pattern Info */}
      <div className="bg-slate-900/50 p-4 rounded-2xl border border-slate-800 flex items-center gap-4">
        <div className="w-12 h-12 bg-purple-500/10 rounded-xl flex items-center justify-center shrink-0">
          <Star className="w-6 h-6 text-purple-400" />
        </div>
        <div className="min-w-0">
          <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">Winning Pattern</p>
          <p className="font-bold truncate">{game.winningPattern.replace('_', ' ')}</p>
        </div>
        <div className="ml-auto text-right shrink-0">
          <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">Prize Pool</p>
          <p className="font-bold text-amber-500">$1,250</p>
        </div>
      </div>

      {/* Floating Emoji Reactions Layer */}
      <div className="fixed inset-0 pointer-events-none z-30 overflow-hidden">
        <AnimatePresence>
          {floatingEmojis.map(fe => (
            <motion.div
              key={fe.id}
              initial={{ opacity: 0, y: 0, x: `${fe.x}vw`, scale: 0.3, rotate: 0 }}
              animate={{
                opacity: [0, 1, 1, 0.8, 0],
                y: [0, -60, -120, -200, -320],
                scale: [0.3, fe.scale, fe.scale, fe.scale * 0.9, 0.5],
                rotate: [0, fe.rotation, fe.rotation * 1.5, fe.rotation * 2, fe.rotation * 3],
              }}
              exit={{ opacity: 0, scale: 0 }}
              transition={{ duration: 2.5, ease: 'easeOut' }}
              className="absolute bottom-24 text-4xl will-change-transform"
              style={{ left: `${fe.x}vw` }}
            >
              {fe.emoji}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Emoji Reaction Tray */}
      <AnimatePresence>
        {showEmojiTray && (
          <motion.div
            initial={{ opacity: 0, y: 80 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 80 }}
            className="fixed bottom-24 left-4 right-4 z-40"
          >
            <div className="bg-slate-900/95 backdrop-blur-lg border border-slate-700 rounded-2xl p-3 shadow-2xl shadow-purple-500/10">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Smile className="w-3.5 h-3.5" />
                  Reactions
                </span>
                <button
                  onClick={() => setShowEmojiTray(false)}
                  className="text-xs text-slate-500 hover:text-white transition-colors"
                >
                  Close
                </button>
              </div>
              <div className="flex gap-2 justify-center">
                {EMOJI_REACTIONS.map((reaction) => (
                  <button
                    key={reaction.emoji}
                    onClick={() => {
                      fireEmoji(reaction.emoji);
                      setShowEmojiTray(false);
                    }}
                    className="w-12 h-12 bg-slate-800 hover:bg-slate-700 rounded-xl flex items-center justify-center text-2xl active:scale-90 transition-all border border-slate-700 hover:border-purple-500/50"
                    title={reaction.label}
                  >
                    {reaction.emoji}
                  </button>
                ))}
              </div>
              <div className="flex justify-center mt-2">
                <button
                  onClick={() => {
                    fireEmoji('🎉');
                    fireEmoji('🔥');
                    setShowEmojiTray(false);
                  }}
                  className="text-xs px-3 py-1.5 bg-purple-600/20 text-purple-400 rounded-full border border-purple-500/30 hover:bg-purple-600/30 transition-all active:scale-95"
                >
                  <PartyPopper className="w-3 h-3 inline mr-1" />
                  Quick Party
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Emoji Toggle Button (fixed bottom) */}
      {gameState === 'IN_PROGRESS' && (
        <motion.button
          whileTap={{ scale: 0.9 }}
          onClick={() => setShowEmojiTray(prev => !prev)}
          className="fixed bottom-20 right-4 z-30 w-12 h-12 bg-gradient-to-br from-purple-600 to-indigo-600 rounded-full flex items-center justify-center shadow-xl shadow-purple-600/40 border-2 border-purple-400/30 active:scale-90 transition-transform"
          title="Send reaction"
        >
          <Smile className="w-5 h-5 text-white" />
        </motion.button>
      )}

      {/* Claim Bingo Confirmation Modal */}
      <AnimatePresence>
        {showClaimModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-black/70 backdrop-blur-sm"
            onClick={() => setShowClaimModal(false)}
          >
            <motion.div
              initial={{ scale: 0.85, opacity: 0, y: 40 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.85, opacity: 0, y: 40 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              onClick={e => e.stopPropagation()}
              className="bg-slate-900 border border-slate-700 rounded-3xl p-6 w-full max-w-sm shadow-2xl shadow-purple-500/10"
            >
              <div className="flex flex-col items-center text-center mb-6">
                <motion.div
                  initial={{ scale: 0, rotate: -20 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: 'spring', damping: 15, stiffness: 200, delay: 0.1 }}
                  className="w-16 h-16 bg-gradient-to-br from-amber-400 to-orange-600 rounded-2xl flex items-center justify-center mb-4 shadow-lg shadow-amber-500/30"
                >
                  <Flag className="w-8 h-8 text-white" />
                </motion.div>
                <h3 className="text-xl font-black text-white mb-1">Claim Bingo?</h3>
                <p className="text-sm text-slate-400 max-w-[250px]">
                  You're about to submit your bingo claim. Make sure all your numbers are marked correctly!
                </p>
              </div>
              <div className="bg-slate-800/50 rounded-2xl p-4 mb-6 border border-slate-700">
                <div className="flex items-center gap-3">
                  <TriangleAlert className="w-5 h-5 text-amber-400 shrink-0" />
                  <p className="text-xs text-slate-300">
                    False claims may result in penalties. Verify your card before confirming.
                  </p>
                </div>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowClaimModal(false)}
                  className="flex-1 h-12 bg-slate-800 text-slate-300 rounded-xl font-bold text-sm active:scale-95 transition-transform border border-slate-700"
                >
                  Cancel
                </button>
                <button
                  onClick={handleClaimConfirm}
                  className="flex-1 h-12 bg-gradient-to-r from-amber-500 to-orange-600 rounded-xl font-bold text-sm text-white shadow-lg active:scale-95 transition-transform"
                >
                  Yes, Claim!
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default LiveGame;