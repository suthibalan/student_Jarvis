import React, { useState } from 'react';
import {
  GraduationCap,
  Languages,
  Sparkles,
  BookOpenCheck,
  Layers,
  Timer,
  Compass,
  Download,
  Trash2,
  ChevronDown,
  Volume2,
  VolumeX,
  Flame,
  Cpu,
  Zap,
} from 'lucide-react';
import { LearningMode, KnowledgeLevel, StreakData, GeminiModelId } from '../types';
import { SUPPORTED_LANGUAGES, LEARNING_MODES } from '../data/constants';

export const AI_MODELS: { id: GeminiModelId; name: string; tag: string; badge: string; desc: string; icon: string }[] = [
  {
    id: 'gemini-2.5-flash',
    name: 'Gemini 2.5 Flash',
    tag: 'Recommended',
    badge: '⚡ Ultra Fast & Stable',
    desc: 'High throughput, zero traffic delays, ideal for daily study',
    icon: '⚡',
  },
  {
    id: 'gemini-3.7-flash',
    name: 'Gemini 3.7 Flash',
    tag: 'Deep Reasoning',
    badge: '🚀 STEM & Code',
    desc: 'Advanced problem solving and intricate algorithm synthesis',
    icon: '🚀',
  },
  {
    id: 'gemini-2.5-flash-lite',
    name: 'Gemini 2.5 Flash Lite',
    tag: 'Lightweight',
    badge: '🪶 Low Latency',
    desc: 'Instant responses with minimal bandwidth consumption',
    icon: '🪶',
  },
];

interface NavbarProps {
  currentMode: LearningMode;
  onSelectMode: (mode: LearningMode) => void;
  selectedLanguage: string;
  onSelectLanguage: (code: string) => void;
  bilingualLanguage: string;
  onSelectBilingualLanguage: (code: string) => void;
  knowledgeLevel: KnowledgeLevel;
  onSelectKnowledgeLevel: (level: KnowledgeLevel) => void;
  preferredModel: GeminiModelId;
  onSelectPreferredModel: (model: GeminiModelId) => void;
  streakData: StreakData;
  onOpenStreakModal: () => void;
  onOpenQuiz: () => void;
  onOpenFlashcards: () => void;
  onOpenFocusTimer: () => void;
  onOpenRoadmap: () => void;
  onClearChat: () => void;
  onExportChat: () => void;
  isSpeaking: boolean;
  onStopSpeaking: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentMode,
  onSelectMode,
  selectedLanguage,
  onSelectLanguage,
  bilingualLanguage,
  onSelectBilingualLanguage,
  knowledgeLevel,
  onSelectKnowledgeLevel,
  preferredModel,
  onSelectPreferredModel,
  streakData,
  onOpenStreakModal,
  onOpenQuiz,
  onOpenFlashcards,
  onOpenFocusTimer,
  onOpenRoadmap,
  onClearChat,
  onExportChat,
  isSpeaking,
  onStopSpeaking,
}) => {
  const [langDropdownOpen, setLangDropdownOpen] = useState(false);
  const [levelDropdownOpen, setLevelDropdownOpen] = useState(false);
  const [modelDropdownOpen, setModelDropdownOpen] = useState(false);
  const [toolsDropdownOpen, setToolsDropdownOpen] = useState(false);

  const currentModeData = LEARNING_MODES.find((m) => m.id === currentMode) || LEARNING_MODES[0];
  const currentLangData = SUPPORTED_LANGUAGES.find((l) => l.code === selectedLanguage) || SUPPORTED_LANGUAGES[0];
  const currentModelData = AI_MODELS.find((m) => m.id === preferredModel) || AI_MODELS[0];

  return (
    <header className="bg-slate-900/90 backdrop-blur-md border-b border-slate-800 sticky top-0 z-40 px-3 sm:px-6 py-2.5">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-2 flex-wrap">
        {/* Brand & Motto */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-cyan-400 p-0.5 shadow-lg shadow-indigo-500/20 flex items-center justify-center">
            <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
              <GraduationCap className="w-5 h-5 text-indigo-400 animate-pulse" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-lg font-extrabold tracking-tight bg-gradient-to-r from-white via-slate-100 to-indigo-200 bg-clip-text text-transparent font-['Outfit']">
                Student_JARVIS
              </span>
              <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 text-xs font-semibold rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                <Sparkles className="w-3 h-3" /> AI Study Assistant
              </span>
            </div>
            <p className="text-[11px] text-slate-400 font-medium hidden md:block">
              Learn Smarter • Think Deeper • Build Better • Grow Together
            </p>
          </div>
        </div>

        {/* Global Controls & Tools */}
        <div className="flex items-center gap-1.5 sm:gap-2.5">
          {/* Study Streak Tracker Badge */}
          <button
            id="nav-streak-tracker"
            onClick={onOpenStreakModal}
            className="flex items-center gap-1.5 px-2.5 py-1.5 bg-gradient-to-r from-orange-500/15 via-amber-500/15 to-orange-500/10 hover:from-orange-500/25 hover:to-amber-500/20 border border-orange-500/40 hover:border-orange-500/60 rounded-xl text-xs font-bold text-orange-300 shadow-sm shadow-orange-500/10 transition group"
            title="View Daily Study Streak & Milestones"
          >
            <Flame className="w-4 h-4 text-orange-400 fill-orange-400 animate-bounce group-hover:scale-110 transition" />
            <span className="font-mono">{streakData.currentStreak}</span>
            <span className="hidden xs:inline text-[11px] font-medium text-orange-200">
              {streakData.currentStreak === 1 ? 'Day Streak' : 'Days Streak'}
            </span>
          </button>

          {/* AI Model Selector */}
          <div className="relative">
            <button
              id="nav-model-selector"
              onClick={() => setModelDropdownOpen(!modelDropdownOpen)}
              className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold bg-indigo-950/40 hover:bg-indigo-900/50 border border-indigo-500/40 hover:border-indigo-500/70 rounded-lg text-indigo-200 transition shadow-sm"
              title="Select AI Model Engine"
            >
              <Cpu className="w-3.5 h-3.5 text-indigo-400" />
              <span className="hidden sm:inline font-mono">{currentModelData.name.replace('Gemini ', '')}</span>
              <span className="sm:hidden font-mono">{currentModelData.icon}</span>
              <ChevronDown className="w-3 h-3 text-indigo-400" />
            </button>

            {modelDropdownOpen && (
              <div className="absolute right-0 mt-1.5 w-64 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl py-1.5 z-50 animate-in fade-in zoom-in-95 duration-150">
                <div className="px-3 py-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-800 flex items-center justify-between">
                  <span>AI Engine Selection</span>
                  <span className="text-indigo-400">Auto-Fallback Enabled</span>
                </div>
                {AI_MODELS.map((m) => (
                  <button
                    key={m.id}
                    onClick={() => {
                      onSelectPreferredModel(m.id);
                      setModelDropdownOpen(false);
                    }}
                    className={`w-full text-left px-3 py-2 text-xs transition flex flex-col gap-0.5 ${
                      preferredModel === m.id
                        ? 'bg-indigo-600/30 text-indigo-200 border-l-2 border-indigo-400'
                        : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold flex items-center gap-1.5">
                        <span>{m.icon}</span> {m.name}
                      </span>
                      {preferredModel === m.id && (
                        <span className="text-[10px] px-1.5 py-0.2 rounded bg-indigo-500/20 text-indigo-300 font-semibold border border-indigo-500/40">
                          Active
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-400 leading-tight">{m.desc}</p>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Audio Speaking Indicator */}
          {isSpeaking && (
            <button
              onClick={onStopSpeaking}
              className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium bg-rose-500/20 border border-rose-500/40 text-rose-300 rounded-lg animate-pulse hover:bg-rose-500/30"
              title="Stop voice reading"
            >
              <VolumeX className="w-3.5 h-3.5" />
              <span>Stop Voice</span>
            </button>
          )}

          {/* Quick Study Hub Buttons */}
          <div className="hidden lg:flex items-center gap-1.5 border-r border-slate-800 pr-2.5 mr-1">
            <button
              id="nav-btn-quiz"
              onClick={onOpenQuiz}
              className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-300 hover:text-cyan-300 hover:bg-cyan-950/40 border border-transparent hover:border-cyan-800/60 rounded-lg transition-all"
            >
              <BookOpenCheck className="w-3.5 h-3.5 text-cyan-400" />
              <span>Mock Quiz</span>
            </button>
            <button
              id="nav-btn-flashcards"
              onClick={onOpenFlashcards}
              className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-300 hover:text-teal-300 hover:bg-teal-950/40 border border-transparent hover:border-teal-800/60 rounded-lg transition-all"
            >
              <Layers className="w-3.5 h-3.5 text-teal-400" />
              <span>Flashcards</span>
            </button>
            <button
              id="nav-btn-timer"
              onClick={onOpenFocusTimer}
              className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-300 hover:text-amber-300 hover:bg-amber-950/40 border border-transparent hover:border-amber-800/60 rounded-lg transition-all"
            >
              <Timer className="w-3.5 h-3.5 text-amber-400" />
              <span>Pomodoro</span>
            </button>
            <button
              id="nav-btn-roadmap"
              onClick={onOpenRoadmap}
              className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-300 hover:text-purple-300 hover:bg-purple-950/40 border border-transparent hover:border-purple-800/60 rounded-lg transition-all"
            >
              <Compass className="w-3.5 h-3.5 text-purple-400" />
              <span>Roadmap</span>
            </button>
          </div>

          {/* Mobile Tools Dropdown */}
          <div className="relative lg:hidden">
            <button
              onClick={() => setToolsDropdownOpen(!toolsDropdownOpen)}
              className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium bg-slate-800 text-slate-200 border border-slate-700 rounded-lg hover:bg-slate-700 transition"
            >
              <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
              <span>Tools</span>
              <ChevronDown className="w-3 h-3 text-slate-400" />
            </button>

            {toolsDropdownOpen && (
              <div
                className="absolute right-0 mt-1.5 w-48 bg-slate-800 border border-slate-700 rounded-xl shadow-xl py-1 z-50"
                onClick={() => setToolsDropdownOpen(false)}
              >
                <button
                  onClick={onOpenStreakModal}
                  className="w-full text-left px-3 py-2 text-xs text-orange-300 hover:bg-slate-700 flex items-center gap-2 font-medium"
                >
                  <Flame className="w-3.5 h-3.5 text-orange-400 fill-orange-400" /> Study Streak ({streakData.currentStreak}d)
                </button>
                <button
                  onClick={onOpenQuiz}
                  className="w-full text-left px-3 py-2 text-xs text-slate-200 hover:bg-slate-700 flex items-center gap-2"
                >
                  <BookOpenCheck className="w-3.5 h-3.5 text-cyan-400" /> Mock Quiz
                </button>
                <button
                  onClick={onOpenFlashcards}
                  className="w-full text-left px-3 py-2 text-xs text-slate-200 hover:bg-slate-700 flex items-center gap-2"
                >
                  <Layers className="w-3.5 h-3.5 text-teal-400" /> Flashcards
                </button>
                <button
                  onClick={onOpenFocusTimer}
                  className="w-full text-left px-3 py-2 text-xs text-slate-200 hover:bg-slate-700 flex items-center gap-2"
                >
                  <Timer className="w-3.5 h-3.5 text-amber-400" /> Pomodoro Timer
                </button>
                <button
                  onClick={onOpenRoadmap}
                  className="w-full text-left px-3 py-2 text-xs text-slate-200 hover:bg-slate-700 flex items-center gap-2"
                >
                  <Compass className="w-3.5 h-3.5 text-purple-400" /> Career Roadmap
                </button>
              </div>
            )}
          </div>

          {/* Level Selector */}
          <div className="relative">
            <button
              id="nav-level-selector"
              onClick={() => setLevelDropdownOpen(!levelDropdownOpen)}
              className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold bg-slate-800/80 hover:bg-slate-800 border border-slate-700/80 rounded-lg text-slate-200 transition"
              title="Select Knowledge Level"
            >
              <span className="capitalize">{knowledgeLevel}</span>
              <ChevronDown className="w-3 h-3 text-slate-400" />
            </button>
            {levelDropdownOpen && (
              <div className="absolute right-0 mt-1.5 w-40 bg-slate-800 border border-slate-700 rounded-xl shadow-xl py-1 z-50">
                {(['beginner', 'intermediate', 'advanced'] as KnowledgeLevel[]).map((lvl) => (
                  <button
                    key={lvl}
                    onClick={() => {
                      onSelectKnowledgeLevel(lvl);
                      setLevelDropdownOpen(false);
                    }}
                    className={`w-full text-left px-3 py-2 text-xs flex items-center justify-between ${
                      knowledgeLevel === lvl ? 'bg-indigo-600/30 text-indigo-300 font-semibold' : 'text-slate-300 hover:bg-slate-700'
                    }`}
                  >
                    <span className="capitalize">{lvl}</span>
                    {knowledgeLevel === lvl && <span className="text-[10px] text-indigo-400">●</span>}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Language Selector */}
          <div className="relative">
            <button
              id="nav-language-selector"
              onClick={() => setLangDropdownOpen(!langDropdownOpen)}
              className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold bg-slate-800/80 hover:bg-slate-800 border border-slate-700/80 rounded-lg text-slate-200 transition"
              title="Primary Language"
            >
              <span className="text-sm leading-none">{currentLangData.flag}</span>
              <span className="hidden sm:inline font-medium">{currentLangData.name}</span>
              <ChevronDown className="w-3 h-3 text-slate-400" />
            </button>
            {langDropdownOpen && (
              <div className="absolute right-0 mt-1.5 w-56 max-h-72 overflow-y-auto bg-slate-800 border border-slate-700 rounded-xl shadow-2xl py-1 z-50">
                <div className="px-3 py-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-700">
                  Select Language (100+ Supported)
                </div>
                {SUPPORTED_LANGUAGES.map((lang) => (
                  <button
                    key={lang.code}
                    onClick={() => {
                      onSelectLanguage(lang.code);
                      setLangDropdownOpen(false);
                    }}
                    className={`w-full text-left px-3 py-2 text-xs flex items-center justify-between transition ${
                      selectedLanguage === lang.code
                        ? 'bg-indigo-600/30 text-indigo-200 font-semibold'
                        : 'text-slate-200 hover:bg-slate-700'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span>{lang.flag}</span>
                      <span>{lang.name}</span>
                    </div>
                    <span className="text-[11px] text-slate-400">{lang.nativeName}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Export & Clear Actions */}
          <div className="flex items-center gap-1">
            <button
              onClick={onExportChat}
              className="p-1.5 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-lg transition"
              title="Export Study Session Notes"
            >
              <Download className="w-4 h-4" />
            </button>
            <button
              onClick={onClearChat}
              className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-slate-800 rounded-lg transition"
              title="Clear Session"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};


