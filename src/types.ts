export type ScreenId = 'home' | 'chat' | 'notes' | 'summarize' | 'settings';

export type AccentColor = 'purple' | 'blue' | 'cyan';

export type NoteFormat = 'outline' | 'key_terms' | 'exam_prep';

export interface ChatBullet {
  label?: string;
  text: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  title?: string;
  bullets?: ChatBullet[];
  closing?: string;
  timestamp: string;
  icon?: 'auto_awesome' | 'lightbulb';
}

export interface ChatSession {
  id: string;
  title: string;
  updatedLabel: string;
  createdAt: number;
  messages: ChatMessage[];
}

export interface StudyNoteSet {
  id: string;
  topic: string;
  format: NoteFormat;
  createdAt: number;
  updatedLabel: string;
  overview: {
    title: string;
    tag: string;
    summary: string;
  };
  stages: {
    title: string;
    tag: string;
    items: Array<{ heading: string; detail: string }>;
  };
  keyTerms: {
    title: string;
    tag: string;
    terms: Array<{ term: string; definition: string }>;
  };
  reviewQuestions: {
    title: string;
    tag: string;
    questions: Array<{ question: string; answer: string }>;
  };
}

export interface SummaryRecord {
  id: string;
  title: string;
  sourceText: string;
  wordCount: number;
  reductionPercent: number;
  tldr: string;
  takeaways: string[];
  createdAt: number;
  updatedLabel: string;
}

export interface ActivityItem {
  id: string;
  type: 'notes' | 'summary' | 'chat';
  targetId: string;
  title: string;
  subtitle: string;
  timeLabel: string;
  timestamp: number;
}

export interface UserSettings {
  name: string;
  email: string;
  tier: string;
  darkTheme: boolean;
  accentColor: AccentColor;
  localHistoryOnly: boolean;
}
