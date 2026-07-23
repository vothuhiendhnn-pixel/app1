import React, { useState, useEffect } from 'react';
import { Unit, Question, UserProgress } from '../types';
import { generateQuizQuestions } from '../data/vocabulary';
import { speakWord } from '../utils/speech';
import confetti from 'canvas-confetti';
import { ArrowLeft, Volume2, CheckCircle2, XCircle, Star, Sparkles, RotateCcw, Trophy, ArrowRight, HelpCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface QuizViewProps {
  unit: Unit;
  userProgress: UserProgress;
  onSaveQuizResult: (unitNum: number, score: number, total: number, stars: number) => void;
  onBackToVocab: () => void;
  onNextUnit?: () => void;
}

export const QuizView: React.FC<QuizViewProps> = ({
  unit,
  userProgress,
  onSaveQuizResult,
  onBackToVocab,
  onNextUnit
}) => {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOptionIndex, setSelectedOptionIndex] = useState<number | null>(null);
  const [isAnswerSubmitted, setIsAnswerSubmitted] = useState(false);
  const [score, setScore] = useState(0);
  const [isQuizCompleted, setIsQuizCompleted] = useState(false);

  // Initialize questions on mount or restart
  const initQuiz = () => {
    const qList = generateQuizQuestions(unit.unit, 4); // 4 questions
    setQuestions(qList);
    setCurrentIndex(0);
    setSelectedOptionIndex(null);
    setIsAnswerSubmitted(false);
    setScore(0);
    setIsQuizCompleted(false);
  };

  useEffect(() => {
    initQuiz();
  }, [unit.unit]);

  if (questions.length === 0) return null;

  const currentQ = questions[currentIndex];
  const optionLabels = ['A', 'B', 'C', 'D'];

  const handleSelectOption = (idx: number) => {
    if (isAnswerSubmitted) return;
    setSelectedOptionIndex(idx);
    setIsAnswerSubmitted(true);

    const isCorrect = idx === currentQ.correctIndex;
    if (isCorrect) {
      setScore(prev => prev + 1);
      // Play audio pronunciation of word
      if (currentQ.audioWord) {
        speakWord(currentQ.audioWord, false);
      }
    }
  };

  const handleNextQuestion = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(prev => prev + 1);
      setSelectedOptionIndex(null);
      setIsAnswerSubmitted(false);
    } else {
      // Quiz finished
      setIsQuizCompleted(true);
      const finalScore = score + (selectedOptionIndex === currentQ.correctIndex ? 1 : 0);
      const total = questions.length;
      const ratio = finalScore / total;
      
      let stars = 1;
      if (ratio === 1) stars = 3; // 100%
      else if (ratio >= 0.7) stars = 2; // >=70%

      onSaveQuizResult(unit.unit, finalScore, total, stars);

      if (stars >= 2) {
        try {
          confetti({
            particleCount: 80,
            spread: 70,
            origin: { y: 0.6 }
          });
        } catch (e) {
          // fallback ignore
        }
      }
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 pb-12">
      
      {/* Header */}
      <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-xs flex items-center justify-between">
        <button
          onClick={onBackToVocab}
          className="flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-indigo-600 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Về từ vựng Unit {unit.unit}</span>
        </button>

        <div className="text-center">
          <span className="text-xs font-extrabold text-indigo-700 bg-indigo-50 px-3 py-1 rounded-full border border-indigo-100">
            Luyện tập Trắc nghiệm • Unit {unit.unit}
          </span>
        </div>

        <div className="text-xs font-bold text-slate-500">
          Câu {currentIndex + 1} / {questions.length}
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden border border-slate-200">
        <motion.div
          className="bg-gradient-to-r from-amber-400 to-indigo-600 h-full rounded-full"
          initial={{ width: 0 }}
          animate={{ width: `${((currentIndex + (isAnswerSubmitted ? 1 : 0)) / questions.length) * 100}%` }}
        />
      </div>

      {/* QUIZ COMPLETED FINAL RESULT SCREEN */}
      {isQuizCompleted ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white rounded-3xl p-8 border border-slate-200 shadow-xl text-center space-y-6"
        >
          <div className="w-20 h-20 bg-amber-100 text-amber-500 rounded-full flex items-center justify-center mx-auto text-4xl shadow-inner border border-amber-200">
            🏆
          </div>

          <div>
            <h3 className="text-2xl font-black text-slate-900">
              Hoàn thành bài luyện tập Unit {unit.unit}!
            </h3>
            <p className="text-sm text-slate-500 mt-1">
              {unit.topic} ({unit.topicVi})
            </p>
          </div>

          {/* Score & Star Display */}
          <div className="bg-gradient-to-r from-indigo-50 via-purple-50 to-pink-50 rounded-2xl p-6 border border-indigo-100 max-w-sm mx-auto space-y-3">
            <div className="text-4xl font-black text-indigo-950">
              {score} / {questions.length}
            </div>
            <p className="text-xs font-semibold text-indigo-700">
              {score === questions.length ? 'Xuất sắc! Bạn làm đúng 100% câu hỏi!' : score >= 2 ? 'Làm tốt lắm bé ơi! Tiếp tục phát huy nhé!' : 'Hãy ôn lại từ vựng và thử lại nhé!'}
            </p>

            <div className="flex justify-center gap-2 pt-2">
              {[1, 2, 3].map((s) => {
                const ratio = score / questions.length;
                const earned = (ratio === 1 && s <= 3) || (ratio >= 0.7 && s <= 2) || (s === 1);
                return (
                  <Star
                    key={s}
                    className={`w-8 h-8 ${earned ? 'text-amber-400 fill-amber-400 animate-bounce' : 'text-slate-300'}`}
                  />
                );
              })}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
            <button
              onClick={initQuiz}
              className="px-6 py-3 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-sm rounded-xl transition-colors flex items-center justify-center gap-2"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Làm lại bài kiểm tra</span>
            </button>

            <button
              onClick={onBackToVocab}
              className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm rounded-xl transition-colors shadow-md flex items-center justify-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Xem lại bảng từ vựng</span>
            </button>
          </div>
        </motion.div>
      ) : (
        /* ACTIVE QUESTION CARD */
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-md space-y-6">
          
          {/* Question Prompt */}
          <div className="space-y-3 text-center sm:text-left">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-indigo-600 uppercase bg-indigo-50 px-3 py-1 rounded-full">
                Câu hỏi {currentIndex + 1}
              </span>

              {currentQ.audioWord && (
                <button
                  onClick={() => speakWord(currentQ.audioWord!, false)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-900 text-xs font-bold transition-colors"
                >
                  <Volume2 className="w-4 h-4" />
                  <span>Nghe phát âm</span>
                </button>
              )}
            </div>

            <h3 className="text-lg sm:text-xl font-extrabold text-slate-900 leading-snug">
              {currentQ.prompt}
            </h3>
          </div>

          {/* Options Grid (A, B, C, D) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {currentQ.options.map((opt, idx) => {
              const isSelected = selectedOptionIndex === idx;
              const isCorrect = idx === currentQ.correctIndex;
              
              let btnStyle = "bg-slate-50 hover:bg-indigo-50/60 border-slate-200 text-slate-800";
              
              if (isAnswerSubmitted) {
                if (isCorrect) {
                  btnStyle = "bg-emerald-500 border-emerald-600 text-white shadow-md font-bold";
                } else if (isSelected) {
                  btnStyle = "bg-rose-500 border-rose-600 text-white font-bold";
                } else {
                  btnStyle = "bg-slate-100 border-slate-200 text-slate-400 opacity-60";
                }
              }

              return (
                <button
                  key={idx}
                  disabled={isAnswerSubmitted}
                  onClick={() => handleSelectOption(idx)}
                  className={`w-full p-4 rounded-2xl border text-left font-semibold text-sm sm:text-base flex items-center justify-between transition-all cursor-pointer ${btnStyle}`}
                >
                  <div className="flex items-center gap-3">
                    <span className={`w-7 h-7 rounded-xl flex items-center justify-center font-extrabold text-xs shrink-0 ${
                      isAnswerSubmitted && isCorrect 
                        ? 'bg-white/30 text-white' 
                        : isAnswerSubmitted && isSelected
                        ? 'bg-white/30 text-white'
                        : 'bg-indigo-100 text-indigo-800'
                    }`}>
                      {optionLabels[idx]}
                    </span>
                    <span>{opt}</span>
                  </div>

                  {isAnswerSubmitted && isCorrect && (
                    <CheckCircle2 className="w-5 h-5 text-white shrink-0" />
                  )}
                  {isAnswerSubmitted && isSelected && !isCorrect && (
                    <XCircle className="w-5 h-5 text-white shrink-0" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Explanation & Encouragement Feedback Box */}
          <AnimatePresence>
            {isAnswerSubmitted && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`p-5 rounded-2xl border space-y-2 ${
                  selectedOptionIndex === currentQ.correctIndex
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                    : 'bg-amber-50 border-amber-200 text-amber-950'
                }`}
              >
                <div className="flex items-center gap-2 font-bold text-sm">
                  <span>
                    {selectedOptionIndex === currentQ.correctIndex
                      ? '🎉 Chính xác! Bé làm giỏi lắm!'
                      : '💡 Tiếc quá! Cùng xem đáp án đúng nhé:'}
                  </span>
                </div>

                <p className="text-xs sm:text-sm font-medium leading-relaxed">
                  {currentQ.explanation}
                </p>

                <div className="pt-3 flex justify-end">
                  <button
                    onClick={handleNextQuestion}
                    className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs sm:text-sm rounded-xl transition-all shadow-md flex items-center gap-1.5"
                  >
                    <span>{currentIndex < questions.length - 1 ? 'Câu tiếp theo' : 'Xem kết quả'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

        </div>
      )}

    </div>
  );
};
