import React from 'react';
import { UserProgress, Unit, UnitProgress } from '../types';
import { speakWord } from '../utils/speech';
import { Star, Trophy, BookOpen, Volume2, Trash2, Award, Sparkles, CheckCircle2 } from 'lucide-react';

interface ProgressStatsProps {
  units: Unit[];
  userProgress: UserProgress;
  onToggleStarWord: (word: string) => void;
  onSelectUnit: (unitNum: number) => void;
  onResetProgress: () => void;
}

export const ProgressStats: React.FC<ProgressStatsProps> = ({
  units,
  userProgress,
  onToggleStarWord,
  onSelectUnit,
  onResetProgress
}) => {
  const progressValues = Object.values(userProgress.unitProgress) as UnitProgress[];
  const totalStars = progressValues.reduce((sum, p) => sum + p.stars, 0);
  const completedUnitsCount = progressValues.filter(p => p.stars > 0).length;

  // Gather all words in database that are in userProgress.starredWords
  const allWords = units.flatMap(u => u.words.map(w => ({ ...w, unitNum: u.unit })));
  const starredWordObjs = allWords.filter(w => userProgress.starredWords.includes(w.w));

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      
      {/* Top Header Card */}
      <div className="bg-gradient-to-r from-amber-500 via-orange-500 to-pink-500 rounded-3xl p-6 text-white shadow-lg flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-4 text-center sm:text-left">
          <div className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center text-3xl shrink-0 border border-white/30">
            🏆
          </div>
          <div>
            <h2 className="text-xl sm:text-2xl font-black">Góc Thành Tích Học Tập</h2>
            <p className="text-xs sm:text-sm text-amber-100 mt-1">
              Theo dõi số Ngôi Sao đã sưu tầm và danh sách từ vựng cần ôn lại
            </p>
          </div>
        </div>

        {/* Stats Pills */}
        <div className="flex items-center gap-3 bg-white/20 backdrop-blur-md px-5 py-3 rounded-2xl border border-white/20 shrink-0">
          <div className="text-center px-2">
            <span className="text-2xl font-black text-amber-200 block">{totalStars} / 60</span>
            <span className="text-[10px] text-amber-100 font-bold uppercase">Ngôi Sao</span>
          </div>
          <div className="w-px h-8 bg-white/30" />
          <div className="text-center px-2">
            <span className="text-2xl font-black text-white block">{completedUnitsCount} / 20</span>
            <span className="text-[10px] text-amber-100 font-bold uppercase">Unit Đạt Sao</span>
          </div>
        </div>
      </div>

      {/* Main Grid Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* LEFT COLUMN: Starred/Bookmarked Revision Words */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Star className="w-5 h-5 text-amber-500 fill-amber-400" />
              <span>Từ vựng đã đánh dấu ({starredWordObjs.length})</span>
            </h3>
            <span className="text-xs text-slate-400 font-medium">Ôn tập lại</span>
          </div>

          {starredWordObjs.length === 0 ? (
            <div className="bg-slate-50 rounded-2xl p-6 text-center border border-dashed border-slate-200">
              <p className="text-xs font-semibold text-slate-600">
                Chưa có từ vựng nào được đánh dấu sao.
              </p>
              <p className="text-[11px] text-slate-400 mt-1">
                Bấm vào biểu tượng ngôi sao ⭐ cạnh bất kỳ từ vựng nào để lưu vào danh sách ôn tập này!
              </p>
            </div>
          ) : (
            <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
              {starredWordObjs.map((wordObj, i) => (
                <div
                  key={i}
                  className="bg-slate-50 hover:bg-indigo-50/50 p-3 rounded-2xl border border-slate-200 flex items-center justify-between transition-colors"
                >
                  <div className="flex items-center gap-2.5">
                    {wordObj.emoji && <span className="text-lg">{wordObj.emoji}</span>}
                    <div>
                      <span className="font-extrabold text-slate-900 text-sm block">
                        {wordObj.w}
                      </span>
                      <span className="text-xs text-slate-500 font-medium">
                        {wordObj.m} • <span className="font-mono text-indigo-700">{wordObj.ipa}</span>
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => speakWord(wordObj.w, false)}
                      className="p-1.5 bg-indigo-100 hover:bg-indigo-600 text-indigo-700 hover:text-white rounded-xl transition-colors"
                      title="Nghe đọc"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => onToggleStarWord(wordObj.w)}
                      className="p-1.5 text-amber-400 hover:text-slate-300 transition-colors"
                      title="Bỏ đánh dấu"
                    >
                      <Star className="w-4 h-4 fill-amber-400" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* RIGHT COLUMN: Unit Progress Breakdown */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-indigo-600" />
              <span>Tiến độ 20 Unit</span>
            </h3>
            <span className="text-xs text-slate-400 font-medium">Bảng kết quả</span>
          </div>

          <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
            {units.map((unit) => {
              const prog = userProgress.unitProgress[unit.unit] || { stars: 0, bestScore: 0, totalQuestions: 0 };

              return (
                <div
                  key={unit.unit}
                  onClick={() => onSelectUnit(unit.unit)}
                  className="bg-slate-50 hover:bg-indigo-50/50 p-3 rounded-2xl border border-slate-200 flex items-center justify-between cursor-pointer transition-colors"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="w-6 h-6 rounded-lg bg-indigo-600 text-white font-bold text-xs flex items-center justify-center">
                      U{unit.unit}
                    </span>
                    <div>
                      <span className="font-bold text-slate-800 text-xs sm:text-sm block">
                        Unit {unit.unit}: {unit.topic}
                      </span>
                      <span className="text-[11px] text-slate-400 font-medium">
                        {unit.words.length} từ vựng
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1">
                    {[1, 2, 3].map((s) => (
                      <Star
                        key={s}
                        className={`w-3.5 h-3.5 ${s <= prog.stars ? 'text-amber-400 fill-amber-400' : 'text-slate-300'}`}
                      />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>

      {/* Danger Zone: Reset Progress */}
      <div className="bg-slate-100 rounded-3xl p-5 border border-slate-200 flex items-center justify-between">
        <div>
          <h4 className="text-xs font-bold text-slate-700">Xóa lịch sử học tập & làm mới</h4>
          <p className="text-[11px] text-slate-500">Đặt lại tất cả số sao và từ vựng đã lưu về ban đầu</p>
        </div>

        <button
          onClick={() => {
            if (window.confirm("Bạn có chắc chắn muốn làm mới lại tiến độ học tập từ đầu không?")) {
              onResetProgress();
            }
          }}
          className="px-4 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-xs rounded-xl border border-rose-200 transition-colors flex items-center gap-1.5"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>Đặt lại tiến độ</span>
        </button>
      </div>

    </div>
  );
};
