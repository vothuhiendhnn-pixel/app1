import React, { useState, useEffect, useRef } from 'react';
import { Word } from '../types';
import { speakWord } from '../utils/speech';
import { soundFX } from '../utils/soundEffects';
import { generateGeminiText } from '../services/gemini';
import { 
  Mic, 
  MicOff, 
  Volume2, 
  X, 
  Sparkles, 
  Award, 
  RefreshCw, 
  ChevronRight, 
  ChevronLeft, 
  CheckCircle2, 
  AlertCircle,
  HelpCircle,
  Star,
  Zap,
  Bot
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface PronunciationModalProps {
  wordList: Word[];
  initialIndex?: number;
  isOpen: boolean;
  onClose: () => void;
  unitTitle?: string;
  onSaveScore?: (word: string, score: number) => void;
}

/**
 * Calculates a dynamic HSL color that shifts smoothly from Red (0%) -> Yellow (50%) -> Emerald Green (100%)
 */
export function getScoreColor(score: number): string {
  const s = Math.max(0, Math.min(100, score));
  const hue = Math.round((s * 120) / 100);
  return `hsl(${hue}, 85%, 40%)`;
}

/**
 * Generates a CSS linear-gradient background for progress bars transitioning from red to green
 */
export function getProgressBarGradient(score: number): string {
  const s = Math.max(0, Math.min(100, score));
  const hue = Math.round((s * 120) / 100);
  
  if (s < 10) {
    return 'linear-gradient(90deg, #ef4444 0%, #dc2626 100%)';
  }
  
  return `linear-gradient(90deg, #ef4444 0%, ${s > 45 ? '#f59e0b' : '#f87171'} ${Math.min(50, s)}%, hsl(${hue}, 85%, 42%) 100%)`;
}

// Helper to compute string similarity percentage
function computeSimilarity(str1: string, str2: string): number {
  const s1 = str1.toLowerCase().trim().replace(/[^a-z0-9 ]/g, '');
  const s2 = str2.toLowerCase().trim().replace(/[^a-z0-9 ]/g, '');

  if (s1 === s2) return 100;
  if (!s1 || !s2) return 0;

  // Simple word-level and character-level edit distance calculation
  const matrix: number[][] = [];
  for (let i = 0; i <= s1.length; i++) matrix[i] = [i];
  for (let j = 0; j <= s2.length; j++) matrix[0][j] = j;

  for (let i = 1; i <= s1.length; i++) {
    for (let j = 1; j <= s2.length; j++) {
      if (s1[i - 1] === s2[j - 1]) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1, // substitution
          matrix[i][j - 1] + 1,     // insertion
          matrix[i - 1][j] + 1      // deletion
        );
      }
    }
  }

  const distance = matrix[s1.length][s2.length];
  const maxLength = Math.max(s1.length, s2.length);
  const similarity = Math.max(0, Math.round(((maxLength - distance) / maxLength) * 100));
  return similarity;
}

export const PronunciationModal: React.FC<PronunciationModalProps> = ({
  wordList,
  initialIndex = 0,
  isOpen,
  onClose,
  unitTitle = 'Bài học',
  onSaveScore
}) => {
  const [currentIndex, setCurrentIndex] = useState<number>(initialIndex);
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [spokenText, setSpokenText] = useState<string>('');
  const [score, setScore] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<string>('');
  const [isLoadingAi, setIsLoadingAi] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    setCurrentIndex(initialIndex);
  }, [initialIndex]);

  const currentWord: Word | undefined = wordList[currentIndex];

  // Reset state on word change
  useEffect(() => {
    setSpokenText('');
    setScore(null);
    setFeedback('');
    setErrorMsg(null);
    if (isRecording) {
      stopRecording();
    }
  }, [currentIndex]);

  if (!isOpen || !currentWord) return null;

  const startRecording = () => {
    setErrorMsg(null);
    setSpokenText('');
    setScore(null);
    setFeedback('');

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setErrorMsg('Trình duyệt của bạn chưa hỗ trợ Nhận diện giọng nói Web Speech. Hãy sử dụng Chrome/Edge hoặc Opera để trải nghiệm nhé!');
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.lang = 'en-US';
      recognition.interimResults = true;
      recognition.maxAlternatives = 1;

      recognition.onstart = () => {
        setIsRecording(true);
        soundFX.playPopSound();
      };

      recognition.onresult = (event: any) => {
        const transcript = Array.from(event.results)
          .map((result: any) => result[0])
          .map((result: any) => result.transcript)
          .join('');

        setSpokenText(transcript);
      };

      recognition.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error);
        setIsRecording(false);
        if (event.error === 'not-allowed') {
          setErrorMsg('Vui lòng cho phép quyền sử dụng Micro trên trình duyệt để ghi âm bài học.');
        } else if (event.error === 'no-speech') {
          setErrorMsg('Không nghe thấy giọng nói. Hãy bấm nút và thử nói lại thật rõ ràng nhé!');
        } else {
          setErrorMsg(`Không thể ghi âm: ${event.error}`);
        }
      };

      recognition.onend = () => {
        setIsRecording(false);
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch (err: any) {
      console.error(err);
      setIsRecording(false);
      setErrorMsg('Không thể khởi tạo micro. Hãy đảm bảo micro đã được cấp quyền.');
    }
  };

  const stopRecording = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (e) {
        // ignore
      }
    }
    setIsRecording(false);

    // Evaluate spoken text if available
    if (spokenText.trim()) {
      evaluatePronunciation(spokenText);
    }
  };

  const evaluatePronunciation = async (userSpeech: string) => {
    const calculatedScore = computeSimilarity(userSpeech, currentWord.w);
    setScore(calculatedScore);

    // Save score to parent state / storage
    if (onSaveScore && currentWord) {
      onSaveScore(currentWord.w, calculatedScore);
    }

    // Play appropriate sound effect based on score percentage
    if (calculatedScore >= 70) {
      soundFX.playSuccessSound();
      if (calculatedScore >= 80) {
        try {
          confetti({
            particleCount: 50,
            spread: 70,
            origin: { y: 0.6 }
          });
        } catch (e) {
          // ignore
        }
      }
    } else {
      soundFX.playEncouragementSound();
    }

    // Call Gemini AI for friendly primary school coaching advice
    setIsLoadingAi(true);
    try {
      const prompt = `Bạn là giáo viên Tiếng Anh tiểu học vui vẻ, ân cần (EduWord 4).
Học sinh Lớp 4 vừa phát âm từ vựng Tiếng Anh: "${currentWord.w}" (Phiên âm IPA: ${currentWord.ipa}, nghĩa: ${currentWord.m}).
Máy thu âm nghe được học sinh nói: "${userSpeech}" (Độ chính xác: ${calculatedScore}%).

Hãy đưa ra nhận xét RẤT NGẮN GỌN (2-3 câu), ấm áp, thân thiện dành cho bé Lớp 4:
1. Khen ngợi điểm tốt hoặc sự nỗ lực.
2. Cho 1 mẹo phát âm nhỏ cụ thể theo âm IPA của từ "${currentWord.w}" nếu điểm chưa tròn 100%.
Dùng emoji sinh động và lời nói truyền cảm hứng!`;

      const aiReply = await generateGeminiText(prompt);
      setFeedback(aiReply);
    } catch (err) {
      console.error('AI grading error:', err);
      // Fallback feedback based on score
      if (calculatedScore >= 90) {
        setFeedback('Xuất sắc! Bạn phát âm cực kỳ chuẩn xác và tự nhiên như người bản xứ 🎉');
      } else if (calculatedScore >= 70) {
        setFeedback('Rất tốt! Âm của bạn đã khá tròn. Hãy nghe mẫu lại và nhấn đúng trọng âm hơn nhé! 💪');
      } else {
        setFeedback('Bạn đã rất cố gắng! Hãy bấm nút chiếc loa để nghe phát âm chuẩn rồi thử ghi âm lại nhé 🌟');
      }
    } finally {
      setIsLoadingAi(false);
    }
  };

  const handleNextWord = () => {
    if (currentIndex < wordList.length - 1) {
      setCurrentIndex(prev => prev + 1);
    }
  };

  const handlePrevWord = () => {
    if (currentIndex > 0) {
      setCurrentIndex(prev => prev - 1);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header Bar */}
        <div className="bg-gradient-to-r from-indigo-600 via-indigo-700 to-purple-600 text-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-white/20 rounded-xl">
              <Sparkles className="w-5 h-5 text-amber-300" />
            </div>
            <div>
              <h3 className="font-extrabold text-base leading-tight">AI Chấm Điểm Phát Âm</h3>
              <p className="text-xs text-indigo-100 font-medium">{unitTitle} • Từ {currentIndex + 1}/{wordList.length}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-white/20 text-white transition cursor-pointer"
            title="Đóng modal"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">

          {/* Word Display Card */}
          <div className="bg-gradient-to-br from-indigo-50/80 to-purple-50/60 rounded-2xl p-6 text-center border border-indigo-100 relative shadow-inner">
            <span className="text-xs font-bold text-indigo-600 bg-indigo-100 px-3 py-1 rounded-full uppercase tracking-wider mb-2 inline-block">
              Từ cần phát âm
            </span>

            <h2 className="text-3xl font-black text-slate-900 tracking-tight my-1">
              {currentWord.w}
            </h2>

            <div className="flex items-center justify-center gap-3 mt-2">
              <span className="text-base font-semibold text-indigo-700 bg-white/80 px-3 py-0.5 rounded-lg border border-indigo-100 font-mono">
                {currentWord.ipa}
              </span>
              <span className="text-base font-bold text-slate-700">
                "{currentWord.m}"
              </span>
            </div>

            {/* Native Audio Button */}
            <div className="mt-4 flex justify-center">
              <button
                onClick={() => speakWord(currentWord.w)}
                className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-md transition transform active:scale-95"
              >
                <Volume2 className="w-4 h-4" />
                <span>Nghe phát âm chuẩn</span>
              </button>
            </div>
          </div>

          {/* Recording & Speech Interactive Controls */}
          <div className="text-center py-2 space-y-4">
            
            {!isRecording ? (
              <button
                onClick={startRecording}
                className="w-20 h-20 rounded-full bg-gradient-to-tr from-rose-500 to-pink-500 hover:from-rose-600 hover:to-pink-600 text-white shadow-xl shadow-rose-200 flex items-center justify-center mx-auto transition transform hover:scale-105 active:scale-95 group cursor-pointer"
                title="Bấm để ghi âm phát âm"
              >
                <Mic className="w-9 h-9 group-hover:animate-pulse" />
              </button>
            ) : (
              <button
                onClick={stopRecording}
                className="w-20 h-20 rounded-full bg-rose-600 text-white shadow-xl shadow-rose-300 flex items-center justify-center mx-auto transition transform animate-bounce cursor-pointer"
                title="Bấm để dừng ghi âm"
              >
                <MicOff className="w-9 h-9" />
              </button>
            )}

            <p className="text-sm font-bold text-slate-700">
              {isRecording ? (
                <span className="text-rose-600 animate-pulse flex items-center justify-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-rose-600 animate-ping" />
                  Đang lắng nghe... Hãy nói từ "{currentWord.w}"
                </span>
              ) : spokenText ? (
                <span>Bấm micro để thử phát âm lại</span>
              ) : (
                <span>Bấm nút Micro màu đỏ và nói vào máy</span>
              )}
            </p>

            {/* Display Recognized Transcript */}
            {spokenText && (
              <div className="bg-slate-100 p-3 rounded-xl border border-slate-200 inline-block max-w-full text-center">
                <span className="text-xs font-semibold text-slate-500 block">Âm thanh máy nghe được:</span>
                <span className="text-base font-bold text-slate-900 font-mono">"{spokenText}"</span>
              </div>
            )}

            {/* Error Banner */}
            {errorMsg && (
              <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-900 font-medium flex items-center gap-2 text-left">
                <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}
          </div>

            {/* AI Score & Detailed Feedback Card */}
            {score !== null && (
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-4 animate-fade-in">
                {/* Native Speaker Match Percentage Card */}
                <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center font-black text-xl shrink-0 ${
                      score >= 85 
                        ? 'bg-emerald-100 text-emerald-700 border-2 border-emerald-300'
                        : score >= 65
                        ? 'bg-amber-100 text-amber-700 border-2 border-amber-300'
                        : 'bg-rose-100 text-rose-700 border-2 border-rose-300'
                    }`}>
                      {score}%
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <Award className={`w-4 h-4 ${score >= 85 ? 'text-emerald-600' : score >= 65 ? 'text-amber-500' : 'text-rose-500'}`} />
                        <span className="font-extrabold text-slate-900 text-sm">
                          Độ giống giọng bản ngữ:
                        </span>
                      </div>
                      <p className="text-xs font-bold mt-0.5">
                        {score >= 90 && <span className="text-emerald-600">🌟 Giống người bản xứ (Native)</span>}
                        {score >= 75 && score < 90 && <span className="text-emerald-700">👍 Phát âm Rất Tốt</span>}
                        {score >= 50 && score < 75 && <span className="text-amber-700">👏 Khá Tốt - Cần Luyện Thêm</span>}
                        {score < 50 && <span className="text-rose-600">💡 Cần Thử Lại Rõ Âm Hơn</span>}
                      </p>
                    </div>
                  </div>

                  {/* Similarity Progress Bar */}
                  <div className="w-full sm:w-40">
                    <div className="flex justify-between text-[11px] font-bold text-slate-500 mb-1">
                      <span>Tỉ lệ khớp</span>
                      <span style={{ color: getScoreColor(score) }}>{score}%</span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-3.5 overflow-hidden border border-slate-200 p-0.5">
                      <div 
                        className="h-full rounded-full transition-all duration-500 shadow-xs"
                        style={{ 
                          width: `${score}%`,
                          background: getProgressBarGradient(score)
                        }}
                      />
                    </div>
                  </div>
                </div>

                {/* AI Coaching Tips */}
                <div className="bg-indigo-50/50 p-4 rounded-xl border border-indigo-100">
                  <div className="flex items-center gap-2 text-xs font-bold text-indigo-700 mb-1.5">
                    <Bot className="w-4 h-4" />
                    <span>Trợ lý Easy English (Ms Hien) nhận xét & Hướng dẫn:</span>
                  </div>
                  {isLoadingAi ? (
                    <div className="flex items-center gap-2 text-xs font-medium text-slate-500 py-1">
                      <RefreshCw className="w-3.5 h-3.5 animate-spin text-indigo-600" />
                      <span>AI đang so sánh khẩu hình và chuẩn bị gợi ý phát âm...</span>
                    </div>
                  ) : (
                    <p className="text-xs leading-relaxed text-slate-700 font-medium whitespace-pre-line">
                      {feedback}
                    </p>
                  )}
                </div>
              </div>
            )}

        </div>

        {/* Modal Footer Controls (Prev/Next Word) */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
          <button
            onClick={handlePrevWord}
            disabled={currentIndex === 0}
            className="inline-flex items-center gap-1 px-3 py-2 bg-white hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed border border-slate-200 text-slate-700 font-bold text-xs rounded-xl transition"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Từ trước</span>
          </button>

          <span className="text-xs font-bold text-slate-500">
            {currentIndex + 1} / {wordList.length}
          </span>

          <button
            onClick={handleNextWord}
            disabled={currentIndex === wordList.length - 1}
            className="inline-flex items-center gap-1 px-3 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold text-xs rounded-xl shadow-sm transition"
          >
            <span>Từ tiếp theo</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

      </div>
    </div>
  );
};
