import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  ActivityItem,
  ChatMessage,
  ChatSession,
  NoteFormat,
  ScreenId,
  StudyNoteSet,
  SummaryRecord,
  UserSettings,
} from '../types';
import {
  DEFAULT_SETTINGS,
  INITIAL_CHAT_SESSIONS,
  INITIAL_STUDY_NOTES,
  INITIAL_SUMMARIES,
} from '../data/seedData';

const STORAGE_KEYS = {
  SETTINGS: 'ai_smart_assistant_settings_v1',
  CHATS: 'ai_smart_assistant_chats_v1',
  NOTES: 'ai_smart_assistant_notes_v1',
  SUMMARIES: 'ai_smart_assistant_summaries_v1',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function formatNowTime(): string {
  return new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}

function countWords(text: string): number {
  const trimmed = text.trim();
  return trimmed ? trimmed.split(/\s+/).length : 0;
}

interface AssistantContextValue {
  activeScreen: ScreenId;
  navigateTo: (screen: ScreenId) => void;
  settings: UserSettings;
  updateSettings: (patch: Partial<UserSettings>) => void;

  // Chat
  chatSessions: ChatSession[];
  activeChatId: string;
  activeChat: ChatSession | null;
  chatLoading: boolean;
  chatError: string | null;
  clearChatError: () => void;
  selectChatSession: (id: string) => void;
  createNewChat: () => void;
  sendChatMessage: (text: string) => Promise<void>;

  // Study Notes
  studyNotes: StudyNoteSet[];
  activeNoteId: string;
  activeNote: StudyNoteSet | null;
  notesLoading: boolean;
  notesError: string | null;
  clearNotesError: () => void;
  selectStudyNote: (id: string) => void;
  generateStudyNotes: (topic: string, format: NoteFormat) => Promise<void>;
  saveResponseToNotes: (topicTitle: string, sourceSnippet: string) => void;

  // Summarizer
  summaries: SummaryRecord[];
  activeSummaryId: string;
  activeSummary: SummaryRecord | null;
  summaryLoading: boolean;
  summaryError: string | null;
  clearSummaryError: () => void;
  selectSummary: (id: string) => void;
  summarizeText: (sourceText: string) => Promise<void>;

  // Home / Activity
  recentActivities: ActivityItem[];
  openActivity: (item: ActivityItem) => void;
  clearAllHistory: () => void;
}

const AssistantContext = createContext<AssistantContextValue | null>(null);

async function parseJsonResponse(res: Response) {
  const raw = await res.text();
  try {
    return JSON.parse(raw);
  } catch {
    return { error: res.ok ? 'Invalid response from server.' : `Server error (${res.status}).` };
  }
}

export function AssistantProvider({ children }: { children: React.ReactNode }) {
  const [activeScreen, setActiveScreen] = useState<ScreenId>('home');
  const [settings, setSettings] = useState<UserSettings>(() => {
    const stored = readStorage<UserSettings>(STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS);
    const shouldMigrateName = stored.name === 'Maya Lin' || stored.name === 'Sudhangsu';
    const shouldMigrateEmail =
      stored.email === 'maya.lin@studio.io' || stored.email === 'sudhangsu@studio.io';
    return {
      ...stored,
      name: shouldMigrateName ? DEFAULT_SETTINGS.name : stored.name,
      email: shouldMigrateEmail ? DEFAULT_SETTINGS.email : stored.email,
    };
  });

  const [chatSessions, setChatSessions] = useState<ChatSession[]>(() => {
    const savedSettings = readStorage<UserSettings>(STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS);
    if (!savedSettings.localHistoryOnly) return INITIAL_CHAT_SESSIONS;
    return readStorage<ChatSession[]>(STORAGE_KEYS.CHATS, INITIAL_CHAT_SESSIONS);
  });

  const [activeChatId, setActiveChatId] = useState<string>(() => {
    const savedSettings = readStorage<UserSettings>(STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS);
    const sessions = savedSettings.localHistoryOnly
      ? readStorage<ChatSession[]>(STORAGE_KEYS.CHATS, INITIAL_CHAT_SESSIONS)
      : INITIAL_CHAT_SESSIONS;
    return sessions[0]?.id ?? '';
  });

  const [studyNotes, setStudyNotes] = useState<StudyNoteSet[]>(() => {
    const savedSettings = readStorage<UserSettings>(STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS);
    if (!savedSettings.localHistoryOnly) return INITIAL_STUDY_NOTES;
    return readStorage<StudyNoteSet[]>(STORAGE_KEYS.NOTES, INITIAL_STUDY_NOTES);
  });

  const [activeNoteId, setActiveNoteId] = useState<string>(() => {
    const savedSettings = readStorage<UserSettings>(STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS);
    const notes = savedSettings.localHistoryOnly
      ? readStorage<StudyNoteSet[]>(STORAGE_KEYS.NOTES, INITIAL_STUDY_NOTES)
      : INITIAL_STUDY_NOTES;
    return notes[0]?.id ?? '';
  });

  const [summaries, setSummaries] = useState<SummaryRecord[]>(() => {
    const savedSettings = readStorage<UserSettings>(STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS);
    if (!savedSettings.localHistoryOnly) return INITIAL_SUMMARIES;
    return readStorage<SummaryRecord[]>(STORAGE_KEYS.SUMMARIES, INITIAL_SUMMARIES);
  });

  const [activeSummaryId, setActiveSummaryId] = useState<string>(() => {
    const savedSettings = readStorage<UserSettings>(STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS);
    const sums = savedSettings.localHistoryOnly
      ? readStorage<SummaryRecord[]>(STORAGE_KEYS.SUMMARIES, INITIAL_SUMMARIES)
      : INITIAL_SUMMARIES;
    return sums[0]?.id ?? '';
  });

  const [chatLoading, setChatLoading] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);
  const [notesLoading, setNotesLoading] = useState(false);
  const [notesError, setNotesError] = useState<string | null>(null);
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [summaryError, setSummaryError] = useState<string | null>(null);

  // Sync theme and accent to documentElement
  useEffect(() => {
    const root = document.documentElement;
    if (settings.darkTheme) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    root.setAttribute('data-accent', settings.accentColor);
  }, [settings.darkTheme, settings.accentColor]);

  // Persist settings
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
    } catch {
      // ignore quota errors
    }
  }, [settings]);

  // Persist history when localHistoryOnly is enabled
  useEffect(() => {
    try {
      if (settings.localHistoryOnly) {
        localStorage.setItem(STORAGE_KEYS.CHATS, JSON.stringify(chatSessions));
        localStorage.setItem(STORAGE_KEYS.NOTES, JSON.stringify(studyNotes));
        localStorage.setItem(STORAGE_KEYS.SUMMARIES, JSON.stringify(summaries));
      } else {
        localStorage.removeItem(STORAGE_KEYS.CHATS);
        localStorage.removeItem(STORAGE_KEYS.NOTES);
        localStorage.removeItem(STORAGE_KEYS.SUMMARIES);
      }
    } catch {
      // ignore quota errors
    }
  }, [chatSessions, studyNotes, summaries, settings.localHistoryOnly]);

  const navigateTo = (screen: ScreenId) => {
    setActiveScreen(screen);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const updateSettings = (patch: Partial<UserSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  };

  const activeChat = useMemo(
    () => chatSessions.find((s) => s.id === activeChatId) ?? chatSessions[0] ?? null,
    [chatSessions, activeChatId]
  );

  const activeNote = useMemo(
    () => studyNotes.find((n) => n.id === activeNoteId) ?? studyNotes[0] ?? null,
    [studyNotes, activeNoteId]
  );

  const activeSummary = useMemo(
    () => summaries.find((s) => s.id === activeSummaryId) ?? summaries[0] ?? null,
    [summaries, activeSummaryId]
  );

  const selectChatSession = (id: string) => {
    setActiveChatId(id);
    setChatError(null);
  };

  const createNewChat = () => {
    const newId = `chat-${Date.now()}`;
    const freshSession: ChatSession = {
      id: newId,
      title: 'New Conversation',
      updatedLabel: 'Just now',
      createdAt: Date.now(),
      messages: [],
    };
    setChatSessions((prev) => [freshSession, ...prev]);
    setActiveChatId(newId);
    setChatError(null);
  };

  const sendChatMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || chatLoading) return;

    setChatError(null);
    let targetId = activeChat?.id;
    let existingMessages = activeChat?.messages ?? [];

    if (!targetId) {
      targetId = `chat-${Date.now()}`;
      const freshSession: ChatSession = {
        id: targetId,
        title: trimmed.slice(0, 42),
        updatedLabel: 'Just now',
        createdAt: Date.now(),
        messages: [],
      };
      setChatSessions((prev) => [freshSession, ...prev]);
      setActiveChatId(targetId);
      existingMessages = [];
    }

    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}-u`,
      role: 'user',
      text: trimmed,
      timestamp: `Today, ${formatNowTime()}`,
    };

    const nextMessages = [...existingMessages, userMsg];

    setChatSessions((prev) =>
      prev.map((session) => {
        if (session.id !== targetId) return session;
        const isFirstUser = session.messages.length === 0 || session.title === 'New Conversation';
        return {
          ...session,
          title: isFirstUser ? trimmed.slice(0, 46) : session.title,
          updatedLabel: 'Just now',
          createdAt: Date.now(),
          messages: nextMessages,
        };
      })
    );

    setChatLoading(true);
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: nextMessages.map((m) => ({
            role: m.role,
            text: [m.text, ...(m.bullets?.map((b) => `${b.label ?? ''} ${b.text}`) ?? []), m.closing]
              .filter(Boolean)
              .join(' '),
          })),
        }),
      });

      const data = await parseJsonResponse(res);
      if (!res.ok) {
        throw new Error(data.error || 'Could not generate a response.');
      }

      const aiMsg: ChatMessage = {
        id: `msg-${Date.now()}-a`,
        role: 'assistant',
        title: data.title || 'AI Response',
        text: data.intro || 'Here is a helpful overview based on your question.',
        bullets: Array.isArray(data.bullets) ? data.bullets : undefined,
        closing: data.closing || undefined,
        timestamp: 'Just now',
        icon: 'auto_awesome',
      };

      setChatSessions((prev) =>
        prev.map((session) =>
          session.id === targetId
            ? {
                ...session,
                updatedLabel: 'Just now',
                createdAt: Date.now(),
                messages: [...nextMessages, aiMsg],
              }
            : session
        )
      );
    } catch (err) {
      setChatError(err instanceof Error ? err.message : 'Unable to reach AI service.');
    } finally {
      setChatLoading(false);
    }
  };

  const generateStudyNotes = async (topic: string, format: NoteFormat) => {
    const cleanTopic = topic.trim();
    if (!cleanTopic || notesLoading) return;

    setNotesError(null);
    setNotesLoading(true);
    try {
      const res = await fetch('/api/study-notes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic: cleanTopic, format }),
      });

      const data = await parseJsonResponse(res);
      if (!res.ok) {
        throw new Error(data.error || 'Could not generate study notes.');
      }

      const newNote: StudyNoteSet = {
        id: `notes-${Date.now()}`,
        topic: cleanTopic,
        format,
        createdAt: Date.now(),
        updatedLabel: 'Just now',
        overview: data.overview,
        stages: data.stages,
        keyTerms: data.keyTerms,
        reviewQuestions: data.reviewQuestions,
      };

      setStudyNotes((prev) => [newNote, ...prev]);
      setActiveNoteId(newNote.id);
    } catch (err) {
      setNotesError(err instanceof Error ? err.message : 'Failed to generate study notes.');
    } finally {
      setNotesLoading(false);
    }
  };

  const saveResponseToNotes = (topicTitle: string, sourceSnippet: string) => {
    const cleanTopic = topicTitle.trim() || 'Saved AI Concept';
    navigateTo('notes');
    void generateStudyNotes(`${cleanTopic} (${sourceSnippet.slice(0, 90)})`, 'outline');
  };

  const summarizeText = async (sourceText: string) => {
    const cleanText = sourceText.trim();
    if (!cleanText || summaryLoading) return;

    setSummaryError(null);
    setSummaryLoading(true);
    try {
      const res = await fetch('/api/summarize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: cleanText }),
      });

      const data = await parseJsonResponse(res);
      if (!res.ok) {
        throw new Error(data.error || 'Could not summarize text.');
      }

      const inputWords = Math.max(1, countWords(cleanText));
      const summaryWords = countWords(
        `${data.tldr ?? ''} ${(data.takeaways ?? []).join(' ')}`
      );
      const rawReduction = Math.round(((inputWords - summaryWords) / inputWords) * 100);
      const reductionPercent = Math.max(15, Math.min(92, rawReduction));

      const record: SummaryRecord = {
        id: `summary-${Date.now()}`,
        title: data.title || 'Text Summary',
        sourceText: cleanText,
        wordCount: inputWords,
        reductionPercent,
        tldr: data.tldr || '',
        takeaways: Array.isArray(data.takeaways) ? data.takeaways : [],
        createdAt: Date.now(),
        updatedLabel: 'Just now',
      };

      setSummaries((prev) => [record, ...prev]);
      setActiveSummaryId(record.id);
    } catch (err) {
      setSummaryError(err instanceof Error ? err.message : 'Failed to summarize text.');
    } finally {
      setSummaryLoading(false);
    }
  };

  const recentActivities = useMemo<ActivityItem[]>(() => {
    const items: ActivityItem[] = [];

    for (const note of studyNotes) {
      items.push({
        id: `act-${note.id}`,
        type: 'notes',
        targetId: note.id,
        title: note.topic,
        subtitle: 'Study Notes · 4 sections',
        timeLabel: note.updatedLabel,
        timestamp: note.createdAt,
      });
    }

    for (const sum of summaries) {
      items.push({
        id: `act-${sum.id}`,
        type: 'summary',
        targetId: sum.id,
        title: sum.title,
        subtitle: `Summary · ${sum.reductionPercent}% shorter`,
        timeLabel: sum.updatedLabel,
        timestamp: sum.createdAt,
      });
    }

    for (const chat of chatSessions) {
      if (chat.messages.length === 0) continue;
      items.push({
        id: `act-${chat.id}`,
        type: 'chat',
        targetId: chat.id,
        title: chat.title,
        subtitle: `AI Chat · ${chat.messages.length} messages`,
        timeLabel: chat.updatedLabel,
        timestamp: chat.createdAt,
      });
    }

    return items.sort((a, b) => b.timestamp - a.timestamp);
  }, [studyNotes, summaries, chatSessions]);

  const openActivity = (item: ActivityItem) => {
    if (item.type === 'notes') {
      setActiveNoteId(item.targetId);
      navigateTo('notes');
    } else if (item.type === 'summary') {
      setActiveSummaryId(item.targetId);
      navigateTo('summarize');
    } else {
      setActiveChatId(item.targetId);
      navigateTo('chat');
    }
  };

  const clearAllHistory = () => {
    const freshId = `chat-${Date.now()}`;
    setChatSessions([
      {
        id: freshId,
        title: 'New Conversation',
        updatedLabel: 'Just now',
        createdAt: Date.now(),
        messages: [],
      },
    ]);
    setActiveChatId(freshId);
    setStudyNotes([]);
    setActiveNoteId('');
    setSummaries([]);
    setActiveSummaryId('');
    try {
      localStorage.removeItem(STORAGE_KEYS.CHATS);
      localStorage.removeItem(STORAGE_KEYS.NOTES);
      localStorage.removeItem(STORAGE_KEYS.SUMMARIES);
    } catch {
      // ignore
    }
  };

  return (
    <AssistantContext.Provider
      value={{
        activeScreen,
        navigateTo,
        settings,
        updateSettings,
        chatSessions,
        activeChatId,
        activeChat,
        chatLoading,
        chatError,
        clearChatError: () => setChatError(null),
        selectChatSession,
        createNewChat,
        sendChatMessage,
        studyNotes,
        activeNoteId,
        activeNote,
        notesLoading,
        notesError,
        clearNotesError: () => setNotesError(null),
        selectStudyNote: (id: string) => setActiveNoteId(id),
        generateStudyNotes,
        saveResponseToNotes,
        summaries,
        activeSummaryId,
        activeSummary,
        summaryLoading,
        summaryError,
        clearSummaryError: () => setSummaryError(null),
        selectSummary: (id: string) => setActiveSummaryId(id),
        summarizeText,
        recentActivities,
        openActivity,
        clearAllHistory,
      }}
    >
      {children}
    </AssistantContext.Provider>
  );
}

export function useAssistant(): AssistantContextValue {
  const ctx = useContext(AssistantContext);
  if (!ctx) throw new Error('useAssistant must be used inside AssistantProvider');
  return ctx;
}
