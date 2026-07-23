import React, { useState, useEffect } from 'react';
import { UnitSentenceData, SentenceExercise } from '../types';
import { SENTENCE_EXERCISES } from '../data/sentenceExercises';
import { speakWord } from '../utils/speech';
import { 
  ArrowLeft, 
  RotateCcw, 
  CheckCircle2, 
  XCircle, 
  Volume2, 
  Sparkles, 
  HelpCircle, 
  Trophy, 
  ChevronRight,
  Lightbulb,
  Check,
  Zap,
  BookOpen
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface SentenceOrderingViewProps {
  unitNumber: number;
  onBack: () => void;
  onSelectUnit: (unitNum: number) => void;
}

export const SentenceOrderingView: React.FC<SentenceOrderingViewProps> = ({
  unitNumber,
  onBack,
  onSelectUnit
}) => {
  const [selectedUnitNum, setSelectedUnitNum] = useState<number>(unitNumber);
  const [unitData, setUnitData] = useState<UnitSentenceData | undefined>(() => 
    SENTENCE_EXERCISES.find(u => u.unit === unitNumber) || SENTENCE_EXERCISES[0]
  );

  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [selectedWords, setSelectedWords] = useState<{ id: string; text: string; originalIndex: number }[]>([]);
  const [remainingPool, setRemainingPool] = useState<{ id: string; text: string; originalIndex: number }[]>([]);
  
  const [isChecked, setIsChecked] = useState<boolean>(false);
  const [isCorrect, setIsCorrect] = useState<boolean>(false);
  const [showHint, setShowHint] = useState<boolean>(false);
  
  const [score, setScore] = useState<number>(0);
  const [completed, setCompleted] = useState<boolean>(false);

  // Update selected unit
  useEffect(() => {
    const data = SENTENCE_EXERCISES.find(u => u.unit === selectedUnitNum) || SENTENCE_EXERCISES[0];
    setUnitData(data);
    setCurrentIndex(0);
    setScore(0);
    setCompleted(false);
  }, [selectedUnitNum]);

  // Current exercise
  const currentExercise: SentenceExercise | undefined = unitData?.exercises[currentIndex];

  // Initialize pool for current exercise
  useEffect(() => {
    if (currentExercise) {
      const pool = currentExercise.scrambled_words.map((w, idx) => ({
        id: `${w}-${idx}-${Math.random()}`,
        text: w,
        originalIndex: idx
      }));
      // Shuffle scrambled words visually
      const shuffled = [...pool].sort(() => Math.random() - 0.5);
      setRemainingPool(shuffled);
      setSelectedWords([]);
      setIsChecked(false);
      setIsCorrect(false);
      setShowHint(false);
    }
  }, [currentIndex, unitData]);

  if (!unitData || !currentExercise) {
    return (
      <div className="text-center py-12">
        <p className="text-slate-600">Không tìm thấy bài tập cho Unit này.</p>
        <button onClick={onBack} className="mt-4 px-4 py-2 bg-indigo-600 text-white rounded-xl">Quay lại</button>
      </div>
    );
  }

  const handleSelectWordFromPool = (wordItem: { id: string; text: string; originalIndex: number }) => {
    if (isChecked && isCorrect) return; // Locked if already correct
    
    // Play subtle audio for word
    speakWord(wordItem.text.replace(/[?.!,]/g, ''));

    setRemainingPool(prev => prev.filter(item => item.id !== wordItem.id));
    setSelectedWords(prev => [...prev, wordItem]);
    setIsChecked(false);
  };

  const handleRemoveWordFromSelected = (wordItem: { id: string; text: string; originalIndex: number }) => {
    if (isChecked && isCorrect) return;

    setSelectedWords(prev => prev.filter(item => item.id !== wordItem.id));
    setRemainingPool(prev => [...prev, wordItem]);
    setIsChecked(false);
  };

  const handleReset = () => {
    if (!currentExercise) return;
    const pool = currentExercise.scrambled_words.map((w, idx) => ({
      id: `${w}-${idx}-${Math.random()}`,
      text: w,
      originalIndex: idx
    })).sort(() => Math.random() - 0.5);
    
    setRemainingPool(pool);
    setSelectedWords([]);
    setIsChecked(false);
    setIsCorrect(false);
  };

  const handleCheckAnswer = () => {
    if (selectedWords.length === 0) return;

    const userSentence = selectedWords.map(w => w.text).join(' ');
    const normalizedUser = userSentence.replace(/\s+/g, ' ').trim().toLowerCase();
    const normalizedCorrect = currentExercise.correct_sentence.replace(/\s+/g, ' ').trim().toLowerCase();

    const correct = normalizedUser === normalizedCorrect;
    setIsChecked(true);
    setIsCorrect(correct);

    if (correct) {
      speakWord(currentExercise.correct_sentence);
      setScore(prev => prev + 1);

      // Confetti effect for encouragement
      try {
        confetti({
          particleCount: 40,
          spread: 60,
          origin: { y: 0.7 }
        });
      } catch (e) {
        // ignore if canvas-confetti fails
      }
    }
  };

  const handleNextQuestion = () => {
    if (currentIndex < unitData.exercises.length - 1) {
      setCurrentIndex(prev => prev + 1);
    } else {
      setCompleted(true);
      try {
        confetti({
          particleCount: 100,
          spread: 80,
          origin: { y: 0.5 }
        });
      } catch (e) {
        // ignore
      }
    }
  };

  const totalQuestions = unitData.exercises.length;
  const progressPercent = Math.round(((currentIndex + (isChecked && isCorrect ? 1 : 0)) / totalQuestions) * 100);

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      {/* Top Controls & Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-2 px-3 py-2 text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Quay lại</span>
        </button>

        {/* Unit Select Selector */}
        <div className="flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-indigo-600" />
          <select
            value={selectedUnitNum}
            onChange={(e) => setSelectedUnitNum(Number(e.target.value))}
            className="bg-indigo-50 border border-indigo-200 text-indigo-950 font-bold py-1.5 px-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer text-sm"
          >
            {SENTENCE_EXERCISES.map(u => (
              <option key={u.unit} value={u.unit}>
                {u.unitTitle}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2 bg-amber-50 border border-amber-200 px-3 py-1.5 rounded-xl text-amber-800 font-bold text-sm">
          <Trophy className="w-4 h-4 text-amber-500" />
          <span>{score} / {totalQuestions} điểm</span>
        </div>
      </div>

      {/* Main Game Container */}
      {!completed ? (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-md p-6 md:p-8">
          {/* Unit Header */}
          <div className="mb-6 pb-4 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <span className="inline-block px-3 py-1 text-xs font-bold text-indigo-700 bg-indigo-100 rounded-full mb-1">
                Sắp xếp từ thành câu
              </span>
              <h2 className="text-xl font-extrabold text-slate-900">{unitData.unitTitle}</h2>
            </div>

            {/* Progress Bar */}
            <div className="w-full md:w-48">
              <div className="flex justify-between text-xs font-semibold text-slate-500 mb-1">
                <span>Câu {currentIndex + 1} / {totalQuestions}</span>
                <span>{progressPercent}%</span>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                <div 
                  className="bg-indigo-600 h-2.5 rounded-full transition-all duration-300"
                  style={{ width: `${progressPercent}%` }}
                ></div>
              </div>
            </div>
          </div>

          {/* Exercise Instructions & Vietnamese Meaning */}
          <div className="bg-gradient-to-br from-indigo-50 to-blue-50/60 p-5 rounded-2xl border border-indigo-100 mb-6">
            <div className="flex items-start gap-3">
              <div className="p-2 bg-indigo-600 text-white rounded-xl shadow-sm mt-0.5">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-indigo-600">Yêu cầu bài tập</p>
                <h3 className="text-lg font-bold text-slate-800">
                  Sắp xếp các từ bên dưới để tạo thành câu Tiếng Anh hoàn chỉnh:
                </h3>
                {currentExercise.meaningVi && (
                  <p className="text-sm font-medium text-slate-600 mt-1.5 flex items-center gap-1.5">
                    <span className="font-bold text-indigo-900">Dịch nghĩa:</span> 
                    <span className="italic">"{currentExercise.meaningVi}"</span>
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Dropzone Area (Selected Words) */}
          <div className="mb-6">
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                Câu của bạn ({selectedWords.length}/{currentExercise.scrambled_words.length} từ):
              </label>
              {selectedWords.length > 0 && !(isChecked && isCorrect) && (
                <button
                  onClick={handleReset}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 hover:text-rose-700 bg-rose-50 hover:bg-rose-100 px-2.5 py-1 rounded-lg transition"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Xóa làm lại</span>
                </button>
              )}
            </div>

            <div 
              className={`min-h-[96px] p-4 rounded-2xl border-2 border-dashed flex flex-wrap items-center gap-2 transition-all ${
                isChecked
                  ? isCorrect
                    ? 'border-emerald-500 bg-emerald-50/50 shadow-sm'
                    : 'border-rose-400 bg-rose-50/50'
                  : selectedWords.length > 0
                  ? 'border-indigo-400 bg-indigo-50/30'
                  : 'border-slate-300 bg-slate-50/80'
              }`}
            >
              {selectedWords.length === 0 ? (
                <div className="w-full text-center py-4 text-slate-400 text-sm italic font-medium">
                  Bấm các ô từ màu xanh bên dưới để ghép câu tại đây ✨
                </div>
              ) : (
                selectedWords.map((wordObj) => (
                  <button
                    key={wordObj.id}
                    onClick={() => handleRemoveWordFromSelected(wordObj)}
                    disabled={isChecked && isCorrect}
                    className={`px-4 py-2.5 rounded-xl font-bold text-base shadow-sm transition transform active:scale-95 flex items-center gap-1.5 ${
                      isChecked && isCorrect
                        ? 'bg-emerald-600 text-white cursor-default'
                        : isChecked && !isCorrect
                        ? 'bg-rose-500 text-white hover:bg-rose-600'
                        : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-indigo-100'
                    }`}
                  >
                    <span>{wordObj.text}</span>
                  </button>
                ))
              )}
            </div>
          </div>

          {/* Scrambled Word Pool */}
          <div className="mb-8">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-2">
              Kho từ xáo trộn (Chạm để chọn):
            </label>
            <div className="flex flex-wrap gap-2 min-h-[60px] p-3 bg-slate-100/70 rounded-2xl border border-slate-200">
              {remainingPool.length === 0 ? (
                <div className="w-full text-center py-2 text-slate-400 text-xs font-medium">
                  Đã chọn hết các từ! Bấm "Kiểm tra kết quả" bên dưới.
                </div>
              ) : (
                remainingPool.map((wordObj) => (
                  <button
                    key={wordObj.id}
                    onClick={() => handleSelectWordFromPool(wordObj)}
                    className="px-4 py-2.5 bg-white hover:bg-indigo-50 border border-slate-300 hover:border-indigo-400 text-slate-800 font-bold rounded-xl shadow-sm hover:shadow-md transition transform hover:-translate-y-0.5 active:translate-y-0 text-base"
                  >
                    {wordObj.text}
                  </button>
                ))
              )}
            </div>
          </div>

          {/* Result Feedback Banner */}
          {isChecked && (
            <div 
              className={`p-4 rounded-2xl mb-6 flex items-start gap-3 transition-all ${
                isCorrect
                  ? 'bg-emerald-100 border border-emerald-300 text-emerald-950'
                  : 'bg-rose-100 border border-rose-300 text-rose-950'
              }`}
            >
              {isCorrect ? (
                <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0 mt-0.5" />
              ) : (
                <XCircle className="w-6 h-6 text-rose-600 shrink-0 mt-0.5" />
              )}
              <div className="flex-1">
                <h4 className="font-extrabold text-base">
                  {isCorrect ? 'Chính xác! Hoàn hảo lắm 🎉' : 'Chưa đúng rồi, hãy thử lại nhé! 💡'}
                </h4>
                <p className="text-sm mt-0.5 font-medium">
                  {isCorrect ? (
                    <span className="flex items-center gap-2">
                      Đáp án: <strong className="text-emerald-900">{currentExercise.correct_sentence}</strong>
                      <button 
                        onClick={() => speakWord(currentExercise.correct_sentence)}
                        className="p-1 bg-emerald-200 hover:bg-emerald-300 text-emerald-900 rounded-lg"
                        title="Nghe phát âm cả câu"
                      >
                        <Volume2 className="w-4 h-4" />
                      </button>
                    </span>
                  ) : (
                    <span>Gợi ý: Hãy quan sát từ viết hoa ở đầu câu và dấu câu ở cuối câu.</span>
                  )}
                </p>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            {/* Audio & Hint Helpers */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => speakWord(currentExercise.correct_sentence)}
                className="inline-flex items-center gap-1.5 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition"
                title="Nghe câu tiếng Anh đầy đủ"
              >
                <Volume2 className="w-4 h-4 text-indigo-600" />
                <span>Nghe mẫu</span>
              </button>

              <button
                onClick={() => setShowHint(!showHint)}
                className="inline-flex items-center gap-1.5 px-3 py-2 bg-amber-50 hover:bg-amber-100 text-amber-800 text-xs font-bold rounded-xl border border-amber-200 transition"
              >
                <Lightbulb className="w-4 h-4 text-amber-500" />
                <span>{showHint ? 'Ẩn đáp án' : 'Xem đáp án'}</span>
              </button>
            </div>

            {/* Check / Next Button */}
            {!isChecked || !isCorrect ? (
              <button
                onClick={handleCheckAnswer}
                disabled={selectedWords.length === 0}
                className="inline-flex items-center gap-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-extrabold rounded-xl shadow-lg shadow-indigo-200 transition text-base"
              >
                <Check className="w-5 h-5" />
                <span>Kiểm tra kết quả</span>
              </button>
            ) : (
              <button
                onClick={handleNextQuestion}
                className="inline-flex items-center gap-2 px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold rounded-xl shadow-lg shadow-emerald-200 transition text-base animate-pulse"
              >
                <span>{currentIndex < totalQuestions - 1 ? 'Câu tiếp theo' : 'Hoàn thành bài tập'}</span>
                <ChevronRight className="w-5 h-5" />
              </button>
            )}
          </div>

          {/* Hint Overlay */}
          {showHint && (
            <div className="mt-4 p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-900 font-semibold flex items-center gap-2">
              <HelpCircle className="w-4 h-4 text-amber-600 shrink-0" />
              <span>Đáp án đúng: <strong>{currentExercise.correct_sentence}</strong></span>
            </div>
          )}
        </div>
      ) : (
        /* Completion View */
        <div className="bg-white rounded-3xl border border-slate-200 shadow-xl p-8 text-center max-w-xl mx-auto">
          <div className="w-20 h-20 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-4 border-4 border-amber-300">
            <Trophy className="w-10 h-10 text-amber-500" />
          </div>

          <h2 className="text-2xl font-extrabold text-slate-900 mb-2">
            Chúc mừng bạn đã hoàn thành! 🌟
          </h2>
          <p className="text-slate-600 text-sm mb-6">
            Bạn đã xuất sắc sắp xếp hoàn tất tất cả câu bài tập của <strong>{unitData.unitTitle}</strong>!
          </p>

          <div className="bg-indigo-50 border border-indigo-100 rounded-2xl p-4 mb-6 inline-block w-full">
            <p className="text-xs font-bold text-indigo-600 uppercase mb-1">Kết quả bài tập</p>
            <p className="text-3xl font-black text-indigo-950">
              {score} / {totalQuestions} <span className="text-base font-normal text-slate-600">câu đúng</span>
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button
              onClick={handleReset}
              className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl transition text-sm flex items-center justify-center gap-2"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Luyện tập lại</span>
            </button>

            {selectedUnitNum < SENTENCE_EXERCISES.length && (
              <button
                onClick={() => setSelectedUnitNum(prev => prev + 1)}
                className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-md transition text-sm flex items-center justify-center gap-2"
              >
                <span>Sang Unit {selectedUnitNum + 1}</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            )}

            <button
              onClick={onBack}
              className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-md transition text-sm"
            >
              Trở về trang chính
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
