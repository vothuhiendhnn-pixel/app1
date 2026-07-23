import React from 'react';
import { BookOpen, Star, Sparkles, Trophy, Search, BotMessageSquare, RotateCcw } from 'lucide-react';

interface HeaderProps {
  currentView: 'units' | 'vocab' | 'quiz' | 'sentence' | 'spelling' | 'matching' | 'ai' | 'stats';
  onNavigate: (view: 'units' | 'vocab' | 'quiz' | 'sentence' | 'spelling' | 'matching' | 'ai' | 'stats') => void;
  totalStars: number;
  starredCount: number;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  selectedUnitNum?: number;
}

export const Header: React.FC<HeaderProps> = ({
  currentView,
  onNavigate,
  totalStars,
  starredCount,
  searchQuery,
  onSearchChange,
  selectedUnitNum
}) => {
  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-indigo-100 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20 gap-2 sm:gap-4">
          
          {/* Logo & Branding */}
          <div 
            onClick={() => onNavigate('units')}
            className="flex items-center gap-3 cursor-pointer group select-none"
          >
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-gradient-to-tr from-indigo-600 via-purple-600 to-pink-500 flex items-center justify-center text-white shadow-md group-hover:scale-105 transition-transform">
              <span className="text-xl sm:text-2xl font-black tracking-wider">EE</span>
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h1 className="text-lg sm:text-xl font-extrabold bg-gradient-to-r from-indigo-700 via-purple-700 to-pink-600 bg-clip-text text-transparent">
                  Easy English
                </h1>
                <span className="bg-pink-100 text-pink-800 text-[10px] font-bold px-1.5 py-0.5 rounded-full border border-pink-300">
                  Ms Hien
                </span>
              </div>
              <p className="text-xs text-slate-500 font-medium hidden sm:block">
                Tiếng Anh Lớp 4 Global Success • Trợ lý học tập thông minh
              </p>
            </div>
          </div>

          {/* Quick Search Bar */}
          <div className="flex-1 max-w-md mx-2 hidden md:block">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Tìm từ vựng, phiên âm hay bài học (Unit)..."
                className="w-full pl-9 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all"
              />
              {searchQuery && (
                <button 
                  onClick={() => onSearchChange('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-slate-600"
                >
                  Xóa
                </button>
              )}
            </div>
          </div>

          {/* User Achievement Stats & Navigation Actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            
            {/* Stars Count Badge */}
            <div 
              onClick={() => onNavigate('stats')}
              className="flex items-center gap-1.5 bg-amber-50 border border-amber-200 px-3 py-1.5 rounded-xl cursor-pointer hover:bg-amber-100 transition-colors shadow-2xs"
              title="Tổng số sao đã đạt được"
            >
              <Star className="w-5 h-5 text-amber-500 fill-amber-400 animate-pulse" />
              <div className="text-left">
                <span className="text-xs font-bold text-amber-900 block leading-none">
                  {totalStars} / 60
                </span>
                <span className="text-[9px] text-amber-700 font-medium hidden sm:inline">
                  Ngôi sao
                </span>
              </div>
            </div>

            {/* AI Assistant Chat Trigger */}
            <button
              onClick={() => onNavigate('ai')}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                currentView === 'ai'
                  ? 'bg-purple-600 text-white shadow-md'
                  : 'bg-purple-50 text-purple-700 hover:bg-purple-100 border border-purple-200'
              }`}
            >
              <BotMessageSquare className="w-4 h-4" />
              <span className="hidden sm:inline">Hỏi Trợ Lý AI</span>
            </button>

            {/* Units Back/Home Button if inside sub-view */}
            {currentView !== 'units' && (
              <button
                onClick={() => onNavigate('units')}
                className="flex items-center gap-1 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs sm:text-sm font-semibold transition-colors"
              >
                <BookOpen className="w-4 h-4" />
                <span>20 Unit</span>
              </button>
            )}

          </div>

        </div>

        {/* Mobile Search Bar */}
        <div className="pb-3 md:hidden">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Tìm kiếm từ vựng hay Unit..."
              className="w-full pl-9 pr-4 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        </div>

      </div>
    </header>
  );
};
