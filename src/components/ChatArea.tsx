import React, { useState, useEffect, useRef } from 'react';
import {
  Send,
  Mic,
  MicOff,
  Sparkles,
  Square,
  Paperclip,
  GraduationCap,
  ArrowUp,
} from 'lucide-react';
import { ChatMessage, LearningMode, KnowledgeLevel } from '../types';
import { ChatMessageItem } from './ChatMessageItem';
import { LEARNING_MODES } from '../data/constants';
import { createSpeechRecognizer } from '../utils/speech';

interface ChatAreaProps {
  messages: ChatMessage[];
  currentMode: LearningMode;
  selectedLanguage: string;
  bilingualLanguage: string;
  knowledgeLevel: KnowledgeLevel;
  isStreaming: boolean;
  onSendMessage: (text: string) => void;
  onStopGenerating: () => void;
  onGenerateQuizFromTopic: (topic: string) => void;
  onGenerateFlashcardsFromTopic: (topic: string) => void;
  onRetryWithModel?: (model: 'gemini-2.5-flash' | 'gemini-2.5-flash-lite') => void;
}

export const ChatArea: React.FC<ChatAreaProps> = ({
  messages,
  currentMode,
  selectedLanguage,
  bilingualLanguage,
  knowledgeLevel,
  isStreaming,
  onSendMessage,
  onStopGenerating,
  onGenerateQuizFromTopic,
  onGenerateFlashcardsFromTopic,
  onRetryWithModel,
}) => {
  const [inputText, setInputText] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const recognitionRef = useRef<any>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const modeConfig = LEARNING_MODES.find((m) => m.id === currentMode) || LEARNING_MODES[0];

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isStreaming]);

  // Adjust textarea height
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 180)}px`;
    }
  }, [inputText]);

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputText.trim() || isStreaming) return;
    onSendMessage(inputText);
    setInputText('');
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  // Toggle voice speech-to-text recording
  const handleToggleVoiceRecord = () => {
    if (isRecording) {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      setIsRecording(false);
    } else {
      const recognizer = createSpeechRecognizer(
        selectedLanguage || 'en-US',
        (transcript) => {
          setInputText((prev) => (prev ? `${prev} ${transcript}` : transcript));
        },
        (err) => {
          console.warn('Speech error:', err);
          setIsRecording(false);
        },
        () => {
          setIsRecording(false);
        }
      );

      if (recognizer) {
        recognitionRef.current = recognizer;
        try {
          recognizer.start();
          setIsRecording(true);
        } catch (e) {
          console.warn('Mic start failed:', e);
        }
      } else {
        alert('Speech recognition is not supported in this browser. Please type your question.');
      }
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden bg-slate-900/50">
      {/* Scrollable Message Feed */}
      <div className="flex-1 overflow-y-auto">
        {messages.length === 0 ? (
          /* Empty / Welcome State */
          <div className="max-w-3xl mx-auto px-4 py-8 sm:py-12 space-y-6 text-center">
            {/* Header Badge */}
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-semibold">
              <GraduationCap className="w-4 h-4" />
              <span>Multilingual AI Study Assistant & Companion</span>
            </div>

            {/* Title & Tagline */}
            <div className="space-y-2">
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight font-['Outfit']">
                How can <span className="text-indigo-400">Student_JARVIS</span> help you learn today?
              </h1>
              <p className="text-xs sm:text-sm text-slate-400 max-w-xl mx-auto leading-relaxed">
                {modeConfig.description}
              </p>
            </div>

            {/* Current Mode Focus Card */}
            <div className={`p-4 rounded-2xl border text-left ${modeConfig.accentBg} max-w-2xl mx-auto`}>
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="text-xs font-bold uppercase tracking-wider">
                  Active Mode: {modeConfig.name}
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-black/20 font-bold">
                  {modeConfig.badge}
                </span>
              </div>
              <p className="text-xs leading-relaxed opacity-90">{modeConfig.tagline}</p>
            </div>

            {/* Starter Prompt Chips */}
            <div className="space-y-2.5 max-w-2xl mx-auto text-left">
              <span className="text-xs font-semibold text-slate-400 block px-1">
                Suggested questions for this mode:
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {modeConfig.starterPrompts.map((prompt, idx) => (
                  <button
                    key={idx}
                    onClick={() => onSendMessage(prompt)}
                    className="text-left p-3 rounded-xl bg-slate-950/80 hover:bg-slate-850 border border-slate-800 hover:border-indigo-500/50 text-xs text-slate-300 hover:text-white transition group"
                  >
                    <div className="flex items-start gap-2">
                      <Sparkles className="w-3.5 h-3.5 text-indigo-400 shrink-0 mt-0.5 group-hover:scale-110 transition" />
                      <span>{prompt}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          /* Message List */
          <div className="divide-y divide-slate-800/30">
            {messages.map((msg, idx) => {
              const isLast = idx === messages.length - 1;
              return (
                <ChatMessageItem
                  key={msg.id || idx}
                  message={msg}
                  isStreaming={isLast && isStreaming && msg.role === 'assistant'}
                  onQuickAction={(prompt) => onSendMessage(prompt)}
                  onGenerateQuizFromTopic={onGenerateQuizFromTopic}
                  onGenerateFlashcardsFromTopic={onGenerateFlashcardsFromTopic}
                  onRetryWithModel={onRetryWithModel}
                />
              );
            })}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Bottom Input Area */}
      <div className="p-3 sm:p-4 bg-slate-950/80 border-t border-slate-800/80 backdrop-blur-md">
        <div className="max-w-4xl mx-auto space-y-2">
          {/* Quick Concept Action Tags */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none text-[11px]">
            <span className="text-slate-500 text-[10px] font-semibold uppercase tracking-wider shrink-0 mr-1">
              Quick:
            </span>
            <button
              onClick={() => onSendMessage('Explain step-by-step with a clear ASCII diagram.')}
              className="px-2.5 py-1 rounded-md bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 whitespace-nowrap transition"
            >
              📊 Add Diagram
            </button>
            <button
              onClick={() => onSendMessage('Explain this in simpler terms (like I am 12).')}
              className="px-2.5 py-1 rounded-md bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 whitespace-nowrap transition"
            >
              💡 Explain Simpler (ELI5)
            </button>
            <button
              onClick={() => onSendMessage('Provide a realistic real-world example and analogy.')}
              className="px-2.5 py-1 rounded-md bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 whitespace-nowrap transition"
            >
              🌍 Real-World Analogy
            </button>
            <button
              onClick={() => onSendMessage('Give me 2 practice questions to test my understanding.')}
              className="px-2.5 py-1 rounded-md bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 whitespace-nowrap transition"
            >
              🧠 Practice Question
            </button>
          </div>

          {/* Form Input Box */}
          <form
            onSubmit={handleSubmit}
            className="relative flex items-end gap-2 bg-slate-900 border border-slate-700/80 focus-within:border-indigo-500 rounded-2xl p-2 shadow-lg transition-all"
          >
            {/* Mic recording button */}
            <button
              type="button"
              onClick={handleToggleVoiceRecord}
              className={`p-2 rounded-xl transition ${
                isRecording
                  ? 'bg-rose-500 text-white animate-pulse'
                  : 'text-slate-400 hover:text-indigo-400 hover:bg-slate-800'
              }`}
              title={isRecording ? 'Listening (Click to stop)' : 'Voice input (Speech to text)'}
            >
              {isRecording ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
            </button>

            {/* Input textarea */}
            <textarea
              ref={textareaRef}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={handleKeyDown}
              rows={1}
              placeholder={
                isRecording
                  ? 'Listening to your voice...'
                  : `Ask Student_JARVIS anything in ${modeConfig.name} mode (Press Enter to send)...`
              }
              className="flex-1 bg-transparent text-slate-100 placeholder-slate-500 text-sm focus:outline-none resize-none max-h-40 py-1.5 px-1 leading-relaxed"
            />

            {/* Send or Stop button */}
            {isStreaming ? (
              <button
                type="button"
                onClick={onStopGenerating}
                className="p-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-medium shadow-md transition"
                title="Stop generating"
              >
                <Square className="w-4 h-4 fill-current" />
              </button>
            ) : (
              <button
                type="submit"
                disabled={!inputText.trim()}
                className="p-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-30 disabled:hover:bg-indigo-600 text-white font-medium shadow-md shadow-indigo-600/20 transition"
                title="Send message"
              >
                <ArrowUp className="w-4 h-4" />
              </button>
            )}
          </form>

          <div className="flex items-center justify-between text-[11px] text-slate-500 px-1">
            <span>Student_JARVIS • 100+ Languages • Multimodal Study Companion</span>
            <span>Shift + Enter for new line</span>
          </div>
        </div>
      </div>
    </div>
  );
};
