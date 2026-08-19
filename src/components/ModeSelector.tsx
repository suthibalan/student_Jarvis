import React from 'react';
import {
  GraduationCap,
  Code,
  Bug,
  BookOpen,
  FileCheck,
  Compass,
  Languages,
  Timer,
} from 'lucide-react';
import { LearningMode } from '../types';
import { LEARNING_MODES } from '../data/constants';

interface ModeSelectorProps {
  currentMode: LearningMode;
  onSelectMode: (mode: LearningMode) => void;
  bilingualLanguage: string;
  onSelectBilingualLanguage: (code: string) => void;
}

const ICONS_MAP: Record<string, React.ReactNode> = {
  GraduationCap: <GraduationCap className="w-4 h-4" />,
  Code: <Code className="w-4 h-4" />,
  Bug: <Bug className="w-4 h-4" />,
  BookOpen: <BookOpen className="w-4 h-4" />,
  FileCheck: <FileCheck className="w-4 h-4" />,
  Compass: <Compass className="w-4 h-4" />,
  Languages: <Languages className="w-4 h-4" />,
  Timer: <Timer className="w-4 h-4" />,
};

export const ModeSelector: React.FC<ModeSelectorProps> = ({
  currentMode,
  onSelectMode,
  bilingualLanguage,
  onSelectBilingualLanguage,
}) => {
  return (
    <div className="w-full bg-slate-950/60 border-b border-slate-800/80 px-3 sm:px-6 py-2">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        {/* Mode Pills (Scrollable on mobile) */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
          {LEARNING_MODES.map((mode) => {
            const isActive = currentMode === mode.id;
            return (
              <button
                key={mode.id}
                id={`mode-btn-${mode.id.toLowerCase()}`}
                onClick={() => onSelectMode(mode.id)}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all duration-150 ${
                  isActive
                    ? `${mode.accentBg} shadow-sm ring-1 ring-inset ring-current/20 scale-[1.02]`
                    : 'bg-slate-900/60 text-slate-400 hover:text-slate-200 hover:bg-slate-850 border border-slate-800/60'
                }`}
              >
                <span className={isActive ? '' : 'text-slate-400'}>
                  {ICONS_MAP[mode.iconName]}
                </span>
                <span>{mode.name}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded font-mono ${
                    isActive ? 'bg-black/20 text-current' : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {mode.badge}
                </span>
              </button>
            );
          })}
        </div>

        {/* Bilingual Assist Quick Option */}
        <div className="hidden xl:flex items-center gap-2 text-xs text-slate-400 shrink-0">
          <span className="flex items-center gap-1 text-[11px] font-medium text-slate-400">
            <Languages className="w-3 h-3 text-indigo-400" /> Bilingual Assist:
          </span>
          <select
            value={bilingualLanguage}
            onChange={(e) => onSelectBilingualLanguage(e.target.value)}
            className="bg-slate-900 border border-slate-700/80 rounded-md px-2 py-1 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
          >
            <option value="None">None (Pure)</option>
            <option value="Tamil">Tamil (Tanglish)</option>
            <option value="Hindi">Hindi (Hinglish)</option>
            <option value="Telugu">Telugu</option>
            <option value="Malayalam">Malayalam</option>
            <option value="Kannada">Kannada</option>
            <option value="Spanish">Spanish</option>
            <option value="French">French</option>
            <option value="German">German</option>
          </select>
        </div>
      </div>
    </div>
  );
};
