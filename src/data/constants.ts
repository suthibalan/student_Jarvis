import { LearningMode, SupportedLanguage } from '../types';

export const SUPPORTED_LANGUAGES: SupportedLanguage[] = [
  { code: 'en', name: 'English', nativeName: 'English', flag: '🇬🇧' },
  { code: 'ta', name: 'Tamil', nativeName: 'தமிழ்', flag: '🇮🇳' },
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी', flag: '🇮🇳' },
  { code: 'te', name: 'Telugu', nativeName: 'తెలుగు', flag: '🇮🇳' },
  { code: 'ml', name: 'Malayalam', nativeName: 'മലയാളം', flag: '🇮🇳' },
  { code: 'kn', name: 'Kannada', nativeName: 'ಕನ್ನಡ', flag: '🇮🇳' },
  { code: 'bn', name: 'Bengali', nativeName: 'বাংলা', flag: '🇮🇳' },
  { code: 'mr', name: 'Marathi', nativeName: 'मराठी', flag: '🇮🇳' },
  { code: 'ur', name: 'Urdu', nativeName: 'اردو', flag: '🇵🇰' },
  { code: 'pa', name: 'Punjabi', nativeName: 'ਪੰਜਾਬੀ', flag: '🇮🇳' },
  { code: 'gu', name: 'Gujarati', nativeName: 'ગુજરાતી', flag: '🇮🇳' },
  { code: 'es', name: 'Spanish', nativeName: 'Español', flag: '🇪🇸' },
  { code: 'fr', name: 'French', nativeName: 'Français', flag: '🇫🇷' },
  { code: 'de', name: 'German', nativeName: 'Deutsch', flag: '🇩🇪' },
  { code: 'pt', name: 'Portuguese', nativeName: 'Português', flag: '🇧🇷' },
  { code: 'it', name: 'Italian', nativeName: 'Italiano', flag: '🇮🇹' },
  { code: 'ar', name: 'Arabic', nativeName: 'العربية', flag: '🇸🇦' },
  { code: 'tr', name: 'Turkish', nativeName: 'Türkçe', flag: '🇹🇷' },
  { code: 'zh', name: 'Chinese', nativeName: '中文', flag: '🇨🇳' },
  { code: 'ja', name: 'Japanese', nativeName: '日本語', flag: '🇯🇵' },
  { code: 'ko', name: 'Korean', nativeName: '한국어', flag: '🇰🇷' },
  { code: 'ru', name: 'Russian', nativeName: 'Русский', flag: '🇷🇺' },
  { code: 'id', name: 'Indonesian', nativeName: 'Bahasa Indonesia', flag: '🇮🇩' },
  { code: 'ms', name: 'Malay', nativeName: 'Bahasa Melayu', flag: '🇲🇾' },
  { code: 'th', name: 'Thai', nativeName: 'ไทย', flag: '🇹🇭' },
  { code: 'vi', name: 'Vietnamese', nativeName: 'Tiếng Việt', flag: '🇻🇳' },
];

export interface ModeConfig {
  id: LearningMode;
  name: string;
  badge: string;
  tagline: string;
  description: string;
  iconName: string;
  color: string;
  accentBg: string;
  starterPrompts: string[];
}

export const LEARNING_MODES: ModeConfig[] = [
  {
    id: 'GENERAL_TUTOR',
    name: 'General Tutor',
    badge: '9-Step Formula',
    tagline: 'Deep understanding with real-world examples & step-by-step logic',
    description: 'Patient teacher delivering direct answers, simple explanations, diagrams, summaries, and practice questions.',
    iconName: 'GraduationCap',
    color: 'text-indigo-600 dark:text-indigo-400',
    accentBg: 'bg-indigo-50 border-indigo-200 text-indigo-700 dark:bg-indigo-950/40 dark:border-indigo-800 dark:text-indigo-300',
    starterPrompts: [
      'Explain Photosynthesis step-by-step with a diagram',
      'How does Newton\'s Third Law work in rocketry?',
      'Explain Transformers architecture in Deep Learning simply',
      'What is the difference between TCP and UDP with real-life analogies?',
    ],
  },
  {
    id: 'PROGRAMMING',
    name: 'Programming',
    badge: 'Code & Complexity',
    tagline: 'Clean syntax, logic breakdown, edge cases & time/space analysis',
    description: 'Expert coding mentor for Python, C++, Java, JS, React, SQL, DSA, PyTorch and more.',
    iconName: 'Code',
    color: 'text-emerald-600 dark:text-emerald-400',
    accentBg: 'bg-emerald-50 border-emerald-200 text-emerald-700 dark:bg-emerald-950/40 dark:border-emerald-800 dark:text-emerald-300',
    starterPrompts: [
      'Implement Binary Search in Python with comments & edge cases',
      'How do Promises and async/await work in JavaScript under the hood?',
      'Write a SQL query to find the second highest salary with explanation',
      'Build a simple REST API with Express and TypeScript',
    ],
  },
  {
    id: 'DEBUGGING',
    name: 'Bug Hunter',
    badge: 'Root Cause & Fix',
    tagline: 'Find syntax, runtime, logic, API, CORS & build errors',
    description: 'Pinpoints the exact root cause, provides corrected code, explains why the fix works, and gives prevention tips.',
    iconName: 'Bug',
    color: 'text-rose-600 dark:text-rose-400',
    accentBg: 'bg-rose-50 border-rose-200 text-rose-700 dark:bg-rose-950/40 dark:border-rose-800 dark:text-rose-300',
    starterPrompts: [
      'Why am I getting "TypeError: Cannot read properties of undefined (reading \'map\')"?',
      'Fix CORS error: No \'Access-Control-Allow-Origin\' header present',
      'My recursive Fibonacci function is causing Maximum Call Stack Exceeded',
      'Debug this SQL query that is returning duplicate rows',
    ],
  },
  {
    id: 'HOMEWORK',
    name: 'Homework Guide',
    badge: 'Socratic Method',
    tagline: 'Step-by-step guidance without spoiling answers immediately',
    description: 'Encourages critical thinking, guides problem solving, explains formulas, and confirms your final solution.',
    iconName: 'BookOpen',
    color: 'text-amber-600 dark:text-amber-400',
    accentBg: 'bg-amber-50 border-amber-200 text-amber-700 dark:bg-amber-950/40 dark:border-amber-800 dark:text-amber-300',
    starterPrompts: [
      'Help me solve this quadratic equation: 2x² - 7x + 3 = 0 step-by-step',
      'Guide me through balancing this chemical equation: Fe + O2 -> Fe2O3',
      'How do I calculate the gravitational potential energy of a 5kg mass at 10m?',
      'Help me structure an argumentative essay about Renewable Energy',
    ],
  },
  {
    id: 'EXAM_PREP',
    name: 'Exam Prep & Quiz',
    badge: 'Formulas & Mock Tests',
    tagline: 'Revision notes, formula cheat sheets, MCQs & 1-day plans',
    description: 'High-yield exam summaries, Viva questions, previous year question patterns, and practice MCQs with instant scoring.',
    iconName: 'FileCheck',
    color: 'text-cyan-600 dark:text-cyan-400',
    accentBg: 'bg-cyan-50 border-cyan-200 text-cyan-700 dark:bg-cyan-950/40 dark:border-cyan-800 dark:text-cyan-300',
    starterPrompts: [
      'Generate a 1-day revision sheet for Thermodynamics formulas',
      'Create 5 high-yield MCQs on Data Structures (Trees & Graphs) with explanations',
      'Give me top 10 Viva questions for Operating Systems (Deadlocks & Memory)',
      'Last-minute study tips for Organic Chemistry reaction mechanisms',
    ],
  },
  {
    id: 'CAREER_GUIDANCE',
    name: 'Career & Roadmap',
    badge: 'Roadmaps & Portfolios',
    tagline: 'Tech roadmaps, internship strategy, resume & interview prep',
    description: 'Personalized career mentor for choosing college specializations, building GitHub projects, and cracking technical interviews.',
    iconName: 'Compass',
    color: 'text-purple-600 dark:text-purple-400',
    accentBg: 'bg-purple-50 border-purple-200 text-purple-700 dark:bg-purple-950/40 dark:border-purple-800 dark:text-purple-300',
    starterPrompts: [
      'Generate a step-by-step roadmap to become a Full-Stack AI Engineer in 6 months',
      'How should I format my resume for Software Engineering internships?',
      'Top 5 GitHub portfolio projects that stand out to tech recruiters',
      'How to prepare for System Design and DSA technical interviews',
    ],
  },
  {
    id: 'TRANSLATION_BILINGUAL',
    name: 'Bilingual Tutor',
    badge: '100+ Languages',
    tagline: 'Learn complex concepts in your mother tongue with bilingual clarity',
    description: 'Deep explanations in Tamil, Hindi, Telugu, Malayalam, Spanish, French, etc., with word pronunciations and grammar tips.',
    iconName: 'Languages',
    color: 'text-blue-600 dark:text-blue-400',
    accentBg: 'bg-blue-50 border-blue-200 text-blue-700 dark:bg-blue-950/40 dark:border-blue-800 dark:text-blue-300',
    starterPrompts: [
      'Explain Machine Learning algorithms in simple Tamil with English terms (Tanglish)',
      'Explain Quantum Computing in Hindi with real-world examples (Hinglish)',
      'Translate and explain this academic paragraph into Spanish with vocabulary notes',
      'Explain Calculus derivatives in Telugu step-by-step',
    ],
  },
  {
    id: 'STUDY_PLANNER',
    name: 'Study Hub & Focus',
    badge: 'Pomodoro & Goals',
    tagline: 'Smart study plans, revision schedule, active flashcards & timer',
    description: 'Productivity companion for time management, Pomodoro sessions with ambient noise, flashcard recall, and daily routines.',
    iconName: 'Timer',
    color: 'text-teal-600 dark:text-teal-400',
    accentBg: 'bg-teal-50 border-teal-200 text-teal-700 dark:bg-teal-950/40 dark:border-teal-800 dark:text-teal-300',
    starterPrompts: [
      'Create a 30-day study schedule for semester exams with 4 subjects',
      'Generate a set of 10 spaced-repetition flashcards on Operating Systems',
      'How to structure a 4-hour high-retention study session using the Feynman technique?',
      'Design a weekly study timetable for a working student preparing for GATE / GRE',
    ],
  },
];

export const STUDENT_JARVIS_MOTTO = '🎓 Learn Smarter • Think Deeper • Build Better • Grow Together 🚀';
