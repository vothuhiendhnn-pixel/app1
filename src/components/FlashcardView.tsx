import React, { useState } from 'react';
import { Word, UserProgress } from '../types';
import { speakWord } from '../utils/speech';
import { Volume2, RotateCw, ChevronLeft, ChevronRight, Shuffle, Star, Sparkles, Mic } from 'lucide-react';
import { PronunciationModal } from './PronunciationModal';
import { motion, AnimatePresence } from 'motion/react';

interface FlashcardViewProps {
  words: Word[];
  userProgress: UserProgress;
  onToggleStarWord: (word: string) => void;
}

export const FlashcardView: React.FC<FlashcardViewProps> = ({
  words,
  userProgress,
  onToggleStarWord,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [isPronounceModalOpen, setIsPronounceModalOpen] = useState(false);

  if (!words || words.length === 0) return null;

  const currentWord = words[currentIndex];
  const isStarred = userProgress.starredWords.includes(currentWord.w);

  const handleNext = () => {
    setIsFlipped(false);
    setCurrentIndex((prev) => (prev + 1) % words.length);
  };

  const handlePrev = () => {
    setIsFlipped(false);
    setCurrentIndex((prev) => (prev - 1 + words.length) % words.length);
  };

  const handleShuffle = () => {
    setIsFlipped(false);
    const randomIndex = Math.floor(Math.random() * words.length);
    setCurrentIndex(randomIndex);
  };

  return (
    <div className="max-w-xl mx-auto space-y-6">
      
      {/* Progress Counter & Controls Header */}
      <div className="flex items-center justify-between text-xs font-bold text-slate-600 bg-white px-4 py-2 rounded-2xl border border-slate-200">
        <span>Thẻ số {currentIndex + 1} / {words.length}</span>
        
        <button
          onClick={handleShuffle}
          className="flex items-center gap-1 text-indigo-600 hover:text-indigo-800 transition-colors"
        >
          <Shuffle className="w-3.5 h-3.5" />
          <span>Xáo trộn thẻ</span>
        </button>
      </div>

      {/* Main Interactive Flip Card Container */}
      <div 
        onClick={() => setIsFlipped(!isFlipped)}
        className="w-full h-80 perspective-1000 cursor-pointer select-none"
      >
        <motion.div
          animate={{ rotateY: isFlipped ? 180 : 0 }}
          transition={{ duration: 0.6, ease: "easeInOut" }}
          className="w-full h-full relative preserve-3d"
        >
          {/* FRONT OF FLASHCARD */}
          <div className="absolute inset-0 w-full h-full bg-gradient-to-br from-indigo-500 via-purple-600 to-indigo-800 rounded-3xl p-6 text-white flex flex-col justify-between shadow-xl backface-hidden border border-white/20">
            
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold uppercase bg-white/20 px-3 py-1 rounded-full border border-white/20">
                Tiếng Anh
              </span>
              
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleStarWord(currentWord.w);
                }}
                className="p-2 text-white/70 hover:text-amber-300 transition-colors"
              >
                <Star className={`w-6 h-6 ${isStarred ? 'text-amber-300 fill-amber-300' : ''}`} />
              </button>
            </div>

            <div className="text-center my-auto space-y-3">
              {currentWord.emoji && (
                <div className="text-5xl animate-bounce">{currentWord.emoji}</div>
              )}
              <h3 className="text-3xl sm:text-4xl font-black tracking-tight">
                {currentWord.w}
              </h3>
              <p className="text-sm font-mono text-indigo-200">
                {currentWord.ipa}
              </p>
            </div>

            <div className="flex items-center justify-between text-xs text-indigo-200 pt-2 border-t border-white/20">
              <div className="flex items-center gap-1.5">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    speakWord(currentWord.w, false);
                  }}
                  className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white/20 hover:bg-white/30 text-white font-bold transition-all"
                >
                  <Volume2 className="w-4 h-4" />
                  <span>Nghe</span>
                </button>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsPronounceModalOpen(true);
                  }}
                  className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-rose-500 hover:bg-rose-600 text-white font-bold transition-all shadow-sm"
                  title="Ghi âm nói thử & AI chấm điểm"
                >
                  <Mic className="w-4 h-4" />
                  <span>Chấm điểm</span>
                </button>
              </div>

              <span className="flex items-center gap-1 text-[11px] opacity-80">
                <RotateCw className="w-3.5 h-3.5" />
                <span>Lật mặt sau</span>
              </span>
            </div>

          </div>

          {/* BACK OF FLASHCARD */}
          <div className="absolute inset-0 w-full h-full bg-white rounded-3xl p-6 text-slate-800 flex flex-col justify-between shadow-xl rotate-y-180 backface-hidden border-2 border-indigo-200">
            
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold uppercase bg-indigo-100 text-indigo-800 px-3 py-1 rounded-full">
                Nghĩa Tiếng Việt
              </span>

              <span className="text-xs font-mono font-bold text-slate-500">
                {currentWord.ipa}
              </span>
            </div>

            <div className="text-center my-auto space-y-3">
              <h3 className="text-2xl sm:text-3xl font-black text-indigo-900">
                {currentWord.m}
              </h3>

              {currentWord.exampleEn && (
                <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200 text-xs sm:text-sm text-left mt-2">
                  <p className="font-bold text-indigo-950">
                    "{currentWord.exampleEn}"
                  </p>
                  <p className="text-slate-500 mt-0.5">
                    👉 {currentWord.exampleVi}
                  </p>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between text-xs text-slate-500 pt-2 border-t border-slate-100">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  speakWord(currentWord.w, true);
                }}
                className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-amber-50 text-amber-800 font-bold hover:bg-amber-100 transition-colors"
              >
                <span>🐢 Nghe đọc chậm</span>
              </button>

              <span className="flex items-center gap-1 text-[11px]">
                <RotateCw className="w-3.5 h-3.5 text-indigo-600" />
                <span>Chạm để lật lại</span>
              </span>
            </div>

          </div>
        </motion.div>
      </div>

      {/* Prev / Next Navigation Controls */}
      <div className="flex items-center justify-between gap-4">
        <button
          onClick={handlePrev}
          className="flex-1 py-3 bg-white hover:bg-slate-50 border border-slate-200 font-bold text-slate-800 text-sm rounded-2xl flex items-center justify-center gap-2 shadow-2xs transition-colors"
        >
          <ChevronLeft className="w-5 h-5" />
          <span>Thẻ trước</span>
        </button>

        <button
          onClick={handleNext}
          className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-700 font-bold text-white text-sm rounded-2xl flex items-center justify-center gap-2 shadow-md transition-colors"
        >
          <span>Thẻ tiếp theo</span>
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      {/* AI Pronunciation Modal */}
      <PronunciationModal
        wordList={words}
        initialIndex={currentIndex}
        isOpen={isPronounceModalOpen}
        onClose={() => setIsPronounceModalOpen(false)}
        unitTitle="Flashcard Luyện Đọc"
      />

    </div>
  );
};
