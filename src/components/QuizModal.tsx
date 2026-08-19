import React, { useState } from 'react';
import { X, BookOpenCheck, Sparkles, CheckCircle2, XCircle, HelpCircle, RotateCcw, ArrowRight } from 'lucide-react';
import confetti from 'canvas-confetti';
import { QuizQuestion } from '../types';

interface QuizModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTopic?: string;
  language: string;
  preferredModel?: string;
}

export const QuizModal: React.FC<QuizModalProps> = ({
  isOpen,
  onClose,
  initialTopic = '',
  language,
  preferredModel,
}) => {
  const [topic, setTopic] = useState(initialTopic || 'Data Structures & Algorithms');
  const [difficulty, setDifficulty] = useState('intermediate');
  const [loading, setLoading] = useState(false);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [score, setScore] = useState(0);
  const [answeredCount, setAnsweredCount] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);

  if (!isOpen) return null;

  const handleGenerateQuiz = async (customTopic?: string) => {
    const activeTopic = customTopic || topic;
    if (!activeTopic.trim()) return;

    setLoading(true);
    setQuestions([]);
    setCurrentIndex(0);
    setSelectedOption(null);
    setShowExplanation(false);
    setShowHint(false);
    setScore(0);
    setAnsweredCount(0);
    setQuizFinished(false);

    try {
      const res = await fetch('/api/jarvis/generate-quiz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: activeTopic,
          difficulty,
          count: 5,
          language,
          preferredModel: preferredModel || 'gemini-2.5-flash',
        }),
      });

      const data = await res.json();
      if (data.questions && data.questions.length > 0) {
        setQuestions(data.questions);
      }
    } catch (e) {
      console.error('Failed to load quiz:', e);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectOption = (idx: number) => {
    if (selectedOption !== null) return; // already answered
    setSelectedOption(idx);
    setShowExplanation(true);
    setAnsweredCount((prev) => prev + 1);

    const currentQ = questions[currentIndex];
    if (idx === currentQ.correctIndex) {
      const newScore = score + 1;
      setScore(newScore);
      try {
        confetti({
          particleCount: 40,
          spread: 60,
          origin: { y: 0.7 },
        });
      } catch (e) {}
    }
  };

  const handleNextQuestion = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedOption(null);
      setShowExplanation(false);
      setShowHint(false);
    } else {
      setQuizFinished(true);
      if (score + (selectedOption === questions[currentIndex]?.correctIndex ? 0 : 0) >= questions.length * 0.8) {
        try {
          confetti({
            particleCount: 100,
            spread: 90,
            origin: { y: 0.5 },
          });
        } catch (e) {}
      }
    }
  };

  const currentQ = questions[currentIndex];

  return (
    <div className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-slate-700/80 rounded-2xl w-full max-w-2xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/40">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400">
              <BookOpenCheck className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white flex items-center gap-2 font-['Outfit']">
                Student_JARVIS Interactive Quiz
              </h2>
              <p className="text-xs text-slate-400">Test concepts with real-time feedback & reasoning</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-5 overflow-y-auto flex-1 space-y-4">
          {/* Setup / Topic Prompt if no questions yet */}
          {questions.length === 0 && !loading && (
            <div className="space-y-4 py-2">
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                  Quiz Subject / Topic
                </label>
                <input
                  type="text"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="e.g., Photosynthesis, Binary Search, Newton's Laws, SQL Joins..."
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                  Difficulty Level
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {['beginner', 'intermediate', 'advanced'].map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setDifficulty(lvl)}
                      className={`py-2 px-3 rounded-xl text-xs font-semibold capitalize border transition ${
                        difficulty === lvl
                          ? 'bg-cyan-500/20 border-cyan-500 text-cyan-300'
                          : 'bg-slate-950 border-slate-800 text-slate-400 hover:bg-slate-800'
                      }`}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>
              </div>

              {/* Sample Topic Starters */}
              <div>
                <span className="text-xs text-slate-400 block mb-2 font-medium">Quick Starters:</span>
                <div className="flex flex-wrap gap-2">
                  {[
                    'Operating Systems Deadlocks',
                    'Calculus Integrals & Derivatives',
                    'Python DSA & Big-O',
                    'Machine Learning Fundamentals',
                    'Organic Chemistry Mechanisms',
                  ].map((starter) => (
                    <button
                      key={starter}
                      type="button"
                      onClick={() => {
                        setTopic(starter);
                        handleGenerateQuiz(starter);
                      }}
                      className="text-xs px-2.5 py-1.5 rounded-lg bg-slate-800/80 hover:bg-slate-700 border border-slate-700/60 text-slate-300 transition"
                    >
                      {starter}
                    </button>
                  ))}
                </div>
              </div>

              <button
                onClick={() => handleGenerateQuiz()}
                disabled={!topic.trim()}
                className="w-full mt-2 py-3 bg-gradient-to-r from-cyan-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 text-white font-semibold rounded-xl text-sm flex items-center justify-center gap-2 shadow-lg shadow-cyan-900/20 transition"
              >
                <Sparkles className="w-4 h-4" /> Generate Custom Quiz
              </button>
            </div>
          )}

          {/* Loading Indicator */}
          {loading && (
            <div className="py-12 flex flex-col items-center justify-center gap-3 text-center">
              <div className="w-10 h-10 border-4 border-cyan-500/20 border-t-cyan-400 rounded-full animate-spin" />
              <p className="text-sm font-semibold text-slate-200 font-['Outfit']">
                Student_JARVIS is crafting your personalized quiz questions...
              </p>
              <p className="text-xs text-slate-400">Verifying multiple-choice accuracy and rationale</p>
            </div>
          )}

          {/* Active Quiz Question */}
          {questions.length > 0 && !quizFinished && currentQ && (
            <div className="space-y-4">
              {/* Progress bar */}
              <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
                <span>
                  Question {currentIndex + 1} of {questions.length}
                </span>
                <span className="font-semibold text-cyan-400">Score: {score}/{answeredCount}</span>
              </div>
              <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                <div
                  className="bg-cyan-400 h-full transition-all duration-300"
                  style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
                />
              </div>

              {/* Question card */}
              <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl">
                <h3 className="text-base font-semibold text-slate-100 leading-snug">
                  {currentQ.question}
                </h3>
              </div>

              {/* Options list */}
              <div className="space-y-2.5">
                {currentQ.options.map((opt, idx) => {
                  const isSelected = selectedOption === idx;
                  const isCorrect = idx === currentQ.correctIndex;
                  let optStyle = 'bg-slate-950 border-slate-800 text-slate-200 hover:bg-slate-850 hover:border-slate-700';

                  if (selectedOption !== null) {
                    if (isCorrect) {
                      optStyle = 'bg-emerald-950/60 border-emerald-500 text-emerald-200 ring-1 ring-emerald-500';
                    } else if (isSelected) {
                      optStyle = 'bg-rose-950/60 border-rose-500 text-rose-200';
                    } else {
                      optStyle = 'bg-slate-950/50 border-slate-800/60 text-slate-500 opacity-60';
                    }
                  }

                  return (
                    <button
                      key={idx}
                      onClick={() => handleSelectOption(idx)}
                      disabled={selectedOption !== null}
                      className={`w-full text-left p-3.5 rounded-xl border flex items-center justify-between gap-3 text-sm font-medium transition ${optStyle}`}
                    >
                      <div className="flex items-center gap-3">
                        <span className="w-6 h-6 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center text-xs font-mono font-bold text-slate-300 shrink-0">
                          {String.fromCharCode(65 + idx)}
                        </span>
                        <span>{opt}</span>
                      </div>
                      {selectedOption !== null && isCorrect && (
                        <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                      )}
                      {selectedOption !== null && isSelected && !isCorrect && (
                        <XCircle className="w-5 h-5 text-rose-400 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Hint toggler */}
              {currentQ.hint && !showExplanation && (
                <div>
                  <button
                    onClick={() => setShowHint(!showHint)}
                    className="text-xs text-amber-400 hover:text-amber-300 flex items-center gap-1 font-medium transition"
                  >
                    <HelpCircle className="w-3.5 h-3.5" />
                    {showHint ? 'Hide Hint' : 'Need a Hint?'}
                  </button>
                  {showHint && (
                    <div className="mt-2 p-3 bg-amber-950/30 border border-amber-800/50 rounded-xl text-xs text-amber-200">
                      💡 <strong>Hint:</strong> {currentQ.hint}
                    </div>
                  )}
                </div>
              )}

              {/* Detailed Explanation upon answering */}
              {showExplanation && (
                <div className="p-4 bg-slate-950/90 border border-indigo-500/30 rounded-xl space-y-2 animate-in fade-in duration-200">
                  <div className="flex items-center gap-2 text-xs font-bold text-indigo-300 uppercase tracking-wider">
                    <Sparkles className="w-3.5 h-3.5" /> Pedagogical Explanation
                  </div>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                    {currentQ.explanation}
                  </p>
                </div>
              )}

              {/* Next Question / Finish Button */}
              {selectedOption !== null && (
                <button
                  onClick={handleNextQuestion}
                  className="w-full py-3 bg-cyan-600 hover:bg-cyan-500 text-white font-semibold rounded-xl text-sm flex items-center justify-center gap-2 shadow-lg transition"
                >
                  <span>{currentIndex < questions.length - 1 ? 'Next Question' : 'View Results'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          )}

          {/* Quiz Completed Summary */}
          {quizFinished && (
            <div className="py-6 text-center space-y-4">
              <div className="w-16 h-16 rounded-2xl bg-cyan-500/20 border border-cyan-500/40 flex items-center justify-center mx-auto text-cyan-300">
                <BookOpenCheck className="w-8 h-8" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-white font-['Outfit']">
                  Quiz Completed! 🎉
                </h3>
                <p className="text-sm text-slate-300 mt-1">
                  You scored <span className="text-cyan-400 font-bold text-lg">{score}</span> out of{' '}
                  <span className="font-bold">{questions.length}</span> (
                  {Math.round((score / questions.length) * 100)}%)
                </p>
              </div>

              <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-300 text-left space-y-1.5">
                <p className="font-bold text-slate-200">Student_JARVIS Feedback:</p>
                <p>
                  {score === questions.length
                    ? '🌟 Outstanding mastery! You understood every key nuance of this topic.'
                    : score >= questions.length * 0.7
                    ? '👍 Solid performance! Review the questions you missed to lock in 100% retention.'
                    : '🌱 Good practice run. Let Student_JARVIS break down the difficult concepts step-by-step.'}
                </p>
              </div>

              <div className="flex gap-2.5 pt-2">
                <button
                  onClick={() => handleGenerateQuiz()}
                  className="flex-1 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Retake / New Questions
                </button>
                <button
                  onClick={onClose}
                  className="flex-1 py-2.5 bg-cyan-600 hover:bg-cyan-500 text-white rounded-xl text-xs font-semibold transition"
                >
                  Done
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
