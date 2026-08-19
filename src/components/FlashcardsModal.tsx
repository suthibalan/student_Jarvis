import React, { useState } from 'react';
import {
  X,
  Layers,
  Sparkles,
  RotateCw,
  ChevronLeft,
  ChevronRight,
  CheckCircle,
  HelpCircle,
  Volume2,
  Shuffle,
  Plus,
} from 'lucide-react';
import { Flashcard } from '../types';
import { speakText } from '../utils/speech';

interface FlashcardsModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTopic?: string;
  language: string;
  preferredModel?: string;
}

export const FlashcardsModal: React.FC<FlashcardsModalProps> = ({
  isOpen,
  onClose,
  initialTopic = '',
  language,
  preferredModel,
}) => {
  const [topic, setTopic] = useState(initialTopic || 'Operating Systems Concepts');
  const [loading, setLoading] = useState(false);
  const [cards, setCards] = useState<Flashcard[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  if (!isOpen) return null;

  const handleGenerateCards = async (customTopic?: string) => {
    const activeTopic = customTopic || topic;
    if (!activeTopic.trim()) return;

    setLoading(true);
    setCards([]);
    setCurrentIndex(0);
    setIsFlipped(false);

    try {
      const res = await fetch('/api/jarvis/generate-flashcards', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: activeTopic,
          count: 8,
          language,
          preferredModel: preferredModel || 'gemini-2.5-flash',
        }),
      });

      const data = await res.json();
      if (data.flashcards && data.flashcards.length > 0) {
        setCards(data.flashcards);
      }
    } catch (e) {
      console.error('Failed to load flashcards:', e);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleMastered = (idx: number) => {
    setCards((prev) =>
      prev.map((c, i) => (i === idx ? { ...c, mastered: !c.mastered } : c))
    );
  };

  const handleShuffle = () => {
    setCards((prev) => [...prev].sort(() => Math.random() - 0.5));
    setCurrentIndex(0);
    setIsFlipped(false);
  };

  const currentCard = cards[currentIndex];
  const masteredCount = cards.filter((c) => c.mastered).length;

  const handleSpeakCard = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!currentCard) return;
    const textToSpeak = isFlipped ? currentCard.back : currentCard.front;
    speakText(textToSpeak, language);
  };

  return (
    <div className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-slate-700/80 rounded-2xl w-full max-w-2xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/40">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-teal-500/10 border border-teal-500/20 flex items-center justify-center text-teal-400">
              <Layers className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white flex items-center gap-2 font-['Outfit']">
                Active Recall Flashcards Deck
              </h2>
              <p className="text-xs text-slate-400">Spaced repetition for deep long-term retention</p>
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
          {/* Setup Topic if no cards */}
          {cards.length === 0 && !loading && (
            <div className="space-y-4 py-2">
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                  Flashcard Subject / Concept
                </label>
                <input
                  type="text"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="e.g., Python Data Structures, Physics Formulas, Machine Learning, World History..."
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-teal-500"
                />
              </div>

              {/* Sample Starters */}
              <div>
                <span className="text-xs text-slate-400 block mb-2 font-medium">Quick Decks:</span>
                <div className="flex flex-wrap gap-2">
                  {[
                    'Calculus Derivatives & Integrals',
                    'JavaScript Promises & Closures',
                    'Computer Networks OSI 7 Layers',
                    'Organic Chemistry Functional Groups',
                    'SQL Indexing & Normalization',
                  ].map((starter) => (
                    <button
                      key={starter}
                      type="button"
                      onClick={() => {
                        setTopic(starter);
                        handleGenerateCards(starter);
                      }}
                      className="text-xs px-2.5 py-1.5 rounded-lg bg-slate-800/80 hover:bg-slate-700 border border-slate-700/60 text-slate-300 transition"
                    >
                      {starter}
                    </button>
                  ))}
                </div>
              </div>

              <button
                onClick={() => handleGenerateCards()}
                disabled={!topic.trim()}
                className="w-full mt-2 py-3 bg-gradient-to-r from-teal-600 to-indigo-600 hover:from-teal-500 hover:to-indigo-500 text-white font-semibold rounded-xl text-sm flex items-center justify-center gap-2 shadow-lg shadow-teal-900/20 transition"
              >
                <Sparkles className="w-4 h-4" /> Generate Active Recall Deck
              </button>
            </div>
          )}

          {/* Loading */}
          {loading && (
            <div className="py-12 flex flex-col items-center justify-center gap-3 text-center">
              <div className="w-10 h-10 border-4 border-teal-500/20 border-t-teal-400 rounded-full animate-spin" />
              <p className="text-sm font-semibold text-slate-200 font-['Outfit']">
                Student_JARVIS is generating high-retention flashcards...
              </p>
              <p className="text-xs text-slate-400">Extracting core principles, formulas, and definitions</p>
            </div>
          )}

          {/* Active Flashcard Viewer */}
          {cards.length > 0 && currentCard && (
            <div className="space-y-4">
              {/* Top controls & progress */}
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span className="font-semibold text-slate-300">
                  Card {currentIndex + 1} of {cards.length}
                </span>
                <div className="flex items-center gap-2">
                  <span className="text-teal-400 font-medium">
                    Mastered: {masteredCount}/{cards.length}
                  </span>
                  <button
                    onClick={handleShuffle}
                    className="p-1 text-slate-400 hover:text-white rounded hover:bg-slate-800 transition"
                    title="Shuffle Deck"
                  >
                    <Shuffle className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* 3D Flip Card Container */}
              <div
                onClick={() => setIsFlipped(!isFlipped)}
                className="cursor-pointer min-h-[220px] sm:min-h-[260px] p-6 sm:p-8 bg-slate-950 border border-slate-700/90 rounded-2xl flex flex-col justify-between relative shadow-xl hover:border-teal-500/60 transition-all duration-200 group select-none"
              >
                {/* Top card metadata */}
                <div className="flex items-center justify-between text-xs">
                  <span className="px-2 py-0.5 rounded font-mono font-semibold uppercase tracking-wider text-[10px] bg-slate-800 text-teal-300 border border-slate-700">
                    {isFlipped ? 'Answer / Concept' : 'Question / Prompt'}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleSpeakCard}
                      className="p-1 rounded text-slate-400 hover:text-white hover:bg-slate-800 transition"
                      title="Read aloud"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleToggleMastered(currentIndex);
                      }}
                      className={`flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium border transition ${
                        currentCard.mastered
                          ? 'bg-emerald-950/60 border-emerald-500 text-emerald-300'
                          : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <CheckCircle className="w-3 h-3" />
                      <span>{currentCard.mastered ? 'Mastered' : 'Mark Mastered'}</span>
                    </button>
                  </div>
                </div>

                {/* Center Content */}
                <div className="my-auto py-4 text-center">
                  <p className="text-base sm:text-lg font-medium text-slate-100 leading-relaxed">
                    {isFlipped ? currentCard.back : currentCard.front}
                  </p>
                </div>

                {/* Bottom hint */}
                <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-500 group-hover:text-slate-400 transition">
                  <RotateCw className="w-3 h-3" />
                  <span>Click anywhere to flip card</span>
                </div>
              </div>

              {/* Navigation Controls */}
              <div className="flex items-center justify-between gap-3 pt-2">
                <button
                  onClick={() => {
                    if (currentIndex > 0) {
                      setCurrentIndex(currentIndex - 1);
                      setIsFlipped(false);
                    }
                  }}
                  disabled={currentIndex === 0}
                  className="flex-1 py-2.5 bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-200 font-semibold rounded-xl text-xs flex items-center justify-center gap-1.5 transition"
                >
                  <ChevronLeft className="w-4 h-4" /> Previous
                </button>

                <button
                  onClick={() => {
                    handleGenerateCards();
                  }}
                  className="px-3 py-2.5 bg-slate-800/80 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-semibold flex items-center gap-1 transition"
                  title="Generate new cards"
                >
                  <Sparkles className="w-3.5 h-3.5 text-teal-400" /> New Deck
                </button>

                <button
                  onClick={() => {
                    if (currentIndex < cards.length - 1) {
                      setCurrentIndex(currentIndex + 1);
                      setIsFlipped(false);
                    }
                  }}
                  disabled={currentIndex === cards.length - 1}
                  className="flex-1 py-2.5 bg-teal-600 hover:bg-teal-500 disabled:opacity-40 text-white font-semibold rounded-xl text-xs flex items-center justify-center gap-1.5 transition"
                >
                  Next <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
