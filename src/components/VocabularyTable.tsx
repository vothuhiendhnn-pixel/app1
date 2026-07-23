import React, { useState } from 'react';
import { Unit, Word, UserProgress } from '../types';
import { speakWord } from '../utils/speech';
import { Volume2, Volume1, Star, ArrowLeft, Layers, HelpCircle, Search, Sparkles, BookOpen, Check, Play, Mic } from 'lucide-react';
import { FlashcardView } from './FlashcardView';
import { PronunciationModal, getScoreColor, getProgressBarGradient } from './PronunciationModal';
import { motion } from 'motion/react';

interface VocabularyTableProps {
  unit: Unit;
  userProgress: UserProgress;
  onToggleStarWord: (word: string) => void;
  onBackToUnits: () => void;
  onStartQuiz: () => void;
  onStartSentenceOrdering?: () => void;
  onStartSpelling: () => void;
  onStartMatching: () => void;
}

export const VocabularyTable: React.FC<VocabularyTableProps> = ({
  unit,
  userProgress,
  onToggleStarWord,
  onBackToUnits,
  onStartQuiz,
  onStartSentenceOrdering,
  onStartSpelling,
  onStartMatching
}) => {
  const [viewMode, setViewMode] = useState<'table' | 'flashcard'>('table');
  const [tableFilter, setTableFilter] = useState('');
  const [activeExampleIndex, setActiveExampleIndex] = useState<number | null>(null);

  // Pronunciation Modal state
  const [isPronounceModalOpen, setIsPronounceModalOpen] = useState<boolean>(false);
  const [pronounceWordIndex, setPronounceWordIndex] = useState<number>(0);

  // Persistent Pronunciation Scores State
  const [pronScores, setPronScores] = useState<Record<string, number>>(() => {
    try {
      const saved = localStorage.getItem('eduword_pron_scores');
      return saved ? JSON.parse(saved) : {};
    } catch (e) {
      return {};
    }
  });

  const handleSaveScore = (word: string, score: number) => {
    setPronScores(prev => {
      const updated = { ...prev, [word]: score };
      try {
        localStorage.setItem('eduword_pron_scores', JSON.stringify(updated));
      } catch (e) {
        // ignore
      }
      return updated;
    });
  };

  const wordsWithScores = unit.words.filter(w => pronScores[w.w] !== undefined);
  const avgUnitScore = wordsWithScores.length > 0
    ? Math.round(wordsWithScores.reduce((sum, w) => sum + (pronScores[w.w] || 0), 0) / wordsWithScores.length)
    : null;

  const openPronounceModal = (index: number = 0) => {
    setPronounceWordIndex(index);
    setIsPronounceModalOpen(true);
  };

  // Filter words if search filter applied
  const filteredWords = unit.words.filter(w => {
    if (!tableFilter.trim()) return true;
    const q = tableFilter.toLowerCase().trim();
    return w.w.toLowerCase().includes(q) || w.m.toLowerCase().includes(q) || w.ipa.toLowerCase().includes(q);
  });

  return (
    <div className="space-y-6 pb-12">
      
      {/* Top Navigation & Unit Header */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          
          <div className="flex items-center gap-3">
            <button
              onClick={onBackToUnits}
              className="w-10 h-10 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center transition-colors shadow-2xs"
              title="Quay lại danh sách 20 Unit"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <div className="flex items-center gap-2">
                <span className="bg-indigo-600 text-white text-xs font-bold px-2.5 py-0.5 rounded-md">
                  Unit {unit.unit}
                </span>
                <span className="text-xs font-semibold text-slate-500">
                  Global Success 4
                </span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 mt-1">
                {unit.topic} {unit.topicVi ? `(${unit.topicVi})` : ''}
              </h2>
            </div>
          </div>

          {/* View Mode & Quick Practice Actions */}
          <div className="flex flex-wrap items-center gap-2">
            
            {/* View Mode Selector: Table vs Flashcards */}
            <div className="bg-slate-100 p-1 rounded-2xl flex items-center border border-slate-200">
              <button
                onClick={() => setViewMode('table')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  viewMode === 'table'
                    ? 'bg-white text-indigo-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>Bảng từ vựng</span>
              </button>
              <button
                onClick={() => setViewMode('flashcard')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  viewMode === 'flashcard'
                    ? 'bg-white text-indigo-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span>Thẻ Flashcard</span>
              </button>
            </div>

            {/* Start Quiz Button */}
            <button
              onClick={onStartQuiz}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-bold text-xs sm:text-sm rounded-xl transition-all shadow-md"
            >
              <HelpCircle className="w-4 h-4" />
              <span>Luyện Quiz</span>
            </button>

            {/* AI Pronunciation Button */}
            <button
              onClick={() => openPronounceModal(0)}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-gradient-to-r from-rose-500 to-pink-600 hover:from-rose-600 hover:to-pink-700 text-white font-bold text-xs sm:text-sm rounded-xl transition-all shadow-md"
              title="Ghi âm nói thử & AI chấm điểm phát âm"
            >
              <Mic className="w-4 h-4 text-rose-100" />
              <span>Chấm phát âm AI</span>
            </button>

            {/* Start Sentence Ordering Button */}
            {onStartSentenceOrdering && (
              <button
                onClick={onStartSentenceOrdering}
                className="flex items-center gap-1.5 px-3.5 py-2 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-bold text-xs sm:text-sm rounded-xl transition-all shadow-md"
              >
                <Sparkles className="w-4 h-4 text-amber-300" />
                <span>Ghép câu ({unit.words.length > 0 ? 'Mới' : ''})</span>
              </button>
            )}

          </div>

        </div>

        {/* Filter input inside Unit */}
        {viewMode === 'table' && (
          <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between gap-4">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                value={tableFilter}
                onChange={(e) => setTableFilter(e.target.value)}
                placeholder="Lọc từ trong Unit này..."
                className="w-full pl-9 pr-4 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div className="text-xs text-slate-500 font-medium">
              Hiển thị <span className="font-bold text-slate-800">{filteredWords.length}</span> / {unit.words.length} từ
            </div>
          </div>
        )}
      </div>

      {/* Unit Pronunciation Progress Overview Banner */}
      <div className="mb-5 p-4 sm:p-5 rounded-3xl bg-gradient-to-r from-slate-900 via-indigo-950 to-purple-950 text-white shadow-lg border border-indigo-900/60 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-rose-500 to-pink-600 text-white flex items-center justify-center shrink-0 shadow-md">
            <Mic className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h4 className="font-extrabold text-base text-white">Tiến trình phát âm Unit {unit.unit}</h4>
              {avgUnitScore !== null && (
                <span 
                  className="text-xs font-black px-2.5 py-0.5 rounded-full text-white shadow-xs"
                  style={{ backgroundColor: getScoreColor(avgUnitScore) }}
                >
                  {avgUnitScore}% Chuẩn bản ngữ
                </span>
              )}
            </div>
            <p className="text-xs text-slate-300 mt-0.5">
              {wordsWithScores.length > 0
                ? `Đã chấm điểm ${wordsWithScores.length}/${unit.words.length} từ vựng trong bài học.`
                : 'Chưa có từ nào được ghi âm. Hãy bấm biểu tượng Micro để thử giọng nhé!'}
            </p>
          </div>
        </div>

        {/* Dynamic Red -> Green Progress Bar */}
        <div className="w-full md:w-72 bg-white/10 p-3 rounded-2xl border border-white/10 backdrop-blur-xs">
          <div className="flex justify-between text-xs font-extrabold mb-1.5">
            <span className="text-slate-200">Độ chính xác trung bình</span>
            <span style={{ color: avgUnitScore !== null ? getScoreColor(avgUnitScore) : '#cbd5e1' }}>
              {avgUnitScore !== null ? `${avgUnitScore}%` : '0%'}
            </span>
          </div>
          <div className="w-full bg-slate-900/80 rounded-full h-3.5 overflow-hidden border border-slate-700/60 p-0.5">
            <div 
              className="h-full rounded-full transition-all duration-500 shadow-sm"
              style={{
                width: `${avgUnitScore !== null ? avgUnitScore : 0}%`,
                background: avgUnitScore !== null 
                  ? getProgressBarGradient(avgUnitScore)
                  : '#475569'
              }}
            />
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      {viewMode === 'flashcard' ? (
        <FlashcardView 
          words={unit.words} 
          userProgress={userProgress}
          onToggleStarWord={onToggleStarWord}
        />
      ) : (
        /* REQUIRED 3-COLUMN TABLE VIEW */
        <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gradient-to-r from-indigo-50 via-purple-50 to-pink-50 border-b border-slate-200 text-slate-800 font-bold text-xs uppercase tracking-wider">
                  <th className="py-4 px-4 sm:px-6 w-5/12">
                    Từ tiếng Anh
                  </th>
                  <th className="py-4 px-4 sm:px-6 w-3/12 font-mono text-indigo-900">
                    Phiên âm (IPA)
                  </th>
                  <th className="py-4 px-4 sm:px-6 w-4/12">
                    Nghĩa tiếng Việt
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredWords.map((wordObj, idx) => {
                  const isStarred = userProgress.starredWords.includes(wordObj.w);

                  return (
                    <React.Fragment key={idx}>
                      <tr className="hover:bg-indigo-50/40 transition-colors group">
                        
                        {/* COLUMN 1: Từ Tiếng Anh + Audio + Star */}
                        <td className="py-3.5 px-4 sm:px-6">
                          <div className="flex items-center gap-2.5">
                            
                            {/* Star Bookmark */}
                            <button
                              onClick={() => onToggleStarWord(wordObj.w)}
                              className="text-slate-300 hover:text-amber-400 transition-colors p-1"
                              title={isStarred ? "Bỏ đánh dấu từ khó" : "Đánh dấu là từ cần ôn lại"}
                            >
                              <Star
                                className={`w-4 h-4 ${
                                  isStarred ? 'text-amber-400 fill-amber-400' : ''
                                }`}
                              />
                            </button>

                            {/* Emoji if available */}
                            {wordObj.emoji && (
                              <span className="text-xl shrink-0 select-none">
                                {wordObj.emoji}
                              </span>
                            )}

                            {/* Word String & Pronunciation Progress Bar */}
                            <div className="flex-1 min-w-0">
                              <span className="font-extrabold text-slate-900 text-base sm:text-lg block group-hover:text-indigo-600 transition-colors">
                                {wordObj.w}
                              </span>

                              {/* Example Button Toggle */}
                              {wordObj.exampleEn && (
                                <button
                                  onClick={() => setActiveExampleIndex(activeExampleIndex === idx ? null : idx)}
                                  className="text-[11px] text-indigo-600 hover:underline font-semibold inline-flex items-center gap-1 mt-0.5"
                                >
                                  <span>{activeExampleIndex === idx ? 'Ẩn ví dụ' : 'Xem câu ví dụ'}</span>
                                </button>
                              )}

                              {/* Pronunciation Score Progress Bar */}
                              {(() => {
                                const score = pronScores[wordObj.w];
                                return (
                                  <div 
                                    onClick={() => openPronounceModal(unit.words.findIndex(w => w.w === wordObj.w))}
                                    className="mt-1.5 flex items-center gap-2 max-w-xs cursor-pointer group/bar"
                                    title="Chạm để ghi âm & chấm điểm lại"
                                  >
                                    <div className="flex-1 bg-slate-100 h-2.5 rounded-full overflow-hidden border border-slate-200 p-0.5 relative">
                                      {score !== undefined ? (
                                        <div 
                                          className="h-full rounded-full transition-all duration-500 shadow-2xs"
                                          style={{
                                            width: `${score}%`,
                                            background: getProgressBarGradient(score)
                                          }}
                                        />
                                      ) : (
                                        <div className="h-full bg-slate-200/40 w-0" />
                                      )}
                                    </div>

                                    <span 
                                      className="text-[10px] font-black px-1.5 py-0.2 rounded-md text-white shrink-0 shadow-2xs transition-transform group-hover/bar:scale-105"
                                      style={{
                                        backgroundColor: score !== undefined ? getScoreColor(score) : '#94a3b8'
                                      }}
                                    >
                                      {score !== undefined ? `${score}%` : 'Nói thử 🎙️'}
                                    </span>
                                  </div>
                                );
                              })()}
                            </div>

                            {/* Audio & Mic Buttons */}
                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                onClick={() => speakWord(wordObj.w, false)}
                                className="w-8 h-8 rounded-xl bg-indigo-100 hover:bg-indigo-600 text-indigo-700 hover:text-white flex items-center justify-center transition-all shadow-xs"
                                title="Nghe phát âm chuẩn (Normal speed)"
                              >
                                <Volume2 className="w-4 h-4" />
                              </button>

                              <button
                                onClick={() => speakWord(wordObj.w, true)}
                                className="w-8 h-8 rounded-xl bg-amber-100 hover:bg-amber-500 text-amber-800 hover:text-white flex items-center justify-center transition-all text-xs font-bold"
                                title="Nghe phát âm chậm cho bé (Slow speed)"
                              >
                                🐢
                              </button>

                              <button
                                onClick={() => openPronounceModal(unit.words.findIndex(w => w.w === wordObj.w))}
                                className="w-8 h-8 rounded-xl bg-rose-100 hover:bg-rose-600 text-rose-700 hover:text-white flex items-center justify-center transition-all shadow-xs"
                                title="Ghi âm nói thử & AI chấm điểm phát âm từ này"
                              >
                                <Mic className="w-4 h-4" />
                              </button>
                            </div>

                          </div>
                        </td>

                        {/* COLUMN 2: Phiên âm IPA */}
                        <td className="py-3.5 px-4 sm:px-6 font-mono font-semibold text-slate-600 text-xs sm:text-sm">
                          <span className="bg-slate-100 px-2.5 py-1 rounded-lg text-indigo-900 border border-slate-200">
                            {wordObj.ipa}
                          </span>
                        </td>

                        {/* COLUMN 3: Nghĩa Tiếng Việt */}
                        <td className="py-3.5 px-4 sm:px-6 font-bold text-slate-800 text-sm sm:text-base">
                          {wordObj.m}
                        </td>

                      </tr>

                      {/* Expandable Example Sentence Box */}
                      {activeExampleIndex === idx && wordObj.exampleEn && (
                        <tr className="bg-indigo-50/80">
                          <td colSpan={3} className="py-3 px-6 text-xs sm:text-sm">
                            <div className="flex items-start gap-2 bg-white p-3 rounded-xl border border-indigo-100 text-slate-700">
                              <Sparkles className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                              <div>
                                <p className="font-semibold text-indigo-950">
                                  "{wordObj.exampleEn}"
                                </p>
                                <p className="text-slate-500 mt-0.5 italic">
                                  👉 Nghĩa: {wordObj.exampleVi}
                                </p>
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Floating Action Bar to jump to Practice Quiz or Sentence Ordering */}
      <div className="bg-gradient-to-r from-slate-900 to-indigo-950 text-white rounded-3xl p-5 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-lg">
        <div className="flex items-center gap-3 text-center sm:text-left">
          <div className="w-12 h-12 rounded-2xl bg-amber-400 text-slate-900 flex items-center justify-center text-2xl font-black shrink-0">
            🎯
          </div>
          <div>
            <h4 className="font-bold text-base">Đã sẵn sàng thử thách bài tập Unit {unit.unit}?</h4>
            <p className="text-xs text-slate-300">Luyện trắc nghiệm Quiz hoặc Sắp xếp từ thành câu hoàn chỉnh!</p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={onStartQuiz}
            className="px-4 py-2.5 bg-gradient-to-r from-amber-400 to-orange-400 hover:from-amber-300 hover:to-orange-300 text-slate-950 font-black text-xs sm:text-sm rounded-xl transition-all shadow-md cursor-pointer"
          >
            Luyện Quiz 🚀
          </button>

          {onStartSentenceOrdering && (
            <button
              onClick={onStartSentenceOrdering}
              className="px-4 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-white font-black text-xs sm:text-sm rounded-xl transition-all shadow-md cursor-pointer"
            >
              Ghép câu ✨
            </button>
          )}

          <button
            onClick={() => openPronounceModal(0)}
            className="px-4 py-2.5 bg-gradient-to-r from-rose-500 to-pink-500 hover:from-rose-400 hover:to-pink-400 text-white font-black text-xs sm:text-sm rounded-xl transition-all shadow-md cursor-pointer flex items-center gap-1.5"
          >
            <Mic className="w-4 h-4" />
            <span>Chấm phát âm 🎙️</span>
          </button>
        </div>
      </div>

      {/* AI Pronunciation Modal */}
      <PronunciationModal
        wordList={unit.words}
        initialIndex={pronounceWordIndex}
        isOpen={isPronounceModalOpen}
        onClose={() => setIsPronounceModalOpen(false)}
        unitTitle={`Unit ${unit.unit}: ${unit.topic}`}
        onSaveScore={handleSaveScore}
      />

    </div>
  );
};
