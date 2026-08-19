import React from 'react';
import {
  X,
  Flame,
  CheckCircle2,
  Calendar,
  Award,
  Trophy,
  Sparkles,
  TrendingUp,
  Clock,
} from 'lucide-react';
import { StreakData } from '../types';
import { getPast7DaysStreak, getStreakMilestone } from '../utils/streak';

interface StreakModalProps {
  isOpen: boolean;
  onClose: () => void;
  streakData: StreakData;
}

export const StreakModal: React.FC<StreakModalProps> = ({
  isOpen,
  onClose,
  streakData,
}) => {
  if (!isOpen) return null;

  const past7Days = getPast7DaysStreak(streakData.activeDates || []);
  const milestone = getStreakMilestone(streakData.currentStreak);

  return (
    <div className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-slate-700/80 rounded-2xl w-full max-w-md shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/40">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-orange-500/10 border border-orange-500/20 flex items-center justify-center text-orange-400">
              <Flame className="w-4 h-4 fill-orange-400 animate-pulse" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white flex items-center gap-2 font-['Outfit']">
                Study Streak & Habits
              </h2>
              <p className="text-xs text-slate-400">Gamified daily learning consistency</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-5 text-center">
          {/* Main Streak Flame Display */}
          <div className="relative py-2">
            <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-amber-500/20 via-orange-500/30 to-rose-500/20 border border-orange-500/40 mx-auto flex items-center justify-center shadow-lg shadow-orange-500/10">
              <Flame className="w-10 h-10 text-orange-400 fill-orange-400 animate-bounce" />
            </div>
            <div className="mt-3">
              <span className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight font-mono">
                {streakData.currentStreak} {streakData.currentStreak === 1 ? 'Day' : 'Days'}
              </span>
              <p className="text-xs text-orange-400 font-semibold uppercase tracking-wider mt-0.5">
                Consecutive Study Streak
              </p>
            </div>
          </div>

          {/* Active Today Status */}
          <div className="flex items-center justify-center gap-2 bg-emerald-950/40 border border-emerald-500/30 py-2 px-3.5 rounded-xl text-xs font-semibold text-emerald-300">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>Streak logged for today! Keep the momentum going.</span>
          </div>

          {/* 7-Day Activity Matrix */}
          <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3.5 space-y-2">
            <div className="flex items-center justify-between text-xs text-slate-400 px-1 font-semibold">
              <span className="flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-indigo-400" /> Past 7 Days
              </span>
              <span className="text-[11px] text-slate-400 font-mono">
                {past7Days.filter((d) => d.isActive).length}/7 Active
              </span>
            </div>

            <div className="grid grid-cols-7 gap-1.5 pt-1">
              {past7Days.map((day, idx) => (
                <div
                  key={idx}
                  className={`flex flex-col items-center py-2 px-1 rounded-lg border text-center transition ${
                    day.isActive
                      ? 'bg-orange-500/15 border-orange-500/50 text-orange-300'
                      : 'bg-slate-900 border-slate-800 text-slate-400'
                  } ${day.isToday ? 'ring-1 ring-amber-400' : ''}`}
                >
                  <span className="text-[10px] uppercase font-bold">{day.dayLabel}</span>
                  <span className="text-xs font-mono font-semibold my-0.5">{day.dayNumber}</span>
                  {day.isActive ? (
                    <Flame className="w-3.5 h-3.5 text-orange-400 fill-orange-400 mx-auto" />
                  ) : (
                    <div className="w-1.5 h-1.5 rounded-full bg-slate-700 mx-auto my-1" />
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Gamified Tier & Milestone Progress */}
          <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3.5 text-left space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-xl">{milestone.badgeEmoji}</span>
                <div>
                  <span className="text-xs font-bold text-slate-100">{milestone.currentTier}</span>
                  <p className="text-[10px] text-slate-400">Current Scholar Rank</p>
                </div>
              </div>
              <span className="text-[11px] font-semibold text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded-full border border-indigo-500/20">
                Next: {milestone.nextGoal} Days ({milestone.nextTier})
              </span>
            </div>

            {/* Progress Bar */}
            <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
              <div
                className="bg-gradient-to-r from-orange-500 to-indigo-500 h-full transition-all duration-500 rounded-full"
                style={{ width: `${Math.max(10, milestone.progressPercent)}%` }}
              />
            </div>
            <p className="text-[11px] text-slate-400 italic">
              &ldquo;{milestone.motivationalQuote}&rdquo;
            </p>
          </div>

          {/* Lifetime Stats */}
          <div className="grid grid-cols-2 gap-2 pt-1">
            <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl text-left">
              <span className="text-[10px] uppercase font-bold text-slate-400 flex items-center gap-1">
                <Trophy className="w-3 h-3 text-amber-400" /> Longest Streak
              </span>
              <span className="text-lg font-bold text-slate-100 font-mono">
                {streakData.longestStreak} {streakData.longestStreak === 1 ? 'day' : 'days'}
              </span>
            </div>
            <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl text-left">
              <span className="text-[10px] uppercase font-bold text-slate-400 flex items-center gap-1">
                <TrendingUp className="w-3 h-3 text-cyan-400" /> Total Active Days
              </span>
              <span className="text-lg font-bold text-slate-100 font-mono">
                {streakData.totalStudyDays} {streakData.totalStudyDays === 1 ? 'day' : 'days'}
              </span>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-full py-2.5 bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-500 hover:to-amber-500 text-white font-semibold rounded-xl text-xs shadow-lg shadow-orange-900/20 transition"
          >
            Keep Learning
          </button>
        </div>
      </div>
    </div>
  );
};
