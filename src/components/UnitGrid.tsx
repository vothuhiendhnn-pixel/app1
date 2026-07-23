import React from 'react';
import { Unit, UserProgress, UnitProgress } from '../types';
import { BookOpen, HelpCircle, Star, Sparkles, Gamepad2, Volume2, CheckCircle2, Trophy, ArrowRight, Lightbulb, MessageSquareCode } from 'lucide-react';
import { motion } from 'motion/react';

interface UnitGridProps {
  units: Unit[];
  userProgress: UserProgress;
  onSelectUnit: (unitNum: number, mode: 'vocab' | 'quiz' | 'sentence') => void;
  searchQuery: string;
}

export const UnitGrid: React.FC<UnitGridProps> = ({
  units,
  userProgress,
  onSelectUnit,
  searchQuery
}) => {
  // Filter units based on search query (unit number, topic name, or included words)
  const filteredUnits = units.filter(unit => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase().trim();
    const matchesUnitNum = `unit ${unit.unit}`.includes(q) || `${unit.unit}` === q;
    const matchesTopic = unit.topic.toLowerCase().includes(q) || (unit.topicVi && unit.topicVi.toLowerCase().includes(q));
    const matchesWords = unit.words.some(w => w.w.toLowerCase().includes(q) || w.m.toLowerCase().includes(q) || w.ipa.toLowerCase().includes(q));
    return matchesUnitNum || matchesTopic || matchesWords;
  });

  // Calculate overall stats
  const totalCompleted = Object.keys(userProgress.unitProgress).length;
  const totalStars = (Object.values(userProgress.unitProgress) as UnitProgress[]).reduce((sum, p) => sum + p.stars, 0);

  return (
    <div className="space-y-6 pb-12">
      
      {/* Friendly EduWord 4 Mascot Banner */}
      <motion.div 
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-500 rounded-3xl p-6 text-white shadow-xl relative overflow-hidden"
      >
        <div className="absolute right-0 top-0 translate-x-10 -translate-y-10 w-60 h-60 bg-white/10 rounded-full blur-2xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
          
          <div className="flex items-center gap-4 text-center md:text-left">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center text-3xl sm:text-4xl shadow-inner shrink-0 border border-white/30">
              🐶
            </div>
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/20 backdrop-blur-sm rounded-full text-xs font-semibold mb-2">
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                <span>Trợ lý Easy English (Ms Hien) • Sách Global Success Lớp 4</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black tracking-tight">
                Xin chào bé! Cùng học 20 Unit Tiếng Anh thật vui nào!
              </h2>
              <p className="text-xs sm:text-sm text-indigo-100 mt-1 max-w-xl">
                Chọn bất kỳ Unit nào bên dưới để xem bảng từ vựng [Từ | Phiên âm IPA | Nghĩa Việt], luyện phát âm hoặc làm bài kiểm tra trắc nghiệm 3-5 câu để tích lũy sao nhé!
              </p>
            </div>
          </div>

          {/* Quick Stats Widget */}
          <div className="flex items-center gap-3 bg-white/15 backdrop-blur-md px-4 py-3 rounded-2xl border border-white/20 shrink-0">
            <div className="text-center px-2">
              <span className="text-2xl font-black text-amber-300 block">{totalStars} / 60</span>
              <span className="text-[10px] text-indigo-100 uppercase tracking-wider font-bold">Tổng số Sao</span>
            </div>
            <div className="w-px h-8 bg-white/30" />
            <div className="text-center px-2">
              <span className="text-2xl font-black text-white block">{totalCompleted} / 20</span>
              <span className="text-[10px] text-indigo-100 uppercase tracking-wider font-bold">Unit Đã học</span>
            </div>
          </div>

        </div>
      </motion.div>

      {/* Section Header & Unit Count */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 px-1">
        <div>
          <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-indigo-600" />
            <span>Danh sách 20 Unit Tiếng Anh Lớp 4</span>
          </h3>
          <p className="text-xs text-slate-500">
            {searchQuery ? `Tìm thấy ${filteredUnits.length} Unit phù hợp với từ khóa "${searchQuery}"` : 'Được biên soạn chuẩn theo chương trình SGK Global Success 4'}
          </p>
        </div>

        {searchQuery && (
          <span className="text-xs font-semibold text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full border border-indigo-100">
            Đang tìm kiếm: "{searchQuery}"
          </span>
        )}
      </div>

      {/* Grid of 20 Units */}
      {filteredUnits.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center border border-dashed border-slate-300">
          <p className="text-base font-semibold text-slate-700">Không tìm thấy Unit hay từ vựng nào phù hợp!</p>
          <p className="text-xs text-slate-500 mt-1">Hãy thử tìm từ tiếng Anh (ví dụ: "America", "cook") hoặc từ tiếng Việt (ví dụ: "Bác sĩ", "Trường học").</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredUnits.map((unit, index) => {
            const prog = userProgress.unitProgress[unit.unit] || { stars: 0, bestScore: 0, totalQuestions: 0 };
            const isCompleted = prog.stars > 0;

            return (
              <motion.div
                key={unit.unit}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.03 }}
                className="bg-white rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-md transition-all flex flex-col justify-between overflow-hidden group hover:border-indigo-300"
              >
                <div>
                  {/* Top Unit Banner Header */}
                  <div className="bg-slate-50 px-5 py-3 border-b border-slate-100 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="w-7 h-7 rounded-lg bg-indigo-600 text-white font-extrabold text-xs flex items-center justify-center shadow-xs">
                        U{unit.unit}
                      </span>
                      <span className="text-xs font-bold text-indigo-900 tracking-wide uppercase">
                        Unit {unit.unit}
                      </span>
                    </div>

                    {/* Star Progress Rating */}
                    <div className="flex items-center gap-1 bg-amber-50 px-2.5 py-1 rounded-full border border-amber-200">
                      {[1, 2, 3].map((starNum) => (
                        <Star
                          key={starNum}
                          className={`w-3.5 h-3.5 ${
                            starNum <= prog.stars
                              ? 'text-amber-500 fill-amber-400'
                              : 'text-slate-300'
                          }`}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Topic Details & Sample Words */}
                  <div className="p-5">
                    <h4 className="text-base font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">
                      {unit.topic}
                    </h4>
                    {unit.topicVi && (
                      <p className="text-xs font-medium text-slate-500 mt-0.5">
                        {unit.topicVi}
                      </p>
                    )}

                    {/* Words Chips Preview */}
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {unit.words.slice(0, 4).map((w, idx) => (
                        <span
                          key={idx}
                          className="inline-flex items-center gap-1 text-[11px] font-medium bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md"
                        >
                          {w.emoji && <span>{w.emoji}</span>}
                          <span>{w.w}</span>
                        </span>
                      ))}
                      {unit.words.length > 4 && (
                        <span className="text-[10px] font-semibold text-indigo-600 bg-indigo-50 px-1.5 py-0.5 rounded-md">
                          +{unit.words.length - 4} từ nữa
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Bottom Action Buttons */}
                <div className="px-4 pb-4 pt-2.5 grid grid-cols-3 gap-1.5 border-t border-slate-100 bg-slate-50/50">
                  <button
                    onClick={() => onSelectUnit(unit.unit, 'vocab')}
                    className="flex flex-col sm:flex-row items-center justify-center gap-1 px-2 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-bold rounded-xl transition-all shadow-2xs text-center"
                    title="Bảng từ vựng & Flashcards"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>Từ vựng</span>
                  </button>

                  <button
                    onClick={() => onSelectUnit(unit.unit, 'quiz')}
                    className="flex flex-col sm:flex-row items-center justify-center gap-1 px-2 py-2 bg-amber-500 hover:bg-amber-600 text-white text-[11px] font-bold rounded-xl transition-all shadow-2xs text-center"
                    title="Bài tập trắc nghiệm 3-5 câu"
                  >
                    <HelpCircle className="w-3.5 h-3.5" />
                    <span>Quiz</span>
                  </button>

                  <button
                    onClick={() => onSelectUnit(unit.unit, 'sentence')}
                    className="flex flex-col sm:flex-row items-center justify-center gap-1 px-2 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold rounded-xl transition-all shadow-2xs text-center"
                    title="Sắp xếp từ thành câu hoàn chỉnh"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Ghép câu</span>
                  </button>
                </div>

              </motion.div>
            );
          })}
        </div>
      )}

    </div>
  );
};
