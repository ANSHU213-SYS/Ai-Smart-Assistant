import { ChatSession, StudyNoteSet, SummaryRecord, UserSettings } from '../types';

export const APP_LOGO_URL =
  'https://lh3.googleusercontent.com/aida/ALJJyrAEyi7kTxoixplJOdh6gQ3pDaiwSakePS0oOy-BHqvBvq-7ZjgwR2O7iSm253Mb5f0zkFZcgYbEAaJGjENxyO-NAB8RJiLm3XPuP0esM2sUTEyHpE9MLnw9KHql3uF53JAmx7gVEKAePiZi7VbtuLvQ_sXBZjLvHIJPLcpUH4d2_hp06xv2wVpHRzEWUun8fxIAHJVAUnwX6bvyflgnEZzoO0Hd5YjI-GPtVDWGkF-xbQ';

export const USER_AVATAR_URL = '/src/assets/images/jarvis_avatar_1796924136220.jpg';

export const DEFAULT_SETTINGS: UserSettings = {
  name: 'Jarvis',
  email: 'jarvis@studio.io',
  tier: 'Pro',
  darkTheme: true,
  accentColor: 'purple',
  localHistoryOnly: true,
};

export const INITIAL_CHAT_SESSIONS: ChatSession[] = [
  {
    id: 'chat-neural-networks',
    title: 'How neural networks learn',
    updatedLabel: 'Yesterday',
    createdAt: Date.now() - 86400000,
    messages: [
      {
        id: 'm1',
        role: 'user',
        text: 'Can you explain how neural networks learn in simple terms?',
        timestamp: 'Today, 9:04 AM',
      },
      {
        id: 'm2',
        role: 'assistant',
        title: 'Simple Breakdown',
        text: 'Think of a neural network like practicing free throws with a coach:',
        bullets: [
          { label: '1. Guess:', text: 'It looks at an example and makes a prediction.' },
          { label: '2. Measure:', text: 'It checks how far off the guess was from the right answer.' },
          { label: '3. Adjust:', text: 'It tweaks its internal weights slightly so the next guess is closer.' },
        ],
        timestamp: 'Today, 9:04 AM',
        icon: 'auto_awesome',
      },
      {
        id: 'm3',
        role: 'user',
        text: 'What is a real-world example I use every day?',
        timestamp: 'Today, 9:05 AM',
      },
      {
        id: 'm4',
        role: 'assistant',
        title: 'Everyday Example',
        text: "Your phone's camera uses a neural network to recognize faces and separate the subject from the background for Portrait Mode in real time.",
        timestamp: 'Today, 9:05 AM',
        icon: 'lightbulb',
      },
    ],
  },
  {
    id: 'chat-meal-prep',
    title: 'Weekly meal prep plan for beginners',
    updatedLabel: '2d ago',
    createdAt: Date.now() - 2 * 86400000,
    messages: [
      {
        id: 'mp1',
        role: 'user',
        text: 'Give me a simple 3-step Sunday meal prep plan for busy weekdays.',
        timestamp: '2d ago',
      },
      {
        id: 'mp2',
        role: 'assistant',
        title: '3-Step Meal Prep',
        text: 'Focus on mix-and-match components so you do not get bored eating the exact same meal five times:',
        bullets: [
          { label: '1. Roast Two Sheet Pans:', text: 'Bake seasoned chicken thighs or tofu alongside broccoli and sweet potatoes.' },
          { label: '2. Batch One Grain:', text: 'Cook a pot of brown rice or quinoa as an easy base for bowls.' },
          { label: '3. Prep Two Sauces:', text: 'Pair with pesto or tahini-lemon dressing right before serving.' },
        ],
        timestamp: '2d ago',
        icon: 'auto_awesome',
      },
    ],
  },
  {
    id: 'chat-python-async',
    title: 'Python async/await explained',
    updatedLabel: '4d ago',
    createdAt: Date.now() - 4 * 86400000,
    messages: [
      {
        id: 'py1',
        role: 'user',
        text: 'Why do we use async and await in Python?',
        timestamp: '4d ago',
      },
      {
        id: 'py2',
        role: 'assistant',
        title: 'Async Made Simple',
        text: 'Async lets your program pause a slow task (like waiting for an API response) and handle other work in the meantime:',
        bullets: [
          { label: 'async def:', text: 'Marks a function as a coroutine that can be paused and resumed.' },
          { label: 'await:', text: 'Tells Python to yield control back to the event loop until that operation finishes.' },
        ],
        timestamp: '4d ago',
        icon: 'auto_awesome',
      },
    ],
  },
];

export const INITIAL_STUDY_NOTES: StudyNoteSet[] = [
  {
    id: 'notes-photosynthesis',
    topic: 'Photosynthesis & Light Reactions',
    format: 'outline',
    createdAt: Date.now() - 18 * 60000,
    updatedLabel: '18m ago',
    overview: {
      title: '1. Core Overview',
      tag: 'Summary',
      summary:
        'Photosynthesis converts light energy into chemical energy (glucose) inside plant chloroplasts, releasing oxygen as a byproduct.',
    },
    stages: {
      title: '2. Two Key Stages',
      tag: 'Process',
      items: [
        {
          heading: 'Light-Dependent Reactions',
          detail: 'Occur in thylakoid membranes; split water molecules and produce ATP, NADPH, and O₂.',
        },
        {
          heading: 'Calvin Cycle (Light-Independent)',
          detail: 'Occurs in the stroma; uses ATP and NADPH to fix CO₂ into 3-carbon sugars.',
        },
      ],
    },
    keyTerms: {
      title: '3. Key Terms',
      tag: 'Vocabulary',
      terms: [
        {
          term: 'Chlorophyll',
          definition: 'Pigment that absorbs blue and red wavelengths.',
        },
        {
          term: 'Stomata',
          definition: 'Leaf pores regulating CO₂ intake and water vapor.',
        },
      ],
    },
    reviewQuestions: {
      title: '4. Review Questions',
      tag: 'Practice',
      questions: [
        {
          question: 'Where do light-dependent reactions take place inside the chloroplast?',
          answer: 'They take place across the thylakoid membranes, where chlorophyll captures light energy.',
        },
        {
          question: 'Which two energy-carrying molecules power the Calvin Cycle?',
          answer: 'ATP and NADPH produced during the light-dependent reactions power carbon fixation in the stroma.',
        },
      ],
    },
  },
];

export const INITIAL_SUMMARY_TEXT =
  'Mobile accessibility improves usability for everyone, not only people with permanent disabilities. High-contrast text, clear touch targets of at least 48dp, and predictable navigation reduce cognitive load in bright sunlight or while commuting. Our Q3 audit across 14 Android screens showed that simplifying bottom navigation and increasing body line-height cut task completion time by 24% among first-time users.';

export const INITIAL_SUMMARIES: SummaryRecord[] = [
  {
    id: 'summary-q3-accessibility',
    title: 'Q3 Mobile Accessibility Report',
    sourceText: INITIAL_SUMMARY_TEXT,
    wordCount: 62,
    reductionPercent: 72,
    tldr: 'Accessible mobile design speeds up tasks for all users—simplifying navigation and boosting contrast cut completion time by 24% in our Q3 audit.',
    takeaways: [
      'High contrast and 48dp touch targets help users in everyday environments.',
      'Predictable navigation lowers cognitive effort for beginners.',
      'Q3 audit across 14 screens measured a 24% faster task flow.',
    ],
    createdAt: Date.now() - 2 * 3600000,
    updatedLabel: '2h ago',
  },
];
