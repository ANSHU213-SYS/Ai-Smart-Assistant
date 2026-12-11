import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const MODEL_NAME = 'gemini-4-hydrogen';
const FALLBACK_MODEL_NAME = 'gemini-3.5-flash-lite';

function getConfiguredApiKey(): string | null {
  const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return apiKey;
}

function getAiClient(apiKey: string): GoogleGenAI {
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function isTransientHighDemandError(error: unknown): boolean {
  const msg = error instanceof Error ? error.message : String(error ?? '');
  return (
    msg.includes('503') ||
    msg.includes('UNAVAILABLE') ||
    msg.includes('high demand') ||
    msg.includes('overloaded') ||
    msg.includes('500') ||
    msg.includes('INTERNAL')
  );
}

async function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function generateWithRetry(
  ai: GoogleGenAI,
  request: Omit<Parameters<GoogleGenAI['models']['generateContent']>[0], 'model'>
) {
  const modelsToTry = [MODEL_NAME, MODEL_NAME, FALLBACK_MODEL_NAME];
  const backoffMs = [700, 1500, 0];
  let lastError: unknown;

  for (let i = 0; i < modelsToTry.length; i++) {
    try {
      return await ai.models.generateContent({
        ...request,
        model: modelsToTry[i],
      });
    } catch (err) {
      lastError = err;
      if (!isTransientHighDemandError(err) || i === modelsToTry.length - 1) {
        throw err;
      }
      if (backoffMs[i] > 0) {
        await sleep(backoffMs[i]);
      }
    }
  }

  throw lastError;
}

function safeParseJson<T>(rawText: string | undefined, fallback: T): T {
  if (!rawText) return fallback;
  const cleaned = rawText
    .trim()
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  try {
    return JSON.parse(cleaned) as T;
  } catch {
    return fallback;
  }
}

function extractReadableErrorMessage(rawMessage: string): string {
  try {
    const parsed = JSON.parse(rawMessage);
    if (parsed?.error?.message) return String(parsed.error.message);
    if (parsed?.message) return String(parsed.message);
  } catch {
    // check if JSON object is embedded inside a prefix string
    const braceStart = rawMessage.indexOf('{');
    if (braceStart !== -1) {
      try {
        const parsed = JSON.parse(rawMessage.slice(braceStart));
        if (parsed?.error?.message) return String(parsed.error.message);
        if (parsed?.message) return String(parsed.message);
      } catch {
        // ignore
      }
    }
  }
  return rawMessage;
}

function handleApiError(res: Response, error: unknown) {
  const rawMessage =
    error instanceof Error ? error.message : 'An unexpected error occurred while contacting AI service.';
  const message = extractReadableErrorMessage(rawMessage);

  if (rawMessage.includes('API_KEY_INVALID') || rawMessage.includes('PERMISSION_DENIED')) {
    return res.status(401).json({
      error: 'Please check your Gemini API key in the Settings > Secrets panel.',
    });
  }
  if (rawMessage.includes('RESOURCE_EXHAUSTED') || rawMessage.includes('429')) {
    return res.status(429).json({
      error: 'Rate limit reached. Please wait a moment and try again.',
    });
  }
  if (isTransientHighDemandError(rawMessage)) {
    return res.status(503).json({
      error: 'The AI service is temporarily experiencing high demand. Please try again in a few seconds.',
    });
  }
  return res.status(500).json({ error: message });
}

async function createServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ status: 'ok', configured: Boolean(getConfiguredApiKey()) });
  });

  app.post('/api/chat', async (req: Request, res: Response) => {
    try {
      const apiKey = getConfiguredApiKey();
      if (!apiKey) {
        return res.status(503).json({
          error: 'Please select or add a Gemini API key in the Settings > Secrets panel.',
        });
      }

      const { messages } = req.body as {
        messages?: Array<{ role: 'user' | 'assistant'; text: string; title?: string }>;
      };

      if (!Array.isArray(messages) || messages.length === 0) {
        return res.status(400).json({ error: 'Messages array is required.' });
      }

      const ai = getAiClient(apiKey);

      const conversationHistory = messages
        .slice(-12)
        .map((m) => `${m.role === 'user' ? 'User' : 'Assistant'}: ${m.text}`)
        .join('\n\n');

      const response = await generateWithRetry(ai, {
        contents: `Continue this helpful conversation and respond to the user's latest message.\n\n${conversationHistory}`,
        config: {
          systemInstruction:
            'You are Jarvis, a clear, beginner-friendly, accurate AI assistant. Format every response as a clean structured card with a short 2-4 word title, a clear intro paragraph, optional concise bullet points with short bold labels when explaining steps or lists, and an optional short closing note. Avoid jargon unless explaining it simply.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: {
                type: Type.STRING,
                description: 'A short 2 to 4 word title summarizing the response card (e.g., "Simple Breakdown", "Key Takeaways").',
              },
              intro: {
                type: Type.STRING,
                description: 'Clear, friendly introductory or main answer paragraph.',
              },
              bullets: {
                type: Type.ARRAY,
                description: 'Optional list of key points or steps when helpful (0 to 5 items).',
                items: {
                  type: Type.OBJECT,
                  properties: {
                    label: {
                      type: Type.STRING,
                      description: 'Optional short bold lead-in label, e.g. "1. Guess" or "Tip".',
                    },
                    text: {
                      type: Type.STRING,
                      description: 'The concise explanation for this bullet point.',
                    },
                  },
                  required: ['text'],
                },
              },
              closing: {
                type: Type.STRING,
                description: 'Optional brief one-sentence wrap-up or practical example.',
              },
            },
            required: ['title', 'intro'],
          },
        },
      });

      const parsed = safeParseJson(response.text, {
        title: 'AI Response',
        intro: response.text?.trim() || 'Here is a helpful answer to your question.',
        bullets: [],
      });
      return res.json(parsed);
    } catch (error) {
      return handleApiError(res, error);
    }
  });

  app.post('/api/study-notes', async (req: Request, res: Response) => {
    try {
      const { topic, format } = req.body as {
        topic?: string;
        format?: 'outline' | 'key_terms' | 'exam_prep';
      };

      const cleanTopic = typeof topic === 'string' ? topic.trim() : '';
      if (!cleanTopic) {
        return res.status(400).json({ error: 'Please enter a study topic.' });
      }

      const mode = format || 'outline';
      const modeInstructions: Record<string, string> = {
        outline:
          'Focus on a clear, hierarchical topic outline with a crisp overview, 2-3 core stages or pillars, essential vocabulary, and 2 quick review questions.',
        key_terms:
          'Prioritize rich, beginner-friendly definitions and vocabulary mastery. Include 4-5 essential terms with crisp definitions, plus concise stages and review questions.',
        exam_prep:
          'Focus on high-yield exam preparation: common test concepts, distinctions between stages/processes, 3-4 realistic exam-style review questions with clear answers.',
      };

      const apiKey = getConfiguredApiKey();
      if (!apiKey) {
        return res.status(503).json({
          error: 'Please select or add a Gemini API key in the Settings > Secrets panel.',
        });
      }

      const ai = getAiClient(apiKey);
      const response = await generateWithRetry(ai, {
        contents: `Generate structured study notes for the topic: "${cleanTopic}". Mode: ${mode}.`,
        config: {
          systemInstruction: `You are an expert study coach creating clean, scannable mobile study notes. ${modeInstructions[mode] || modeInstructions.outline}`,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              overview: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING, description: 'Section title like "1. Core Overview"' },
                  tag: { type: Type.STRING, description: 'Short 1-word tag like "Summary"' },
                  summary: { type: Type.STRING, description: '2-3 sentence clear overview of the topic.' },
                },
                required: ['title', 'tag', 'summary'],
              },
              stages: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING, description: 'Section title like "2. Key Concepts"' },
                  tag: { type: Type.STRING, description: 'Short 1-word tag like "Process"' },
                  items: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        heading: { type: Type.STRING },
                        detail: { type: Type.STRING },
                      },
                      required: ['heading', 'detail'],
                    },
                  },
                },
                required: ['title', 'tag', 'items'],
              },
              keyTerms: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING, description: 'Section title like "3. Key Terms"' },
                  tag: { type: Type.STRING, description: 'Short 1-word tag like "Vocabulary"' },
                  terms: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        term: { type: Type.STRING },
                        definition: { type: Type.STRING },
                      },
                      required: ['term', 'definition'],
                    },
                  },
                },
                required: ['title', 'tag', 'terms'],
              },
              reviewQuestions: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING, description: 'Section title like "4. Review Questions"' },
                  tag: { type: Type.STRING, description: 'Short 1-word tag like "Practice"' },
                  questions: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        question: { type: Type.STRING },
                        answer: { type: Type.STRING },
                      },
                      required: ['question', 'answer'],
                    },
                  },
                },
                required: ['title', 'tag', 'questions'],
              },
            },
            required: ['overview', 'stages', 'keyTerms', 'reviewQuestions'],
          },
        },
      });

      const parsed = safeParseJson(response.text, {
        overview: { title: '1. Core Overview', tag: 'Summary', summary: response.text?.trim() || `Overview of ${cleanTopic}.` },
        stages: { title: '2. Key Concepts', tag: 'Process', items: [] },
        keyTerms: { title: '3. Key Terms', tag: 'Vocabulary', terms: [] },
        reviewQuestions: { title: '4. Review Questions', tag: 'Practice', questions: [] },
      });
      return res.json({
        overview: parsed.overview ?? { title: '1. Core Overview', tag: 'Summary', summary: '' },
        stages: {
          title: parsed.stages?.title ?? '2. Key Concepts',
          tag: parsed.stages?.tag ?? 'Process',
          items: Array.isArray(parsed.stages?.items) ? parsed.stages.items : [],
        },
        keyTerms: {
          title: parsed.keyTerms?.title ?? '3. Key Terms',
          tag: parsed.keyTerms?.tag ?? 'Vocabulary',
          terms: Array.isArray(parsed.keyTerms?.terms) ? parsed.keyTerms.terms : [],
        },
        reviewQuestions: {
          title: parsed.reviewQuestions?.title ?? '4. Review Questions',
          tag: parsed.reviewQuestions?.tag ?? 'Practice',
          questions: Array.isArray(parsed.reviewQuestions?.questions) ? parsed.reviewQuestions.questions : [],
        },
      });
    } catch (error) {
      return handleApiError(res, error);
    }
  });

  app.post('/api/summarize', async (req: Request, res: Response) => {
    try {
      const { text } = req.body as { text?: string };
      const cleanText = typeof text === 'string' ? text.trim() : '';

      if (!cleanText || cleanText.length < 15) {
        return res.status(400).json({ error: 'Please paste at least a sentence or two to summarize.' });
      }

      const apiKey = getConfiguredApiKey();
      if (!apiKey) {
        return res.status(503).json({
          error: 'Please select or add a Gemini API key in the Settings > Secrets panel.',
        });
      }

      const ai = getAiClient(apiKey);
      const response = await generateWithRetry(ai, {
        contents: `Summarize the following text concisely into a TL;DR and key takeaways:\n\n${cleanText}`,
        config: {
          systemInstruction:
            'You are a precision text summarizer. Produce a crisp 1-2 sentence TL;DR and 3-5 clear, non-redundant Key Takeaways that capture the core facts, metrics, and conclusions.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: {
                type: Type.STRING,
                description: 'A short 2-5 word title representing the summarized content.',
              },
              tldr: {
                type: Type.STRING,
                description: 'A crisp 1-2 sentence TL;DR summary.',
              },
              takeaways: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: '3 to 5 concise bullet point takeaways.',
              },
            },
            required: ['title', 'tldr', 'takeaways'],
          },
        },
      });

      const parsed = safeParseJson(response.text, {
        title: 'Text Summary',
        tldr: response.text?.trim() || '',
        takeaways: [],
      });
      return res.json({
        title: parsed.title || 'Text Summary',
        tldr: parsed.tldr || '',
        takeaways: Array.isArray(parsed.takeaways) ? parsed.takeaways : [],
      });
    } catch (error) {
      return handleApiError(res, error);
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const PORT = Number(process.env.PORT) || 3000;
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
