import React, { useState, useEffect, useRef } from 'react';
import { Navbar } from './components/Navbar';
import { ModeSelector } from './components/ModeSelector';
import { ChatArea } from './components/ChatArea';
import { QuizModal } from './components/QuizModal';
import { FlashcardsModal } from './components/FlashcardsModal';
import { FocusTimerModal } from './components/FocusTimerModal';
import { RoadmapModal } from './components/RoadmapModal';
import { StreakModal } from './components/StreakModal';
import { ChatMessage, LearningMode, KnowledgeLevel, StreakData, GeminiModelId } from './types';
import { stopSpeaking } from './utils/speech';
import { loadStreakData, recordDailyInteraction } from './utils/streak';

const STORAGE_KEY_MESSAGES = 'student_jarvis_messages_v1';
const STORAGE_KEY_CONFIG = 'student_jarvis_config_v1';

export default function App() {
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_MESSAGES);
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });

  const [currentMode, setCurrentMode] = useState<LearningMode>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_CONFIG);
      if (saved) {
        const parsed = JSON.parse(saved);
        return parsed.currentMode || 'GENERAL_TUTOR';
      }
    } catch (e) {}
    return 'GENERAL_TUTOR';
  });

  const [selectedLanguage, setSelectedLanguage] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_CONFIG);
      if (saved) {
        const parsed = JSON.parse(saved);
        return parsed.selectedLanguage || 'en';
      }
    } catch (e) {}
    return 'en';
  });

  const [bilingualLanguage, setBilingualLanguage] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_CONFIG);
      if (saved) {
        const parsed = JSON.parse(saved);
        return parsed.bilingualLanguage || 'None';
      }
    } catch (e) {}
    return 'None';
  });

  const [knowledgeLevel, setKnowledgeLevel] = useState<KnowledgeLevel>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_CONFIG);
      if (saved) {
        const parsed = JSON.parse(saved);
        return parsed.knowledgeLevel || 'intermediate';
      }
    } catch (e) {}
    return 'intermediate';
  });

  const [preferredModel, setPreferredModel] = useState<GeminiModelId>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_CONFIG);
      if (saved) {
        const parsed = JSON.parse(saved);
        return parsed.preferredModel || 'gemini-2.5-flash';
      }
    } catch (e) {}
    return 'gemini-2.5-flash';
  });

  const [streakData, setStreakData] = useState<StreakData>(() => loadStreakData());
  const [streakModalOpen, setStreakModalOpen] = useState(false);

  const [isStreaming, setIsStreaming] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const abortControllerRef = useRef<AbortController | null>(null);

  // Record daily streak on initial load
  useEffect(() => {
    const { data } = recordDailyInteraction();
    setStreakData(data);
  }, []);

  // Modals state
  const [quizModalOpen, setQuizModalOpen] = useState(false);
  const [quizInitialTopic, setQuizInitialTopic] = useState('');

  const [flashcardsModalOpen, setFlashcardsModalOpen] = useState(false);
  const [flashcardsInitialTopic, setFlashcardsInitialTopic] = useState('');

  const [focusTimerModalOpen, setFocusTimerModalOpen] = useState(false);
  const [roadmapModalOpen, setRoadmapModalOpen] = useState(false);

  // Save messages to local storage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_MESSAGES, JSON.stringify(messages));
    } catch (e) {}
  }, [messages]);

  // Save preferences to local storage
  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY_CONFIG,
        JSON.stringify({
          currentMode,
          selectedLanguage,
          bilingualLanguage,
          knowledgeLevel,
          preferredModel,
        })
      );
    } catch (e) {}
  }, [currentMode, selectedLanguage, bilingualLanguage, knowledgeLevel, preferredModel]);

  // Stream response handler
  const handleSendMessage = async (text: string, overrideModel?: GeminiModelId) => {
    if (!text.trim() || isStreaming) return;

    const activeModel = overrideModel || preferredModel;

    // Refresh streak count on interaction
    const { data } = recordDailyInteraction();
    setStreakData(data);

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: text,
      timestamp: Date.now(),
      mode: currentMode,
      language: selectedLanguage,
      knowledgeLevel,
    };

    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setIsStreaming(true);

    const assistantMsgId = (Date.now() + 1).toString();
    const initialAssistantMessage: ChatMessage = {
      id: assistantMsgId,
      role: 'assistant',
      content: '',
      timestamp: Date.now(),
      mode: currentMode,
      language: selectedLanguage,
      bilingualLanguage,
      knowledgeLevel,
      modelUsed: activeModel,
    };

    setMessages([...newMessages, initialAssistantMessage]);

    abortControllerRef.current = new AbortController();

    try {
      const response = await fetch('/api/jarvis/stream', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: abortControllerRef.current.signal,
        body: JSON.stringify({
          messages: newMessages.map((m) => ({ role: m.role, content: m.content })),
          mode: currentMode,
          language: selectedLanguage,
          bilingualLanguage,
          knowledgeLevel,
          preferredModel: activeModel,
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP Error: ${response.statusText}`);
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder('utf-8');
      let accumulated = '';

      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          const chunk = decoder.decode(value, { stream: true });
          const lines = chunk.split('\n\n');

          for (const line of lines) {
            if (line.startsWith('data: ')) {
              try {
                const data = JSON.parse(line.slice(6));
                if (data.model) {
                  setMessages((prev) =>
                    prev.map((msg) =>
                      msg.id === assistantMsgId ? { ...msg, modelUsed: data.model } : msg
                    )
                  );
                }
                if (data.text) {
                  accumulated += data.text;
                  setMessages((prev) =>
                    prev.map((msg) =>
                      msg.id === assistantMsgId ? { ...msg, content: accumulated } : msg
                    )
                  );
                }
                if (data.done) {
                  break;
                }
                if (data.error) {
                  accumulated += `\n\n*(Error: ${data.error})*`;
                  setMessages((prev) =>
                    prev.map((msg) =>
                      msg.id === assistantMsgId
                        ? { ...msg, content: accumulated, isError: true }
                        : msg
                    )
                  );
                }
              } catch (e) {
                // partial JSON, ignore
              }
            }
          }
        }
      }
    } catch (err: any) {
      if (err.name !== 'AbortError') {
        console.error('Streaming error:', err);
        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === assistantMsgId
              ? {
                  ...msg,
                  isError: true,
                  content:
                    msg.content ||
                    'Student_JARVIS is currently experiencing high server traffic. Please wait a few moments or switch to a lighter Gemini model.',
                }
              : msg
          )
        );
      }
    } finally {
      setIsStreaming(false);
      abortControllerRef.current = null;
    }
  };

  const handleRetryWithModel = (model: GeminiModelId) => {
    setPreferredModel(model);
    // Find last user message
    const lastUserMsg = [...messages].reverse().find((m) => m.role === 'user');
    if (lastUserMsg) {
      // Remove any failed trailing assistant message
      setMessages((prev) => {
        const trimmed = [...prev];
        if (trimmed.length > 0 && trimmed[trimmed.length - 1].role === 'assistant') {
          trimmed.pop();
        }
        if (trimmed.length > 0 && trimmed[trimmed.length - 1].role === 'user') {
          trimmed.pop();
        }
        return trimmed;
      });
      handleSendMessage(lastUserMsg.content, model);
    }
  };

  const handleStopGenerating = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setIsStreaming(false);
  };

  const handleClearChat = () => {
    if (window.confirm('Are you sure you want to clear this study conversation?')) {
      stopSpeaking();
      setIsSpeaking(false);
      setMessages([]);
      localStorage.removeItem(STORAGE_KEY_MESSAGES);
    }
  };

  const handleExportChat = () => {
    if (messages.length === 0) {
      alert('No messages to export yet.');
      return;
    }

    const markdownContent = `# Student_JARVIS Study Session Notes
Exported on: ${new Date().toLocaleString()}
Mode: ${currentMode} | Language: ${selectedLanguage} | Level: ${knowledgeLevel} | Model: ${preferredModel}

${messages
  .map(
    (m) => `### ${m.role === 'assistant' ? '🎓 Student_JARVIS' : '👤 Student'} (${new Date(
      m.timestamp
    ).toLocaleTimeString()}):
${m.content}
`
  )
  .join('\n---\n\n')}`;

    const blob = new Blob([markdownContent], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Student_JARVIS_Study_Notes_${new Date().toISOString().slice(0, 10)}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleGenerateQuizFromTopic = (topic: string) => {
    setQuizInitialTopic(topic);
    setQuizModalOpen(true);
  };

  const handleGenerateFlashcardsFromTopic = (topic: string) => {
    setFlashcardsInitialTopic(topic);
    setFlashcardsModalOpen(true);
  };

  return (
    <div className="flex flex-col h-full bg-slate-950 text-slate-100 antialiased overflow-hidden">
      {/* Top Navbar */}
      <Navbar
        currentMode={currentMode}
        onSelectMode={setCurrentMode}
        selectedLanguage={selectedLanguage}
        onSelectLanguage={setSelectedLanguage}
        bilingualLanguage={bilingualLanguage}
        onSelectBilingualLanguage={setBilingualLanguage}
        knowledgeLevel={knowledgeLevel}
        onSelectKnowledgeLevel={setKnowledgeLevel}
        preferredModel={preferredModel}
        onSelectPreferredModel={setPreferredModel}
        streakData={streakData}
        onOpenStreakModal={() => setStreakModalOpen(true)}
        onOpenQuiz={() => {
          setQuizInitialTopic('');
          setQuizModalOpen(true);
        }}
        onOpenFlashcards={() => {
          setFlashcardsInitialTopic('');
          setFlashcardsModalOpen(true);
        }}
        onOpenFocusTimer={() => setFocusTimerModalOpen(true)}
        onOpenRoadmap={() => setRoadmapModalOpen(true)}
        onClearChat={handleClearChat}
        onExportChat={handleExportChat}
        isSpeaking={isSpeaking}
        onStopSpeaking={() => {
          stopSpeaking();
          setIsSpeaking(false);
        }}
      />

      {/* Mode Selector Strip */}
      <ModeSelector
        currentMode={currentMode}
        onSelectMode={setCurrentMode}
        bilingualLanguage={bilingualLanguage}
        onSelectBilingualLanguage={setBilingualLanguage}
      />

      {/* Chat Workspace */}
      <ChatArea
        messages={messages}
        currentMode={currentMode}
        selectedLanguage={selectedLanguage}
        bilingualLanguage={bilingualLanguage}
        knowledgeLevel={knowledgeLevel}
        isStreaming={isStreaming}
        onSendMessage={handleSendMessage}
        onStopGenerating={handleStopGenerating}
        onGenerateQuizFromTopic={handleGenerateQuizFromTopic}
        onGenerateFlashcardsFromTopic={handleGenerateFlashcardsFromTopic}
        onRetryWithModel={handleRetryWithModel}
      />

      {/* Interactive Tool Modals */}
      <StreakModal
        isOpen={streakModalOpen}
        onClose={() => setStreakModalOpen(false)}
        streakData={streakData}
      />

      <QuizModal
        isOpen={quizModalOpen}
        onClose={() => setQuizModalOpen(false)}
        initialTopic={quizInitialTopic}
        language={selectedLanguage}
        preferredModel={preferredModel}
      />

      <FlashcardsModal
        isOpen={flashcardsModalOpen}
        onClose={() => setFlashcardsModalOpen(false)}
        initialTopic={flashcardsInitialTopic}
        language={selectedLanguage}
        preferredModel={preferredModel}
      />

      <FocusTimerModal
        isOpen={focusTimerModalOpen}
        onClose={() => setFocusTimerModalOpen(false)}
      />

      <RoadmapModal
        isOpen={roadmapModalOpen}
        onClose={() => setRoadmapModalOpen(false)}
        language={selectedLanguage}
        preferredModel={preferredModel}
      />
    </div>
  );
}

