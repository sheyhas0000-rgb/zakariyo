/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Building2, Users, User, RotateCcw, CheckCircle2, XCircle, ArrowLeft, Construction, Hammer, HardHat, Heart, Delete, Send } from 'lucide-react';
import confetti from 'canvas-confetti';

type Difficulty = 'oson' | 'ortacha' | 'qiyin';
type Operation = '+' | '-' | '*' | '/';

interface Question {
  num1: number;
  num2: number;
  operation: Operation;
  answer: number;
}

interface PlayerState {
  id: number;
  floors: number;
  lives: number;
  input: string;
  currentQuestion: Question | null;
  feedback: 'correct' | 'wrong' | null;
  isGameOver: boolean;
  timeLeft: number;
}

const INITIAL_PLAYER_STATE = (id: number): PlayerState => ({
  id,
  floors: 0,
  lives: 3,
  input: '',
  currentQuestion: null,
  feedback: null,
  isGameOver: false,
  timeLeft: 15,
});

export default function App() {
  const [gameMode, setGameMode] = useState<'single' | 'multi' | null>(null);
  const [gameState, setGameState] = useState<'menu' | 'playing' | 'gameOver'>('menu');
  const [difficulty, setDifficulty] = useState<Difficulty>('oson');
  const [players, setPlayers] = useState<PlayerState[]>([]);

  const generateQuestion = useCallback((diff: Difficulty): Question => {
    let num1 = 0;
    let num2 = 0;
    const ops: Operation[] = ['+', '-', '*', '/'];
    const operation = ops[Math.floor(Math.random() * ops.length)];

    switch (diff) {
      case 'oson':
        num1 = Math.floor(Math.random() * 10) + 1;
        num2 = Math.floor(Math.random() * 10) + 1;
        break;
      case 'ortacha':
        num1 = Math.floor(Math.random() * 20) + 1;
        num2 = Math.floor(Math.random() * 20) + 1;
        break;
      case 'qiyin':
        num1 = Math.floor(Math.random() * 50) + 1;
        num2 = Math.floor(Math.random() * 50) + 1;
        break;
    }

    let answer = 0;
    if (operation === '+') answer = num1 + num2;
    else if (operation === '-') {
      if (num1 < num2) [num1, num2] = [num2, num1];
      answer = num1 - num2;
    }
    else if (operation === '*') {
      num1 = Math.floor(Math.random() * (diff === 'oson' ? 6 : 10)) + 1;
      num2 = Math.floor(Math.random() * (diff === 'oson' ? 5 : 10)) + 1;
      answer = num1 * num2;
    }
    else if (operation === '/') {
      num2 = Math.floor(Math.random() * (diff === 'oson' ? 5 : 10)) + 1;
      answer = Math.floor(Math.random() * (diff === 'oson' ? 5 : 10)) + 1;
      num1 = num2 * answer;
    }

    return { num1, num2, operation, answer };
  }, []);

  const startGame = (diff: Difficulty, mode: 'single' | 'multi') => {
    setDifficulty(diff);
    setGameMode(mode);
    const initialPlayers = mode === 'single' 
      ? [INITIAL_PLAYER_STATE(1)] 
      : [INITIAL_PLAYER_STATE(1), INITIAL_PLAYER_STATE(2)];
    
    setPlayers(initialPlayers.map(p => ({
      ...p,
      currentQuestion: generateQuestion(diff)
    })));
    setGameState('playing');
  };

  const handleKeypadPress = (playerId: number, key: string) => {
    setPlayers(prev => prev.map(p => {
      if (p.id !== playerId || p.isGameOver || p.feedback) return p;

      if (key === 'DEL') {
        return { ...p, input: p.input.slice(0, -1) };
      } else if (key === 'ENTER') {
        return p; // Handled separately in submit
      } else {
        if (p.input.length >= 5) return p;
        return { ...p, input: p.input + key };
      }
    }));
  };

  const submitAnswer = (playerId: number) => {
    setPlayers(prev => prev.map(p => {
      if (p.id !== playerId || p.isGameOver || p.feedback || p.input === '') return p;

      const numericInput = parseInt(p.input);
      if (numericInput === p.currentQuestion?.answer) {
        confetti({
          particleCount: 25,
          spread: 50,
          origin: { x: playerId === 1 ? (gameMode === 'multi' ? 0.25 : 0.5) : 0.75, y: 0.6 },
          colors: ['#fbbf24', '#f59e0b', '#d97706']
        });

        return {
          ...p,
          floors: p.floors + 1,
          feedback: 'correct',
          input: '',
          timeLeft: Math.min(p.timeLeft + 3, 15),
        };
      } else {
        const newLives = p.lives - 1;
        return {
          ...p,
          lives: newLives,
          feedback: 'wrong',
          input: '',
          isGameOver: newLives <= 0,
        };
      }
    }));

    setTimeout(() => {
      setPlayers(prev => prev.map(p => {
        if (p.id !== playerId || p.isGameOver) return p;
        if (p.feedback === 'correct') {
          return {
            ...p,
            feedback: null,
            currentQuestion: generateQuestion(difficulty)
          };
        } else if (p.feedback === 'wrong') {
          return {
            ...p,
            feedback: null,
            currentQuestion: generateQuestion(difficulty)
          };
        }
        return p;
      }));
    }, 600);
  };

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (gameState === 'playing') {
      timer = setInterval(() => {
        setPlayers(prev => {
          const next = prev.map(p => {
            if (p.isGameOver || p.timeLeft <= 0) return { ...p, isGameOver: true, timeLeft: 0 };
            return { ...p, timeLeft: p.timeLeft - 1 };
          });
          if (next.every(p => p.isGameOver)) {
            setGameState('gameOver');
          }
          return next;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [gameState]);

  return (
    <div className="min-h-screen bg-[#020617] text-slate-50 font-sans selection:bg-yellow-500/30 overflow-hidden relative">
      {/* High-Quality City Background */}
      <div className="absolute inset-0 z-0">
        <img 
          src="https://images.unsplash.com/photo-1541888946425-d81bb19480c5?q=80&w=2000&auto=format&fit=crop" 
          alt="Construction Site" 
          className="w-full h-full object-cover opacity-30"
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#020617]/95 via-[#020617]/60 to-[#020617]" />
      </div>

      <div className="relative z-10 flex flex-col h-screen max-w-[1920px] mx-auto overflow-hidden">
        <main className="flex-1 flex flex-col overflow-hidden">
          <AnimatePresence mode="wait">
            {gameState === 'menu' && (
              <motion.div
                key="menu"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="flex-1 flex flex-col items-center justify-center p-12 space-y-12"
              >
                <div className="text-center space-y-6">
                  <div className="relative inline-block">
                    <motion.div
                      animate={{ rotate: [0, 5, -5, 0] }}
                      transition={{ repeat: Infinity, duration: 4 }}
                      className="p-8 bg-yellow-500/10 rounded-[3rem] border border-yellow-500/20"
                    >
                      <Building2 className="w-24 h-24 text-yellow-500" />
                    </motion.div>
                    <motion.div
                      animate={{ y: [0, -10, 0] }}
                      transition={{ repeat: Infinity, duration: 2 }}
                      className="absolute -top-4 -right-4 p-4 bg-blue-500 rounded-2xl shadow-xl"
                    >
                      <Hammer className="w-8 h-8 text-white" />
                    </motion.div>
                  </div>
                  <h2 className="text-8xl font-black tracking-tighter leading-tight">
                    MATH MASTER <br />
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 via-orange-400 to-yellow-600">
                      BINONI SEN QUR!
                    </span>
                  </h2>
                  <p className="text-slate-400 text-2xl font-medium max-w-3xl mx-auto">
                    Misollarni yech va uyingni osmongacha ko'tar. 
                    Senda 3 ta imkoniyat bor!
                  </p>
                </div>

                <div className="w-full max-w-3xl space-y-12">
                  <div className="grid grid-cols-2 gap-8">
                    <button
                      onClick={() => startGame('oson', 'single')}
                      className="flex flex-col items-center gap-6 p-12 rounded-[4rem] bg-slate-900/80 border-2 border-white/5 hover:border-yellow-500/50 transition-all group backdrop-blur-md shadow-2xl"
                    >
                      <div className="p-6 bg-white/5 rounded-3xl group-hover:bg-yellow-500/20 transition-colors">
                        <User className="w-16 h-16 text-slate-400 group-hover:text-yellow-400" />
                      </div>
                      <span className="font-black uppercase tracking-[0.3em] text-lg">Yakka Tartib</span>
                    </button>
                    <button
                      onClick={() => startGame('oson', 'multi')}
                      className="flex flex-col items-center gap-6 p-12 rounded-[4rem] bg-slate-900/80 border-2 border-white/5 hover:border-blue-500/50 transition-all group backdrop-blur-md shadow-2xl"
                    >
                      <div className="p-6 bg-white/5 rounded-3xl group-hover:bg-blue-500/20 transition-colors">
                        <Users className="w-16 h-16 text-slate-400 group-hover:text-blue-400" />
                      </div>
                      <span className="font-black uppercase tracking-[0.3em] text-lg">Ikki O'yinchi</span>
                    </button>
                  </div>

                  <div className="flex justify-center gap-6">
                    {(['oson', 'ortacha', 'qiyin'] as Difficulty[]).map((diff) => (
                      <button
                        key={diff}
                        onClick={() => setDifficulty(diff)}
                        className={`px-12 py-5 rounded-2xl font-black text-lg uppercase tracking-[0.3em] transition-all ${
                          difficulty === diff 
                            ? 'bg-yellow-500 text-slate-900 shadow-2xl shadow-yellow-500/40 scale-110' 
                            : 'bg-slate-900/50 text-slate-500 border border-white/10'
                        }`}
                      >
                        {diff === 'ortacha' ? "O'rtacha" : diff}
                      </button>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {gameState === 'playing' && (
              <motion.div
                key="playing"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex-1 flex divide-x-4 divide-yellow-500/20"
              >
                {players.map((player) => (
                  <div key={player.id} className="flex-1 flex flex-col relative overflow-hidden">
                    {/* Top Status Bar */}
                    <div className="absolute top-0 left-0 right-0 z-40 p-6 flex justify-between items-start pointer-events-none">
                      <div className="flex items-center gap-4 pointer-events-auto">
                        <div className={`w-16 h-16 rounded-2xl flex items-center justify-center font-black text-2xl shadow-2xl ${player.id === 1 ? 'bg-yellow-500 text-slate-900' : 'bg-blue-500 text-white'}`}>
                          P{player.id}
                        </div>
                        <div className="bg-slate-900/80 backdrop-blur-md p-3 rounded-2xl border border-white/10 shadow-xl">
                          <div className="flex gap-1 mb-1">
                            {Array.from({ length: 3 }).map((_, i) => (
                              <Heart 
                                key={i} 
                                className={`w-5 h-5 ${i < player.lives ? 'text-red-500 fill-red-500' : 'text-slate-700'}`} 
                              />
                            ))}
                          </div>
                          <p className="text-2xl font-black tabular-nums leading-none">{player.floors} QAVAT</p>
                        </div>
                      </div>
                      
                      <div className="flex flex-col items-end gap-4">
                        <div className={`bg-slate-900/80 backdrop-blur-md px-6 py-3 rounded-2xl border border-white/10 shadow-xl pointer-events-auto ${player.timeLeft < 5 ? 'text-red-500 animate-pulse' : 'text-yellow-500'}`}>
                          <p className="text-[10px] font-black uppercase tracking-widest text-center opacity-50">VAQT</p>
                          <p className="text-4xl font-black tabular-nums leading-none">{player.timeLeft}s</p>
                        </div>
                        {player.id === 1 && (
                          <button 
                            onClick={() => setGameState('menu')}
                            className="pointer-events-auto p-4 bg-slate-900/80 hover:bg-red-500/20 border border-white/10 rounded-2xl transition-all active:scale-90 shadow-xl"
                          >
                            <ArrowLeft className="w-6 h-6" />
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Construction Site Visualization */}
                    <div className="flex-1 relative flex flex-col-reverse items-center p-8 overflow-hidden bg-slate-950/40">
                      {/* Scaffolding / Grid Background */}
                      <div className="absolute inset-0 pointer-events-none opacity-20">
                        <div className="absolute inset-0" style={{ 
                          backgroundImage: `linear-gradient(to right, #eab308 1px, transparent 1px), linear-gradient(to bottom, #eab308 1px, transparent 1px)`,
                          backgroundSize: '40px 40px'
                        }} />
                        <div className="absolute left-1/2 -translate-x-1/2 w-80 h-full border-x-8 border-yellow-600/30" />
                      </div>
                      
                      {/* The Building */}
                      <div className="w-64 flex flex-col-reverse gap-1 z-10">
                        {/* Foundation */}
                        <div className="h-14 bg-slate-800 rounded-t-2xl border-x-4 border-t-4 border-slate-600 shadow-2xl relative overflow-hidden">
                          <div className="absolute inset-0 bg-[repeating-linear-gradient(45deg,transparent,transparent_10px,rgba(234,179,8,0.05)_10px,rgba(234,179,8,0.05)_20px)]" />
                          <div className="absolute inset-0 flex items-center justify-center">
                            <span className="text-xs font-black text-slate-500 uppercase tracking-widest">P{player.id} POYDEVOR</span>
                          </div>
                        </div>
                        
                        {/* Floors */}
                        <AnimatePresence initial={false}>
                          {Array.from({ length: player.floors }).map((_, i) => (
                            <motion.div
                              key={i}
                              initial={{ y: -300, opacity: 0, scale: 1.5, rotate: 10 }}
                              animate={{ y: 0, opacity: 1, scale: 1, rotate: 0 }}
                              exit={{ 
                                x: i % 2 === 0 ? -500 : 500, 
                                rotate: i % 2 === 0 ? -120 : 120, 
                                opacity: 0,
                                transition: { duration: 1.2, ease: "backIn" }
                              }}
                              className="h-20 bg-gradient-to-b from-slate-600 to-slate-800 border-2 border-slate-500 rounded-xl relative flex items-center justify-between px-8 shadow-2xl group"
                            >
                              <div className="absolute inset-0 bg-white/5 group-hover:bg-white/10 transition-colors" />
                              
                              {/* Windows with Glow */}
                              <div className="flex gap-4">
                                <div className="w-10 h-12 bg-yellow-200/30 rounded-lg shadow-[0_0_20px_rgba(254,240,138,0.2)] border border-white/10" />
                                <div className="w-10 h-12 bg-yellow-200/30 rounded-lg shadow-[0_0_20px_rgba(254,240,138,0.2)] border border-white/10" />
                              </div>
                              <div className="flex gap-4">
                                <div className="w-10 h-12 bg-yellow-200/30 rounded-lg shadow-[0_0_20px_rgba(254,240,138,0.2)] border border-white/10" />
                                <div className="w-10 h-12 bg-yellow-200/30 rounded-lg shadow-[0_0_20px_rgba(254,240,138,0.2)] border border-white/10" />
                              </div>
                              
                              {/* Floor Number Label */}
                              <div className="absolute -left-20 text-sm font-black text-yellow-500/50 tabular-nums">#{i + 1}</div>
                            </motion.div>
                          ))}
                        </AnimatePresence>
                      </div>

                      {/* Ground/Base */}
                      <div className="w-full h-20 bg-slate-900 border-t-8 border-yellow-600/40 z-20 flex items-center justify-center gap-16">
                        <motion.div animate={{ y: [0, -8, 0] }} transition={{ repeat: Infinity, duration: 2 }}>
                          <HardHat className="w-10 h-10 text-yellow-500/30" />
                        </motion.div>
                        <motion.div animate={{ y: [0, -8, 0] }} transition={{ repeat: Infinity, duration: 2, delay: 0.5 }}>
                          <Hammer className="w-10 h-10 text-yellow-500/30" />
                        </motion.div>
                        <motion.div animate={{ y: [0, -8, 0] }} transition={{ repeat: Infinity, duration: 2, delay: 1 }}>
                          <Construction className="w-10 h-10 text-yellow-500/30" />
                        </motion.div>
                      </div>
                    </div>

                    {/* Controls & Question */}
                    <div className="flex-shrink-0 bg-slate-900/95 backdrop-blur-3xl border-t-4 border-yellow-500/30 p-8 space-y-6 z-30 shadow-[0_-20px_50px_rgba(0,0,0,0.5)]">
                      {player.isGameOver ? (
                        <div className="h-[380px] flex flex-col items-center justify-center text-center space-y-6">
                          <motion.div 
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            className="p-8 bg-red-500/10 rounded-full border-2 border-red-500/20"
                          >
                            <XCircle className="w-24 h-24 text-red-500" />
                          </motion.div>
                          <div>
                            <h3 className="font-black text-5xl uppercase tracking-tighter text-red-500">BINO QULADI!</h3>
                            <p className="text-slate-400 font-bold uppercase tracking-[0.3em] text-lg mt-2">O'yin tugadi</p>
                          </div>
                        </div>
                      ) : (
                        <div className="space-y-6">
                          {player.currentQuestion && (
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
                              <div className="space-y-6">
                                <div className="text-center py-8 bg-white/5 rounded-[3rem] border-2 border-white/10 shadow-inner">
                                  <div className="text-7xl font-black tracking-tighter">
                                    {player.currentQuestion.num1} 
                                    <span className="text-yellow-500 mx-4">
                                      {player.currentQuestion.operation === '*' ? '×' : player.currentQuestion.operation === '/' ? '÷' : player.currentQuestion.operation}
                                    </span> 
                                    {player.currentQuestion.num2}
                                  </div>
                                  <div className="mt-4 h-16 flex items-center justify-center bg-slate-950/50 mx-8 rounded-2xl border border-white/5">
                                    <span className="text-5xl font-black text-blue-400 tracking-[0.5em]">
                                      {player.input || '?'}
                                    </span>
                                  </div>
                                </div>
                              </div>
                              
                              {/* Numeric Keypad */}
                              <div className="grid grid-cols-3 gap-3">
                                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((num) => (
                                  <button
                                    key={num}
                                    onClick={() => handleKeypadPress(player.id, num.toString())}
                                    className={`py-5 rounded-2xl bg-slate-800 border-2 border-white/5 font-black text-3xl hover:bg-slate-700 hover:border-yellow-500/50 transition-all active:scale-90 shadow-xl ${num === 0 ? 'col-span-1' : ''}`}
                                  >
                                    {num}
                                  </button>
                                ))}
                                <button
                                  onClick={() => handleKeypadPress(player.id, 'DEL')}
                                  className="py-5 rounded-2xl bg-red-500/10 border-2 border-red-500/20 text-red-400 flex items-center justify-center hover:bg-red-500/20 transition-all active:scale-90"
                                >
                                  <Delete className="w-8 h-8" />
                                </button>
                                <button
                                  onClick={() => submitAnswer(player.id)}
                                  className="py-5 rounded-2xl bg-yellow-500 text-slate-900 flex items-center justify-center hover:bg-yellow-400 transition-all active:scale-90 shadow-lg shadow-yellow-500/20"
                                >
                                  <Send className="w-8 h-8" />
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Feedback Overlay */}
                    <AnimatePresence>
                      {player.feedback && (
                        <motion.div
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          className={`absolute inset-0 z-50 flex items-center justify-center pointer-events-none ${
                            player.feedback === 'correct' ? 'bg-yellow-500/10' : 'bg-red-500/20'
                          }`}
                        >
                          <motion.div
                            initial={{ scale: 0, rotate: -20 }}
                            animate={{ scale: 1, rotate: 0 }}
                            className="flex flex-col items-center gap-4"
                          >
                            {player.feedback === 'correct' ? (
                              <>
                                <CheckCircle2 className="w-32 h-32 text-yellow-400 drop-shadow-[0_0_20px_rgba(250,204,21,0.4)]" />
                                <span className="text-4xl font-black text-yellow-400 tracking-tighter uppercase">+1 QAVAT!</span>
                              </>
                            ) : (
                              <>
                                <XCircle className="w-32 h-32 text-red-500" />
                                <span className="text-4xl font-black text-red-500 tracking-tighter uppercase">-1 JON!</span>
                              </>
                            )}
                          </motion.div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                ))}
              </motion.div>
            )}

            {gameState === 'gameOver' && (
              <motion.div
                key="gameOver"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex-1 flex flex-col items-center justify-center p-12 space-y-16"
              >
                <div className="text-center space-y-6">
                  <div className="inline-block p-10 bg-red-500/10 rounded-[3rem] border border-red-500/20 mb-4">
                    <Construction className="w-24 h-24 text-red-500" />
                  </div>
                  <h2 className="text-7xl font-black tracking-tighter">Qurilish Yakunlandi</h2>
                  <p className="text-slate-400 text-2xl font-medium">Bino balandligini ko'ring!</p>
                </div>

                <div className="grid grid-cols-2 gap-12 w-full max-w-3xl">
                  {players.map(p => (
                    <div key={p.id} className="text-center space-y-4 p-12 bg-slate-900/80 rounded-[3rem] border border-white/5 backdrop-blur-md">
                      <p className="text-xs font-black uppercase tracking-[0.3em] text-slate-500">O'yinchi {p.id}</p>
                      <div className="flex flex-col items-center">
                        <span className="text-8xl font-black text-yellow-500 leading-none">{p.floors}</span>
                        <span className="text-xl font-black uppercase tracking-widest text-slate-400">Qavat</span>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex gap-6 w-full max-w-xl">
                  <button
                    onClick={() => startGame(difficulty, gameMode || 'single')}
                    className="flex-1 py-6 rounded-[2rem] bg-yellow-500 text-slate-900 font-black text-2xl hover:bg-yellow-400 transition-all shadow-2xl shadow-yellow-500/20 flex items-center justify-center gap-4"
                  >
                    <RotateCcw className="w-8 h-8" />
                    YANA QURAMIZ
                  </button>
                  <button
                    onClick={() => setGameState('menu')}
                    className="flex-1 py-6 rounded-[2rem] bg-slate-900 border border-white/10 font-black text-2xl hover:bg-slate-800 transition-all"
                  >
                    MENYU
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
