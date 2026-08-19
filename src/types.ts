export type LearningMode =
  | 'GENERAL_TUTOR'
  | 'PROGRAMMING'
  | 'DEBUGGING'
  | 'HOMEWORK'
  | 'EXAM_PREP'
  | 'CAREER_GUIDANCE'
  | 'TRANSLATION_BILINGUAL'
  | 'STUDY_PLANNER';

export type KnowledgeLevel = 'beginner' | 'intermediate' | 'advanced';

export type GeminiModelId = 'gemini-2.5-flash' | 'gemini-3.7-flash' | 'gemini-2.5-flash-lite';

export interface SupportedLanguage {
  code: string;
  name: string;
  nativeName: string;
  flag: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: number;
  mode?: LearningMode;
  language?: string;
  bilingualLanguage?: string;
  knowledgeLevel?: KnowledgeLevel;
  modelUsed?: string;
  isError?: boolean;
  codeSnippets?: { language: string; code: string }[];
  practiceQuestion?: string;
}

export interface ChatSession {
  id: string;
  title: string;
  createdAt: number;
  updatedAt: number;
  mode: LearningMode;
  messages: ChatMessage[];
  language: string;
  bilingualLanguage?: string;
  level: KnowledgeLevel;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  hint?: string;
}

export interface Flashcard {
  id: string;
  front: string;
  back: string;
  tags?: string[];
  mastered?: boolean;
}

export interface FlashcardDeck {
  id: string;
  title: string;
  topic: string;
  cards: Flashcard[];
  createdAt: number;
}

export interface StudyGoal {
  id: string;
  title: string;
  subject: string;
  deadline?: string;
  completed: boolean;
  notes?: string;
}

export interface RoadmapStep {
  title: string;
  duration: string;
  description: string;
  keyTopics: string[];
  practiceProject: string;
  resources: string[];
}

export interface CareerRoadmap {
  roleTitle: string;
  overview: string;
  prerequisites: string[];
  steps: RoadmapStep[];
  certifications: string[];
  interviewTips: string[];
}

export interface StreakData {
  currentStreak: number;
  lastInteractionDate: string; // YYYY-MM-DD
  activeDates: string[]; // List of YYYY-MM-DD dates user was active
  longestStreak: number;
  totalStudyDays: number;
}
