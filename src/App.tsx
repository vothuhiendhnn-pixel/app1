import React, { useState, useEffect } from 'react';
import { VOCABULARY_UNITS, getUnitByNumber } from './data/vocabulary';
import { UserProgress, UnitProgress } from './types';
import { Header } from './components/Header';
import { UnitGrid } from './components/UnitGrid';
import { VocabularyTable } from './components/VocabularyTable';
import { QuizView } from './components/QuizView';
import { SentenceOrderingView } from './components/SentenceOrderingView';
import { AiAssistant } from './components/AiAssistant';
import { ProgressStats } from './components/ProgressStats';
import { motion, AnimatePresence } from 'motion/react';

const STORAGE_KEY = 'eduword4_user_progress_v1';

const defaultProgress: UserProgress = {
  starredWords: [],
  learnedWords: [],
  unitProgress: {},
  streakDays: 1,
  lastActiveDate: new Date().toISOString().split('T')[0]
};

export default function App() {
  const [currentView, setCurrentView] = useState<'units' | 'vocab' | 'quiz' | 'sentence' | 'ai' | 'stats'>('units');
  const [selectedUnitNum, setSelectedUnitNum] = useState<number>(1);
  const [searchQuery, setSearchQuery] = useState('');
  
  // User progress state with localStorage persistence
  const [userProgress, setUserProgress] = useState<UserProgress>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.warn("Could not load local storage progress");
    }
    return defaultProgress;
  });

  // Save to localStorage on progress updates
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(userProgress));
    } catch (e) {
      console.warn("Could not save to local storage");
    }
  }, [userProgress]);

  // Total stars calculation
  const totalStars = (Object.values(userProgress.unitProgress) as UnitProgress[]).reduce((sum, p) => sum + p.stars, 0);

  // Toggle bookmark star for a word
  const handleToggleStarWord = (wordStr: string) => {
    setUserProgress(prev => {
      const isStarred = prev.starredWords.includes(wordStr);
      const updated = isStarred
        ? prev.starredWords.filter(w => w !== wordStr)
        : [...prev.starredWords, wordStr];
      return { ...prev, starredWords: updated };
    });
  };

  // Save quiz result
  const handleSaveQuizResult = (unitNum: number, score: number, total: number, stars: number) => {
    setUserProgress(prev => {
      const existing = prev.unitProgress[unitNum] || { stars: 0, bestScore: 0, totalQuestions: total };
      const newStars = Math.max(existing.stars, stars);
      const newBest = Math.max(existing.bestScore, score);

      return {
        ...prev,
        unitProgress: {
          ...prev.unitProgress,
          [unitNum]: {
            stars: newStars,
            bestScore: newBest,
            totalQuestions: total,
            lastAttemptDate: new Date().toISOString()
          }
        }
      };
    });
  };

  const handleResetProgress = () => {
    setUserProgress(defaultProgress);
    localStorage.removeItem(STORAGE_KEY);
    setCurrentView('units');
  };

  const handleSelectUnit = (unitNum: number, mode: 'vocab' | 'quiz' | 'sentence' = 'vocab') => {
    setSelectedUnitNum(unitNum);
    setCurrentView(mode);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const selectedUnitObj = getUnitByNumber(selectedUnitNum) || VOCABULARY_UNITS[0];

  return (
    <div className="min-h-screen bg-slate-50/80 text-slate-800 font-sans selection:bg-indigo-500 selection:text-white flex flex-col antialiased">
      
      {/* Top Header */}
      <Header
        currentView={currentView}
        onNavigate={(view) => {
          setCurrentView(view);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        totalStars={totalStars}
        starredCount={userProgress.starredWords.length}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        selectedUnitNum={selectedUnitNum}
      />

      {/* Main Responsive Body Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        <AnimatePresence mode="wait">
          
          {/* VIEW 1: UNITS GRID (20 Units) */}
          {currentView === 'units' && (
            <motion.div
              key="units"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <UnitGrid
                units={VOCABULARY_UNITS}
                userProgress={userProgress}
                onSelectUnit={(num, mode) => handleSelectUnit(num, mode)}
                searchQuery={searchQuery}
              />
            </motion.div>
          )}

          {/* VIEW 2: VOCABULARY TABLE & FLASHCARDS */}
          {currentView === 'vocab' && (
            <motion.div
              key="vocab"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <VocabularyTable
                unit={selectedUnitObj}
                userProgress={userProgress}
                onToggleStarWord={handleToggleStarWord}
                onBackToUnits={() => setCurrentView('units')}
                onStartQuiz={() => setCurrentView('quiz')}
                onStartSentenceOrdering={() => setCurrentView('sentence')}
                onStartSpelling={() => setCurrentView('vocab')}
                onStartMatching={() => setCurrentView('vocab')}
              />
            </motion.div>
          )}

          {/* VIEW 3: PRACTICE QUIZ (3-5 MULTIPLE CHOICE QUESTIONS) */}
          {currentView === 'quiz' && (
            <motion.div
              key="quiz"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <QuizView
                unit={selectedUnitObj}
                userProgress={userProgress}
                onSaveQuizResult={handleSaveQuizResult}
                onBackToVocab={() => setCurrentView('vocab')}
              />
            </motion.div>
          )}

          {/* VIEW 4: SENTENCE ORDERING EXERCISES (SẮP XẾP CÂU) */}
          {currentView === 'sentence' && (
            <motion.div
              key="sentence"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <SentenceOrderingView
                unitNumber={selectedUnitNum}
                onBack={() => setCurrentView('vocab')}
                onSelectUnit={(num) => setSelectedUnitNum(num)}
              />
            </motion.div>
          )}

          {/* VIEW 5: AI ASSISTANT CHATBOT */}
          {currentView === 'ai' && (
            <motion.div
              key="ai"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <AiAssistant currentUnit={selectedUnitObj} />
            </motion.div>
          )}

          {/* VIEW 6: USER PROGRESS & STAR ACHIEVEMENTS */}
          {currentView === 'stats' && (
            <motion.div
              key="stats"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <ProgressStats
                units={VOCABULARY_UNITS}
                userProgress={userProgress}
                onToggleStarWord={handleToggleStarWord}
                onSelectUnit={(num) => handleSelectUnit(num, 'vocab')}
                onResetProgress={handleResetProgress}
              />
            </motion.div>
          )}

        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200/80 py-6 text-center text-xs text-slate-500 mt-auto">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="font-extrabold text-indigo-700">EduWord 4</span>
            <span>•</span>
            <span>Chương trình Tiếng Anh Lớp 4 Global Success</span>
          </div>
          <p className="text-slate-400">
            Hỗ trợ phát âm IPA chuẩn, ghép câu hoàn chỉnh & Trợ lý học tập AI.
          </p>
        </div>
      </footer>

    </div>
  );
}

