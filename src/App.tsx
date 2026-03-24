/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Music, Play, BookOpen, Brain, Activity, Home, ChevronLeft, Volume2, Settings, Square, Trash2, PlayCircle, PauseCircle } from 'lucide-react';
import { GameMode, InstrumentType, Monster, BeatStep } from './types';
import { MONSTERS } from './constants';
import { soundService } from './services/soundService';

// --- Sub-components ---

const BeatMaker = ({ instrument }: { instrument: InstrumentType }) => {
  const [steps, setSteps] = useState<(string | null)[]>(Array(8).fill(null));
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentStep, setCurrentStep] = useState(-1);
  const [bpm, setBpm] = useState(120);

  useEffect(() => {
    let interval: any;
    if (isPlaying) {
      interval = setInterval(() => {
        setCurrentStep((prev) => {
          const next = (prev + 1) % 8;
          const monsterId = steps[next];
          if (monsterId) {
            const monster = MONSTERS.find(m => m.id === monsterId);
            if (monster) soundService.playNote(monster.frequency, instrument);
          }
          return next;
        });
      }, (60 / bpm) * 1000 / 2); // 8th notes
    } else {
      setCurrentStep(-1);
    }
    return () => clearInterval(interval);
  }, [isPlaying, steps, bpm, instrument]);

  const toggleStep = (index: number, monsterId: string) => {
    setSteps(prev => {
      const next = [...prev];
      next[index] = next[index] === monsterId ? null : monsterId;
      return next;
    });
  };

  return (
    <div className="space-y-8 sm:space-y-12">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
        <div className="space-y-1">
          <h2 className="text-3xl sm:text-4xl font-serif italic">Beat Maker</h2>
          <p className="text-white/60 text-sm sm:text-base">Create a loop by placing monsters on the grid.</p>
        </div>
        <div className="flex items-center gap-3 sm:gap-4">
          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className="p-3 sm:p-4 bg-orange-500 rounded-full hover:bg-orange-600 transition-colors shadow-lg shadow-orange-500/20"
          >
            {isPlaying ? <PauseCircle className="w-6 h-6 sm:w-8 sm:h-8" /> : <PlayCircle className="w-6 h-6 sm:w-8 sm:h-8" />}
          </button>
          <button
            onClick={() => setSteps(Array(8).fill(null))}
            className="p-3 sm:p-4 bg-white/10 rounded-full hover:bg-white/20 transition-colors"
          >
            <Trash2 className="w-5 h-5 sm:w-6 sm:h-6" />
          </button>
        </div>
      </div>

      <div className="overflow-x-auto pb-4 -mx-4 px-4 sm:mx-0 sm:px-0 custom-scrollbar">
        <div className="grid grid-cols-8 gap-2 sm:gap-4 min-w-[600px] sm:min-w-0">
          {Array(8).fill(0).map((_, i) => (
            <div key={i} className="space-y-3 sm:space-y-4">
              <motion.div 
                animate={currentStep === i ? {
                  scaleY: [1, 2, 1],
                  backgroundColor: ["rgba(255,255,255,0.1)", "#f97316", "rgba(255,255,255,0.1)"]
                } : {}}
                className={`h-1 rounded-full transition-colors ${currentStep === i ? 'bg-orange-500 shadow-[0_0_10px_rgba(249,115,22,0.5)]' : 'bg-white/10'}`} 
              />
              <div className="flex flex-col gap-2 max-h-[240px] overflow-y-auto no-scrollbar py-1">
                {MONSTERS.map((monster) => (
                  <motion.button
                    key={monster.id}
                    onClick={() => toggleStep(i, monster.id)}
                    animate={currentStep === i && steps[i] === monster.id ? {
                      scale: [1.05, 1.25, 1.05],
                      filter: ["brightness(1)", "brightness(1.8)", "brightness(1)"],
                    } : {}}
                    transition={{ duration: 0.3 }}
                    className={`aspect-square min-h-[36px] rounded-lg sm:rounded-xl flex items-center justify-center transition-all ${
                      steps[i] === monster.id 
                        ? 'scale-105 shadow-lg' 
                        : 'opacity-20 hover:opacity-40'
                    }`}
                    style={{ 
                      backgroundColor: monster.color,
                      boxShadow: steps[i] === monster.id ? `0 0 15px ${monster.color}44` : 'none'
                    }}
                  >
                    <span className="text-xl sm:text-2xl">👾</span>
                  </motion.button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// --- Main App ---

const MonsterCard = ({ monster, onClick, isPlaying, instrument }: { 
  monster: Monster; 
  onClick: () => void; 
  isPlaying?: boolean;
  instrument?: InstrumentType;
  key?: string;
}) => (
  <motion.button
    whileHover={{ scale: 1.05 }}
    whileTap={{ scale: 0.95 }}
    onClick={onClick}
    className="relative flex flex-col items-center justify-center p-6 rounded-3xl shadow-lg transition-colors"
    style={{ backgroundColor: monster.color + '22', border: `2px solid ${monster.color}` }}
  >
    <motion.div
      animate={isPlaying ? { 
        scale: [1, 1.2, 1],
        rotate: [0, 10, -10, 0],
        y: [0, -20, 0]
      } : {}}
      transition={{ duration: 0.5, repeat: isPlaying ? Infinity : 0 }}
      className="text-6xl mb-4"
    >
      👾
    </motion.div>
    <span className="font-bold text-lg" style={{ color: monster.color }}>{monster.name}</span>
    <span className="text-sm opacity-60" style={{ color: monster.color }}>
      {instrument === 'drums' ? (
        monster.frequency < 270 ? 'Kick' :
        monster.frequency < 310 ? 'Snare' :
        monster.frequency < 340 ? 'Closed Hat' :
        monster.frequency < 370 ? 'Open Hat' :
        monster.frequency < 410 ? 'Tom' :
        monster.frequency < 460 ? 'Cowbell' :
        monster.frequency < 510 ? 'Crash' : 'Rimshot'
      ) : monster.note}
    </span>
    
    {isPlaying && (
      <motion.div
        initial={{ opacity: 0, scale: 0 }}
        animate={{ opacity: 1, scale: 1.5 }}
        exit={{ opacity: 0, scale: 0 }}
        className="absolute -top-2 -right-2"
      >
        <Volume2 className="w-6 h-6" style={{ color: monster.color }} />
      </motion.div>
    )}
  </motion.button>
);

const InstrumentSelector = ({ current, onChange }: { current: InstrumentType; onChange: (i: InstrumentType) => void }) => {
  const instruments: InstrumentType[] = ['piano', 'flute', 'bell', 'strings', 'drums'];
  return (
    <div className="flex gap-2 p-2 bg-white/10 backdrop-blur-md rounded-full border border-white/20 overflow-x-auto max-w-[200px] sm:max-w-none no-scrollbar">
      {instruments.map((i) => (
        <button
          key={i}
          onClick={() => onChange(i)}
          className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
            current === i ? 'bg-white text-black shadow-md' : 'text-white/60 hover:text-white hover:bg-white/5'
          }`}
        >
          {i.charAt(0).toUpperCase() + i.slice(1)}
        </button>
      ))}
    </div>
  );
};

// --- Main App ---

export default function App() {
  const [mode, setMode] = useState<GameMode>('home');
  const [instrument, setInstrument] = useState<InstrumentType>('piano');
  const [activeMonster, setActiveMonster] = useState<string | null>(null);
  const [quizState, setQuizState] = useState<{ target: Monster | null; score: number; round: number }>({
    target: null,
    score: 0,
    round: 1
  });

  useEffect(() => {
    if (mode === 'quiz' && !quizState.target) {
      startNewQuizRound();
    }
  }, [mode]);

  const playMonster = (monster: Monster) => {
    soundService.playNote(monster.frequency, instrument);
    setActiveMonster(monster.id);
    setTimeout(() => setActiveMonster(null), 500);
  };

  const startNewQuizRound = () => {
    const randomMonster = MONSTERS[Math.floor(Math.random() * MONSTERS.length)];
    setQuizState(prev => ({ ...prev, target: randomMonster }));
    // Play the note automatically
    setTimeout(() => {
      soundService.playNote(randomMonster.frequency, instrument);
    }, 500);
  };

  const handleQuizChoice = (monster: Monster) => {
    if (!quizState.target) return;
    
    if (monster.id === quizState.target.id) {
      setQuizState(prev => ({ ...prev, score: prev.score + 1, round: prev.round + 1, target: null }));
      // Success feedback
      setTimeout(startNewQuizRound, 1000);
    } else {
      // Failure feedback
      setQuizState(prev => ({ ...prev, round: prev.round + 1, target: null }));
      setTimeout(startNewQuizRound, 1000);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0502] text-white font-sans selection:bg-orange-500/30">
      {/* Background Atmosphere */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-[60%] h-[60%] bg-orange-900/20 blur-[120px] rounded-full" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[60%] h-[60%] bg-blue-900/20 blur-[120px] rounded-full" />
      </div>

      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12 min-h-[100dvh] flex flex-col">
        {/* Header */}
        <header className="flex flex-col sm:flex-row items-center justify-between gap-6 mb-8 sm:mb-12">
          <div className="flex items-center gap-3 sm:gap-4 w-full sm:w-auto">
            {mode !== 'home' && (
              <button 
                onClick={() => setMode('home')}
                className="p-2 hover:bg-white/10 rounded-full transition-colors"
              >
                <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6" />
              </button>
            )}
            <h1 className="text-2xl sm:text-4xl font-light tracking-tight flex items-center gap-2 sm:gap-3">
              <Music className="w-6 h-6 sm:w-8 sm:h-8 text-orange-500" />
              Melody <span className="italic font-serif">Monsters</span>
            </h1>
          </div>
          <div className="flex items-center gap-4 sm:gap-6 w-full sm:w-auto justify-between sm:justify-end">
            <InstrumentSelector current={instrument} onChange={setInstrument} />
            <button className="p-2 hover:bg-white/10 rounded-full transition-colors">
              <Settings className="w-5 h-5 sm:w-6 sm:h-6 opacity-60" />
            </button>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
          <AnimatePresence mode="wait">
            {mode === 'home' && (
              <motion.div
                key="home"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="grid grid-cols-1 md:grid-cols-2 gap-8 sm:gap-12 h-full items-center"
              >
                <div className="space-y-6 sm:space-y-8 text-center md:text-left">
                  <h2 className="text-4xl sm:text-7xl font-light leading-tight">
                    Every monster has a <span className="text-orange-500 italic font-serif">song.</span>
                  </h2>
                  <p className="text-lg sm:text-xl text-white/60 max-w-md mx-auto md:mx-0">
                    Explore musical scales, train your ears, and create rhythms with your new monster friends.
                  </p>
                  <div className="flex flex-wrap gap-4 justify-center md:justify-start">
                    <button 
                      onClick={() => setMode('explorer')}
                      className="px-6 sm:px-8 py-3 sm:py-4 bg-orange-500 hover:bg-orange-600 text-white rounded-full font-bold text-base sm:text-lg flex items-center gap-2 transition-all shadow-lg shadow-orange-500/20"
                    >
                      <Play className="w-4 h-4 sm:w-5 sm:h-5 fill-current" /> Play Now
                    </button>
                    <button 
                      onClick={() => setMode('quiz')}
                      className="px-6 sm:px-8 py-3 sm:py-4 bg-white/10 hover:bg-white/20 text-white rounded-full font-bold text-base sm:text-lg flex items-center gap-2 transition-all"
                    >
                      <Brain className="w-4 h-4 sm:w-5 sm:h-5" /> Ear Training
                    </button>
                  </div>
                </div>
                <div className="relative aspect-square flex items-center justify-center order-first md:order-last">
                  <motion.div
                    animate={{ 
                      scale: [1, 1.05, 1],
                      rotate: [0, 5, -5, 0]
                    }}
                    transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
                    className="text-[10rem] sm:text-[20rem] opacity-20 select-none"
                  >
                    👾
                  </motion.div>
                </div>
              </motion.div>
            )}

            {mode === 'explorer' && (
              <motion.div
                key="explorer"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-12"
              >
                <div className="text-center space-y-4">
                  <h2 className="text-4xl font-serif italic">Scale Explorer</h2>
                  <p className="text-white/60">Tap a monster to hear its unique note in the scale.</p>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
                  {MONSTERS.map((monster) => (
                    <MonsterCard
                      key={monster.id}
                      monster={monster}
                      isPlaying={activeMonster === monster.id}
                      onClick={() => playMonster(monster)}
                      instrument={instrument}
                    />
                  ))}
                </div>
              </motion.div>
            )}

            {mode === 'quiz' && (
              <motion.div
                key="quiz"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-12 max-w-4xl mx-auto"
              >
                <div className="flex justify-between items-center">
                  <div className="space-y-1">
                    <h2 className="text-4xl font-serif italic">Ear Training</h2>
                    <p className="text-white/60">Which monster played that note?</p>
                  </div>
                  <div className="text-right">
                    <div className="text-3xl font-bold text-orange-500">{quizState.score}</div>
                    <div className="text-sm opacity-60 uppercase tracking-widest">Score</div>
                  </div>
                </div>

                <div className="flex justify-center py-12">
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => quizState.target && soundService.playNote(quizState.target.frequency, instrument)}
                    className="w-32 h-32 bg-white/10 rounded-full flex items-center justify-center border-2 border-white/20 hover:border-orange-500 transition-colors group"
                  >
                    <Volume2 className="w-12 h-12 group-hover:text-orange-500 transition-colors" />
                  </motion.button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
                  {MONSTERS.map((monster) => (
                    <MonsterCard
                      key={monster.id}
                      monster={monster}
                      isPlaying={activeMonster === monster.id}
                      onClick={() => handleQuizChoice(monster)}
                      instrument={instrument}
                    />
                  ))}
                </div>
              </motion.div>
            )}

            {mode === 'beat' && (
              <motion.div
                key="beat"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <BeatMaker instrument={instrument} />
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        {/* Footer */}
        <footer className="mt-auto pt-8 border-t border-white/10 flex flex-col sm:flex-row justify-between items-center gap-6 text-sm text-white/40">
          <div className="flex flex-wrap justify-center gap-6 sm:gap-8">
            <button onClick={() => setMode('explorer')} className={`hover:text-white transition-colors ${mode === 'explorer' ? 'text-white' : ''}`}>Explorer</button>
            <button onClick={() => setMode('quiz')} className={`hover:text-white transition-colors ${mode === 'quiz' ? 'text-white' : ''}`}>Ear Training</button>
            <button onClick={() => setMode('beat')} className={`hover:text-white transition-colors ${mode === 'beat' ? 'text-white' : ''}`}>Beat Maker</button>
          </div>
          <p className="text-center sm:text-right">© 2026 Melody Monsters • Soft Sounds for Little Ears</p>
        </footer>
      </div>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: rgba(255, 255, 255, 0.05);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.1);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(255, 255, 255, 0.2);
        }
        .no-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .no-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>
    </div>
  );
}
