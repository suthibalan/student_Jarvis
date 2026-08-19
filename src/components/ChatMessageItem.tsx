import React, { useState } from 'react';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  GraduationCap,
  User,
  Volume2,
  VolumeX,
  Copy,
  Check,
  Sparkles,
  BookOpenCheck,
  Layers,
  HelpCircle,
  RotateCw,
  AlertTriangle,
  Zap,
} from 'lucide-react';
import { ChatMessage, LearningMode } from '../types';
import { CodeBlock } from './CodeBlock';
import { speakText, stopSpeaking } from '../utils/speech';
import { LEARNING_MODES } from '../data/constants';

interface ChatMessageItemProps {
  message: ChatMessage;
  isStreaming?: boolean;
  onQuickAction: (actionPrompt: string) => void;
  onGenerateQuizFromTopic: (topic: string) => void;
  onGenerateFlashcardsFromTopic: (topic: string) => void;
  onRetryWithModel?: (model: 'gemini-2.5-flash' | 'gemini-2.5-flash-lite') => void;
}

export const ChatMessageItem: React.FC<ChatMessageItemProps> = ({
  message,
  isStreaming = false,
  onQuickAction,
  onGenerateQuizFromTopic,
  onGenerateFlashcardsFromTopic,
  onRetryWithModel,
}) => {
  const isAssistant = message.role === 'assistant';
  const [copied, setCopied] = useState(false);
  const [isSpeakingThis, setIsSpeakingThis] = useState(false);

  const isTrafficError =
    message.isError ||
    message.content.includes('high server traffic') ||
    message.content.includes('overloaded') ||
    message.content.includes('experiencing high server traffic');

  const modeConfig = LEARNING_MODES.find((m) => m.id === message.mode);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (e) {
      console.warn('Copy failed:', e);
    }
  };

  const handleToggleSpeak = () => {
    if (isSpeakingThis) {
      stopSpeaking();
      setIsSpeakingThis(false);
    } else {
      setIsSpeakingThis(true);
      speakText(message.content, message.language || 'en', () => {
        setIsSpeakingThis(false);
      });
    }
  };

  // Helper to extract a clean topic heading from first line or text
  const extractTopic = (): string => {
    const firstLine = message.content.split('\n')[0] || '';
    const clean = firstLine.replace(/^[#\s🎯📖🌍📝💻📚🧠🚀]+/, '').trim();
    return clean.length > 5 ? clean.slice(0, 45) : 'Current Study Topic';
  };

  return (
    <div
      className={`py-5 px-3 sm:px-6 transition-colors ${
        isAssistant ? 'bg-slate-900/40 border-y border-slate-800/40' : 'bg-transparent'
      }`}
    >
      <div className="max-w-4xl mx-auto flex gap-3.5 sm:gap-4 items-start">
        {/* Avatar */}
        <div className="shrink-0 mt-0.5">
          {isAssistant ? (
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-cyan-400 p-0.5 shadow-md flex items-center justify-center">
              <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
                <GraduationCap className="w-4 h-4 text-indigo-300" />
              </div>
            </div>
          ) : (
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-300">
              <User className="w-4 h-4" />
            </div>
          )}
        </div>

        {/* Message Body */}
        <div className="flex-1 min-w-0">
          {/* Header metadata */}
          <div className="flex items-center justify-between gap-2 mb-1.5 flex-wrap">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold tracking-tight text-slate-200">
                {isAssistant ? 'Student_JARVIS' : 'You'}
              </span>
              {modeConfig && isAssistant && (
                <span
                  className={`text-[10px] font-medium px-2 py-0.5 rounded-full border ${modeConfig.accentBg}`}
                >
                  {modeConfig.name}
                </span>
              )}
              {message.bilingualLanguage && message.bilingualLanguage !== 'None' && isAssistant && (
                <span className="text-[10px] font-medium px-1.5 py-0.2 rounded bg-indigo-950/60 border border-indigo-800/60 text-indigo-300">
                  +{message.bilingualLanguage}
                </span>
              )}
              {message.modelUsed && isAssistant && (
                <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-slate-800 text-slate-400 border border-slate-700">
                  {message.modelUsed.replace('gemini-', '')}
                </span>
              )}
            </div>

            {/* Top right quick actions for assistant messages */}
            {isAssistant && !isStreaming && (
              <div className="flex items-center gap-1 opacity-80 hover:opacity-100 transition">
                <button
                  onClick={handleToggleSpeak}
                  className={`p-1.5 rounded-lg text-xs transition ${
                    isSpeakingThis
                      ? 'bg-indigo-600/30 text-indigo-300'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                  }`}
                  title={isSpeakingThis ? 'Stop speaking' : 'Read aloud with voice'}
                >
                  {isSpeakingThis ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                </button>
                <button
                  onClick={handleCopy}
                  className="p-1.5 rounded-lg text-xs text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition"
                  title="Copy message"
                >
                  {copied ? (
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
            )}
          </div>

          {/* Traffic Error Banner */}
          {isTrafficError && (
            <div className="my-2 p-3.5 bg-amber-950/40 border border-amber-500/40 rounded-xl space-y-2 text-amber-200 text-xs">
              <div className="flex items-center gap-2 font-bold text-amber-300">
                <AlertTriangle className="w-4 h-4 text-amber-400" />
                <span>High Server Traffic Alert</span>
              </div>
              <p className="leading-relaxed">
                Student_JARVIS upstream server is busy. We recommend switching to the lighter, ultra-reliable <strong>Gemini 2.5 Flash</strong> engine for zero queue delay.
              </p>
              {onRetryWithModel && (
                <div className="flex items-center gap-2 pt-1 flex-wrap">
                  <button
                    onClick={() => onRetryWithModel('gemini-2.5-flash')}
                    className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-lg flex items-center gap-1.5 shadow-sm transition"
                  >
                    <Zap className="w-3.5 h-3.5 text-amber-300 fill-amber-300" /> Switch to Gemini 2.5 Flash & Retry
                  </button>
                  <button
                    onClick={() => onRetryWithModel('gemini-2.5-flash-lite')}
                    className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold rounded-lg flex items-center gap-1.5 border border-slate-700 transition"
                  >
                    Try Flash Lite
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Render content */}
          <div className="text-[14.5px] text-slate-200 leading-relaxed break-words">
            {isAssistant ? (
              <div className="markdown-body">
                <Markdown
                  remarkPlugins={[remarkGfm]}
                  components={{
                    code({ className, children, ...props }) {
                      const match = /language-(\w+)/.exec(className || '');
                      const codeString = String(children).replace(/\n$/, '');
                      const isInline = !match && !codeString.includes('\n');

                      if (!isInline && match) {
                        return <CodeBlock language={match[1]} code={codeString} />;
                      } else if (!isInline) {
                        return <CodeBlock language="text" code={codeString} />;
                      }
                      return (
                        <code
                          className="bg-slate-800 text-indigo-300 px-1.5 py-0.5 rounded text-[13px] font-mono border border-slate-700"
                          {...props}
                        >
                          {children}
                        </code>
                      );
                    },
                  }}
                >
                  {message.content}
                </Markdown>
              </div>
            ) : (
              <p className="whitespace-pre-wrap">{message.content}</p>
            )}

            {/* Typing cursor indicator when streaming */}
            {isStreaming && (
              <span className="inline-block w-2 h-4 bg-indigo-400 animate-pulse ml-1 align-middle rounded-sm" />
            )}
          </div>

          {/* Educational Follow-up Action Chips */}
          {isAssistant && !isStreaming && message.content.length > 50 && !isTrafficError && (
            <div className="mt-4 pt-3 border-t border-slate-800/60 flex items-center gap-1.5 flex-wrap">
              <span className="text-[11px] font-semibold text-slate-400 mr-1 flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-indigo-400" /> Next Actions:
              </span>
              <button
                onClick={() => onGenerateQuizFromTopic(extractTopic())}
                className="flex items-center gap-1 px-2.5 py-1 text-xs font-medium bg-cyan-950/40 hover:bg-cyan-900/50 border border-cyan-800/60 text-cyan-300 rounded-lg transition"
              >
                <BookOpenCheck className="w-3 h-3" /> Test Me on This
              </button>
              <button
                onClick={() => onGenerateFlashcardsFromTopic(extractTopic())}
                className="flex items-center gap-1 px-2.5 py-1 text-xs font-medium bg-teal-950/40 hover:bg-teal-900/50 border border-teal-800/60 text-teal-300 rounded-lg transition"
              >
                <Layers className="w-3 h-3" /> Make Flashcards
              </button>
              <button
                onClick={() =>
                  onQuickAction(`Can you explain this simpler with a relatable real-life analogy?`)
                }
                className="flex items-center gap-1 px-2.5 py-1 text-xs font-medium bg-slate-800 hover:bg-slate-700/80 border border-slate-700 text-slate-300 rounded-lg transition"
              >
                <HelpCircle className="w-3 h-3 text-amber-400" /> Explain Simpler
              </button>
              <button
                onClick={() =>
                  onQuickAction(`Give me one challenging practice problem based on this concept.`)
                }
                className="flex items-center gap-1 px-2.5 py-1 text-xs font-medium bg-slate-800 hover:bg-slate-700/80 border border-slate-700 text-slate-300 rounded-lg transition"
              >
                <RotateCw className="w-3 h-3 text-indigo-400" /> Practice Problem
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

