import { StreakData } from '../types';

const STREAK_STORAGE_KEY = 'student_jarvis_study_streak_v1';

export function getTodayDateString(): string {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getYesterdayDateString(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function loadStreakData(): StreakData {
  try {
    const raw = localStorage.getItem(STREAK_STORAGE_KEY);
    if (raw) {
      const parsed: StreakData = JSON.parse(raw);
      return parsed;
    }
  } catch (e) {
    console.warn('Failed to load streak data:', e);
  }

  // Initial default (new user begins on Day 1 streak upon first interaction)
  const today = getTodayDateString();
  const initial: StreakData = {
    currentStreak: 1,
    lastInteractionDate: today,
    activeDates: [today],
    longestStreak: 1,
    totalStudyDays: 1,
  };

  try {
    localStorage.setItem(STREAK_STORAGE_KEY, JSON.stringify(initial));
  } catch (e) {}

  return initial;
}

export function recordDailyInteraction(): { data: StreakData; streakIncreased: boolean } {
  const current = loadStreakData();
  const today = getTodayDateString();
  const yesterday = getYesterdayDateString();

  let streakIncreased = false;
  let newStreak = current.currentStreak;
  let activeDates = current.activeDates || [];

  if (current.lastInteractionDate === today) {
    // Already interacted today, streak maintained
    if (!activeDates.includes(today)) {
      activeDates = [...activeDates, today];
    }
  } else if (current.lastInteractionDate === yesterday) {
    // Interacted yesterday! Consecutive streak continued!
    newStreak = (current.currentStreak || 0) + 1;
    streakIncreased = true;
    if (!activeDates.includes(today)) {
      activeDates = [...activeDates, today];
    }
  } else {
    // Streak broken (gap of more than 1 day) or brand new start
    newStreak = 1;
    streakIncreased = true;
    if (!activeDates.includes(today)) {
      activeDates = [...activeDates, today];
    }
  }

  const updated: StreakData = {
    currentStreak: Math.max(1, newStreak),
    lastInteractionDate: today,
    activeDates: activeDates.slice(-30), // keep past 30 days
    longestStreak: Math.max(current.longestStreak || 1, newStreak),
    totalStudyDays: activeDates.length,
  };

  try {
    localStorage.setItem(STREAK_STORAGE_KEY, JSON.stringify(updated));
  } catch (e) {}

  return { data: updated, streakIncreased };
}

export interface DayStreakItem {
  dayLabel: string;
  dayNumber: number;
  dateStr: string;
  isActive: boolean;
  isToday: boolean;
}

export function getPast7DaysStreak(activeDates: string[]): DayStreakItem[] {
  const result: DayStreakItem[] = [];
  const todayStr = getTodayDateString();

  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const dateStr = `${year}-${month}-${day}`;

    result.push({
      dayLabel: dayNames[d.getDay()],
      dayNumber: d.getDate(),
      dateStr,
      isActive: activeDates.includes(dateStr),
      isToday: dateStr === todayStr,
    });
  }

  return result;
}

export interface StreakMilestone {
  currentTier: string;
  badgeEmoji: string;
  nextGoal: number;
  nextTier: string;
  progressPercent: number;
  motivationalQuote: string;
}

export function getStreakMilestone(currentStreak: number): StreakMilestone {
  if (currentStreak >= 30) {
    return {
      currentTier: 'JARVIS Prodigy',
      badgeEmoji: '👑',
      nextGoal: 50,
      nextTier: 'Grand Scholar',
      progressPercent: Math.min(100, Math.round((currentStreak / 50) * 100)),
      motivationalQuote: 'Phenomenal consistency! You have forged an unbreakable daily study discipline.',
    };
  } else if (currentStreak >= 14) {
    return {
      currentTier: 'Habit Master',
      badgeEmoji: '🏆',
      nextGoal: 30,
      nextTier: 'JARVIS Prodigy',
      progressPercent: Math.round(((currentStreak - 14) / 16) * 100),
      motivationalQuote: 'Two weeks of uninterrupted focus! Learning is becoming second nature.',
    };
  } else if (currentStreak >= 7) {
    return {
      currentTier: 'Weekly Scholar',
      badgeEmoji: '⚡',
      nextGoal: 14,
      nextTier: 'Habit Master',
      progressPercent: Math.round(((currentStreak - 7) / 7) * 100),
      motivationalQuote: 'Full week streak locked in! Your neural pathways are compounding knowledge.',
    };
  } else if (currentStreak >= 3) {
    return {
      currentTier: 'Momentum Builder',
      badgeEmoji: '🔥',
      nextGoal: 7,
      nextTier: 'Weekly Scholar',
      progressPercent: Math.round(((currentStreak - 3) / 4) * 100),
      motivationalQuote: 'Great momentum! 3+ days in a row builds a strong study habit.',
    };
  } else {
    return {
      currentTier: 'Curious Starter',
      badgeEmoji: '🌱',
      nextGoal: 3,
      nextTier: 'Momentum Builder',
      progressPercent: Math.round((currentStreak / 3) * 100),
      motivationalQuote: 'Day 1 of your journey! Consistency every single day unlocks mastery.',
    };
  }
}
