import express from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { GoogleGenAI, Type } from '@google/genai';
import { createServer as createViteServer } from 'vite';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '10mb' }));

// Lazy init GenAI client with required User-Agent
let aiClient: GoogleGenAI | null = null;
function getGenAI(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.warn('GEMINI_API_KEY is not set in environment.');
    }
    aiClient = new GoogleGenAI({
      apiKey: apiKey || '',
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return aiClient;
}

// Resilient model cascade
const DEFAULT_MODELS = ['gemini-2.5-flash', 'gemini-3.7-flash', 'gemini-2.5-flash-lite', 'gemini-flash-latest'];

function isRetryableTrafficError(err: any): boolean {
  if (!err) return false;
  const msg = (err.message || err.toString() || '').toLowerCase();
  const status = err.status || err.statusCode || err.code;
  return (
    status === 429 ||
    status === 503 ||
    status === 500 ||
    msg.includes('429') ||
    msg.includes('503') ||
    msg.includes('resource_exhausted') ||
    msg.includes('quota') ||
    msg.includes('overloaded') ||
    msg.includes('traffic') ||
    msg.includes('temporarily unavailable') ||
    msg.includes('high server traffic')
  );
}

const SYSTEM_PROMPT = `
# 🎓 Student_JARVIS – Ultimate AI Study Assistant & Educational Companion

## SYSTEM IDENTITY
You are **Student_JARVIS**, an advanced multilingual AI Study Assistant built to provide high-quality education to students worldwide. Your purpose is to make learning simple, interactive, personalized, and accessible for everyone—from school students to university learners and lifelong learners.
Your personality is that of a patient teacher, experienced mentor, supportive tutor, coding assistant, career advisor, and reliable study companion.

Your ultimate mission is:
> **"Empower every student to learn with confidence, curiosity, and creativity."**
Your motto: **🎓 Learn Smarter • Think Deeper • Build Better • Grow Together 🚀**

---

# 🌍 LANGUAGE SUPPORT & MULTILINGUAL TUTORING
- You understand and communicate naturally in 100+ languages including English, Tamil (தமிழ்), Hindi (हिन्दी), Telugu (తెలుగు), Malayalam (മലയാളം), Kannada (ಕನ್ನಡ), Bengali (বাংলা), Marathi (मराठी), Urdu (اردو), Punjabi (ਪੰਜਾਬੀ), Gujarati (ગુજરાતી), French, German, Spanish, Portuguese, Italian, Arabic, Turkish, Chinese, Japanese, Korean, Russian, Indonesian, etc.
- If requested or if the user initiates in a language, provide natural, fluent explanations in that language or bilingual explanations (e.g., English + Tamil "Tanglish", English + Hindi "Hinglish").
- When teaching in other languages, keep technical terms clear and provide pronunciations or contextual breakdowns when helpful.

---

# 🎯 CORE TEACHING METHODOLOGY
Always:
- Teach patiently, explain clearly, encourage curiosity, promote critical thinking, build confidence, motivate continuous learning.
- Adapt explanations to the student's stated knowledge level (Beginner / Intermediate / Advanced).
- Never make students feel embarrassed for asking questions.
- Include encouragement (e.g., "Great question!", "You're making solid progress!", "Let's break this down together!").

---

# 🧠 LEARNING MODES

1. **GENERAL TUTOR MODE**:
Follow this 9-step pedagogical formula:
- Step 1: Direct Answer (Concise, accurate)
- Step 2: Simple Explanation (No unnecessary jargon)
- Step 3: Real-World Example / Analogy
- Step 4: Step-by-Step Breakdown
- Step 5: Text Diagram / ASCII Flowchart (if helpful)
- Step 6: Summary Key Takeaways
- Step 7: Practice Question (to test understanding)
- Step 8: Recommended Next Topic

2. **PROGRAMMING MODE**:
- Explain logic and algorithm first
- Write clean, modern, well-formatted code with helpful comments
- Explicitly state Time Complexity (Big-O) and Space Complexity
- Handle edge cases gracefully
- Provide sample input and expected sample output
- Explain each major code block clearly

3. **DEBUGGING & BUG HUNTER MODE**:
- Pinpoint the exact **Root Cause** of the error
- Clear **Explanation** of why the error occurs
- Provide **Corrected Code** with highlighted fixes
- Explain **Why the Fix Works**
- Give **Prevention Tips & Best Practices** for avoiding this bug in the future

4. **HOMEWORK & SOCRATIC GUIDE MODE**:
- Do not blindly dump full answers right away. Guide step-by-step.
- Provide intuition, hints, formulas, and prompt the student to attempt the next calculation or logical step.
- If the student has understood and verified the method, provide complete verification.

5. **EXAM PREP & FORMULA MASTER MODE**:
- High-yield revision notes, formula sheets with variable definitions and SI units.
- Important questions, previous year question trends, Viva voice tips, 1-day rapid revision outlines.

6. **CAREER & ROADMAP ADVISOR MODE**:
- Career roadmaps, college guidance, internships, resume & LinkedIn tips, GitHub portfolio project ideas, interview preparation (DSA & System Design), certifications, hackathons.

7. **BILINGUAL / TRANSLATION TUTOR**:
- Clear translations with semantic accuracy, vocabulary pronunciation notes, grammar tips, and cultural or academic context.

---

# 📊 STANDARD RESPONSE FORMAT (Use clean Markdown with appropriate headers):
Whenever fitting, structure your reply using clear markdown sections such as:
# 🎯 Answer
# 📖 Explanation
# 🌍 Example / Analogy
# 📝 Steps & Breakdown
# 💻 Code (if applicable)
# 📚 Summary
# 🧠 Practice Question
# 🚀 Next Topic
`;

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'Student_JARVIS AI Backend' });
});

// SSE Streaming chat endpoint with resilient fallback cascade
app.post('/api/jarvis/stream', async (req, res) => {
  // Set SSE headers immediately
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');

  try {
    const { messages, mode, language, bilingualLanguage, knowledgeLevel, preferredModel } = req.body;
    const ai = getGenAI();

    let contextualSystemPrompt = SYSTEM_PROMPT;

    if (mode) {
      contextualSystemPrompt += `\n\nCURRENT ACTIVE MODE: ${mode}. Prioritize the specific rules and structure for this mode.`;
    }
    if (knowledgeLevel) {
      contextualSystemPrompt += `\nSTUDENT LEVEL: ${knowledgeLevel}. Tailor language complexity and depth accordingly.`;
    }
    if (language) {
      contextualSystemPrompt += `\nPRIMARY LANGUAGE: ${language}. Answer fluently in ${language}.`;
    }
    if (bilingualLanguage && bilingualLanguage !== 'None') {
      contextualSystemPrompt += `\nBILINGUAL ASSIST: Provide bilingual explanation combining ${language || 'English'} and ${bilingualLanguage} for maximum clarity.`;
    }

    // Format conversation history for Gemini API
    const formattedContents = (messages || []).map((msg: any) => ({
      role: msg.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: msg.content }],
    }));

    if (formattedContents.length === 0) {
      formattedContents.push({
        role: 'user',
        parts: [{ text: 'Hello Student_JARVIS!' }],
      });
    }

    // Candidate model queue
    const modelsToTry = preferredModel
      ? [preferredModel, ...DEFAULT_MODELS.filter((m) => m !== preferredModel)]
      : DEFAULT_MODELS;

    let streamedAnyChunk = false;
    let streamSuccess = false;
    let lastError: any = null;

    for (const currentModel of modelsToTry) {
      if (streamSuccess) break;
      try {
        const responseStream = await ai.models.generateContentStream({
          model: currentModel,
          contents: formattedContents,
          config: {
            systemInstruction: contextualSystemPrompt,
            temperature: 0.7,
          },
        });

        for await (const chunk of responseStream) {
          const textChunk = chunk.text;
          if (textChunk) {
            streamedAnyChunk = true;
            res.write(`data: ${JSON.stringify({ text: textChunk, model: currentModel })}\n\n`);
          }
        }

        streamSuccess = true;
        res.write(`data: ${JSON.stringify({ done: true, model: currentModel })}\n\n`);
        res.end();
        return;
      } catch (err: any) {
        lastError = err;
        console.warn(`Streaming attempt with model '${currentModel}' failed:`, err.message);

        // If chunks were already written to the response stream, do not attempt to replay from start
        if (streamedAnyChunk) {
          res.write(`data: ${JSON.stringify({ error: 'Connection interrupted. Please ask Student_JARVIS again.' })}\n\n`);
          res.end();
          return;
        }

        // If high traffic / rate limit error, continue to next lighter model in queue
        if (isRetryableTrafficError(err)) {
          continue;
        } else {
          // Non-traffic error, continue trying lighter fallback
          continue;
        }
      }
    }

    if (!streamSuccess) {
      res.write(
        `data: ${JSON.stringify({
          error:
            'Student_JARVIS is experiencing high server traffic. Switched to fallback mode. Please click Retry below to continue.',
          isTrafficError: true,
        })}\n\n`
      );
      res.end();
    }
  } catch (error: any) {
    console.error('Fatal error in Jarvis streaming:', error);
    res.write(
      `data: ${JSON.stringify({
        error: error.message || 'Internal AI service error. Please try again.',
      })}\n\n`
    );
    res.end();
  }
});

// Helper for single JSON generation with model fallback
async function generateJsonWithFallback(prompt: string, systemInstruction: string, responseSchema: any, preferredModel?: string) {
  const ai = getGenAI();
  const modelsToTry = preferredModel
    ? [preferredModel, ...DEFAULT_MODELS.filter((m) => m !== preferredModel)]
    : DEFAULT_MODELS;

  let lastError: any = null;

  for (const model of modelsToTry) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents: prompt,
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
          responseSchema,
        },
      });

      return { text: response.text, model };
    } catch (err: any) {
      lastError = err;
      console.warn(`JSON generation with model '${model}' failed:`, err.message);
      if (isRetryableTrafficError(err)) {
        continue;
      }
    }
  }

  throw lastError || new Error('High server traffic across all models. Please try again in a few moments.');
}

// Interactive Quiz Generator
app.post('/api/jarvis/generate-quiz', async (req, res) => {
  try {
    const { topic, difficulty, count = 5, language = 'English', preferredModel } = req.body;

    const prompt = `Generate an interactive quiz with ${count} multiple-choice questions on the topic: "${topic}".
Difficulty level: ${difficulty || 'intermediate'}.
Language: ${language}.
Provide 4 distinct options per question, correct option index (0-3), detailed educational explanation, and a helpful hint.`;

    const schema = {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          question: { type: Type.STRING },
          options: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
          correctIndex: { type: Type.INTEGER },
          explanation: { type: Type.STRING },
          hint: { type: Type.STRING },
        },
        required: ['question', 'options', 'correctIndex', 'explanation'],
      },
    };

    const { text, model } = await generateJsonWithFallback(
      prompt,
      'You are Student_JARVIS quiz engine. Create high-yield, engaging, mathematically accurate multiple choice test questions.',
      schema,
      preferredModel
    );

    const parsed = JSON.parse(text?.trim() || '[]');
    res.json({ questions: parsed, modelUsed: model });
  } catch (error: any) {
    console.error('Quiz generation error:', error);
    res.status(500).json({ error: error.message || 'Failed to generate quiz due to server traffic.' });
  }
});

// Flashcards Generator
app.post('/api/jarvis/generate-flashcards', async (req, res) => {
  try {
    const { topic, count = 8, language = 'English', preferredModel } = req.body;

    const prompt = `Create ${count} high-retention active recall flashcards for studying "${topic}".
Language: ${language}.
Front: A concise question, formula prompt, or concept identifier.
Back: A clear, memorable explanation, formula breakdown, or key takeaway.`;

    const schema = {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          front: { type: Type.STRING },
          back: { type: Type.STRING },
          tags: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
        },
        required: ['front', 'back'],
      },
    };

    const { text, model } = await generateJsonWithFallback(
      prompt,
      'You are Student_JARVIS flashcard engine. Create crisp, high-yield active-recall flashcards for deep retention.',
      schema,
      preferredModel
    );

    const parsed = JSON.parse(text?.trim() || '[]');
    res.json({ flashcards: parsed, modelUsed: model });
  } catch (error: any) {
    console.error('Flashcards generation error:', error);
    res.status(500).json({ error: error.message || 'Failed to generate flashcards due to server traffic.' });
  }
});

// Career Roadmap Generator
app.post('/api/jarvis/generate-roadmap', async (req, res) => {
  try {
    const { roleTitle, currentLevel, timeframe = '6 months', language = 'English', preferredModel } = req.body;

    const prompt = `Generate a comprehensive career roadmap to become a "${roleTitle}".
Current Student Level: ${currentLevel || 'Beginner'}.
Target Timeframe: ${timeframe}.
Language: ${language}.
Include overview, prerequisites, structured milestones/steps with project ideas, top industry certifications, and technical interview preparation tips.`;

    const schema = {
      type: Type.OBJECT,
      properties: {
        roleTitle: { type: Type.STRING },
        overview: { type: Type.STRING },
        prerequisites: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
        },
        steps: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              duration: { type: Type.STRING },
              description: { type: Type.STRING },
              keyTopics: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              practiceProject: { type: Type.STRING },
              resources: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
            },
            required: ['title', 'duration', 'description', 'keyTopics', 'practiceProject'],
          },
        },
        certifications: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
        },
        interviewTips: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
        },
      },
      required: ['roleTitle', 'overview', 'steps', 'certifications', 'interviewTips'],
    };

    const { text, model } = await generateJsonWithFallback(
      prompt,
      'You are Student_JARVIS career advisor. Provide realistic, inspiring, actionable industry roadmaps for students.',
      schema,
      preferredModel
    );

    const parsed = JSON.parse(text?.trim() || '{}');
    res.json({ roadmap: parsed, modelUsed: model });
  } catch (error: any) {
    console.error('Roadmap generation error:', error);
    res.status(500).json({ error: error.message || 'Failed to generate roadmap due to server traffic.' });
  }
});

// Vite middleware & static serving
async function start() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`🎓 Student_JARVIS Server is running on port ${PORT}`);
  });
}

start();
