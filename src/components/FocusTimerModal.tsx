import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Timer,
  Play,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
  CloudRain,
  Radio,
  Sparkles,
  Flame,
} from 'lucide-react';
import { audioSynth } from '../utils/audioSynth';

interface FocusTimerModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type TimerMode = 'pomodoro' | 'shortBreak' | 'longBreak';
type AmbientSound = 'none' | 'rain' | 'binaural' | 'whitenoise';

export const FocusTimerModal: React.FC<FocusTimerModalProps> = ({ isOpen, onClose }) => {
  const [timerMode, setTimerMode] = useState<TimerMode>('pomodoro');
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [isActive, setIsActive] = useState(false);
  const [ambientSound, setAmbientSound] = useState<AmbientSound>('none');
  const [streak, setStreak] = useState(1);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const modeDurations: Record<TimerMode, number> = {
    pomodoro: 25 * 60,
    shortBreak: 5 * 60,
    longBreak: 15 * 60,
  };

  useEffect(() => {
    if (isActive && timeLeft > 0) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0 && isActive) {
      setIsActive(false);
      audioSynth.playCompletionChime();
      if (timerMode === 'pomodoro') {
        setStreak((prev) => prev + 1);
        setTimerMode('shortBreak');
        setTimeLeft(modeDurations.shortBreak);
      } else {
        setTimerMode('pomodoro');
        setTimeLeft(modeDurations.pomodoro);
      }
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isActive, timeLeft, timerMode]);

  const handleSelectMode = (mode: TimerMode) => {
    setTimerMode(mode);
    setTimeLeft(modeDurations[mode]);
    setIsActive(false);
  };

  const handleToggleTimer = () => {
    setIsActive(!isActive);
    audioSynth.playTick();
  };

  const handleReset = () => {
    setIsActive(false);
    setTimeLeft(modeDurations[timerMode]);
  };

  const handleSelectAmbient = (sound: AmbientSound) => {
    setAmbientSound(sound);
    if (sound === 'none') {
      audioSynth.stopAmbient();
    } else {
      audioSynth.startAmbient(sound);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const progressPercent = ((modeDurations[timerMode] - timeLeft) / modeDurations[timerMode]) * 100;

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-slate-700/80 rounded-2xl w-full max-w-md shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/40">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
              <Timer className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white flex items-center gap-2 font-['Outfit']">
                Pomodoro Focus & Study Hub
              </h2>
              <p className="text-xs text-slate-400">Deep work sessions & brainwave audio</p>
            </div>
          </div>
          <button
            onClick={() => {
              audioSynth.stopAmbient();
              onClose();
            }}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6 text-center">
          {/* Mode Selector */}
          <div className="flex bg-slate-950 p-1 rounded-xl border border-slate-800">
            <button
              onClick={() => handleSelectMode('pomodoro')}
              className={`flex-1 py-1.5 rounded-lg text-xs font-semibold transition ${
                timerMode === 'pomodoro'
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Focus (25m)
            </button>
            <button
              onClick={() => handleSelectMode('shortBreak')}
              className={`flex-1 py-1.5 rounded-lg text-xs font-semibold transition ${
                timerMode === 'shortBreak'
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Short (5m)
            </button>
            <button
              onClick={() => handleSelectMode('longBreak')}
              className={`flex-1 py-1.5 rounded-lg text-xs font-semibold transition ${
                timerMode === 'longBreak'
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Long (15m)
            </button>
          </div>

          {/* Circular Countdown Display */}
          <div className="relative w-44 h-44 mx-auto flex items-center justify-center">
            {/* SVG Ring */}
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
              <circle
                cx="50"
                cy="50"
                r="44"
                className="stroke-slate-800"
                strokeWidth="6"
                fill="transparent"
              />
              <circle
                cx="50"
                cy="50"
                r="44"
                className="stroke-amber-400 transition-all duration-300"
                strokeWidth="6"
                strokeDasharray="276.46"
                strokeDashoffset={276.46 - (276.46 * progressPercent) / 100}
                strokeLinecap="round"
                fill="transparent"
              />
            </svg>

            <div className="absolute flex flex-col items-center justify-center">
              <span className="text-4xl font-extrabold tracking-tight text-white font-mono">
                {formatTime(timeLeft)}
              </span>
              <span className="text-[11px] font-semibold text-amber-400 uppercase tracking-widest mt-1">
                {isActive ? 'In Session' : 'Paused'}
              </span>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex items-center justify-center gap-3">
            <button
              onClick={handleToggleTimer}
              className="px-6 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm flex items-center gap-2 shadow-lg shadow-amber-500/20 transition"
            >
              {isActive ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-current" />}
              <span>{isActive ? 'Pause' : 'Start Focus'}</span>
            </button>
            <button
              onClick={handleReset}
              className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition"
              title="Reset Timer"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>

          {/* Study Streak */}
          <div className="flex items-center justify-center gap-2 text-xs text-slate-400 bg-slate-950/80 py-2 px-3 rounded-xl border border-slate-800">
            <Flame className="w-4 h-4 text-orange-400 fill-orange-400" />
            <span>
              Study Streak: <strong className="text-slate-200">{streak} completed cycles</strong>
            </span>
          </div>

          {/* Ambient Sound Hub */}
          <div className="text-left space-y-2 pt-2 border-t border-slate-800">
            <span className="text-xs font-semibold text-slate-400 block flex items-center gap-1.5">
              <Volume2 className="w-3.5 h-3.5 text-indigo-400" /> Focus Ambient Noise
            </span>
            <div className="grid grid-cols-4 gap-1.5">
              {[
                { id: 'none', label: 'Off', icon: VolumeX },
                { id: 'rain', label: 'Rain', icon: CloudRain },
                { id: 'binaural', label: '10Hz Alpha', icon: Radio },
                { id: 'whitenoise', label: 'White Noise', icon: Sparkles },
              ].map((item) => {
                const isCurrent = ambientSound === item.id;
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleSelectAmbient(item.id as AmbientSound)}
                    className={`py-2 px-2 rounded-lg text-xs font-medium flex flex-col items-center gap-1 border transition ${
                      isCurrent
                        ? 'bg-indigo-600/30 border-indigo-500 text-indigo-200'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:bg-slate-800'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span className="text-[10px]">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
