import React, { useEffect, useRef, useState } from 'react';
import { useAssistant } from '../context/AssistantContext';
import { ChatMessage } from '../types';

const STARTER_PROMPTS = [
  'Explain quantum computing in simple terms',
  'Create a 30-minute daily study routine',
  'How do electric car batteries work?',
];

export function AIChatScreen() {
  const {
    chatSessions,
    activeChat,
    chatLoading,
    chatError,
    clearChatError,
    selectChatSession,
    createNewChat,
    sendChatMessage,
    saveResponseToNotes,
  } = useAssistant();

  const [historyOpen, setHistoryOpen] = useState(false);
  const [inputText, setInputText] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const feedEndRef = useRef<HTMLDivElement | null>(null);

  const messages = activeChat?.messages ?? [];

  useEffect(() => {
    feedEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, chatLoading]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = inputText.trim();
    if (!text || chatLoading) return;
    setInputText('');
    await sendChatMessage(text);
  };

  const handleCopyMessage = async (msg: ChatMessage) => {
    const parts = [
      msg.title ? `${msg.title}` : '',
      msg.text,
      ...(msg.bullets?.map((b) => `• ${b.label ? `${b.label} ` : ''}${b.text}`) ?? []),
      msg.closing ?? '',
    ].filter(Boolean);

    try {
      await navigator.clipboard.writeText(parts.join('\n'));
      setCopiedId(msg.id);
      window.setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // clipboard blocked fallback
    }
  };

  return (
    <div className="flex flex-col flex-1 min-h-[calc(100vh-4rem)] md:min-h-screen">
      {/* Top Header */}
      <header className="sticky top-0 z-20 bg-surface/95 backdrop-blur-md border-b border-outline-variant/40 px-page-margin md:px-gutter-xl py-gutter-md flex items-center justify-between gap-gutter-md">
        <div className="flex items-center gap-gutter-md min-w-0">
          <div className="w-9 h-9 rounded-md bg-primary-container text-on-primary-container flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              auto_awesome
            </span>
          </div>
          <div className="flex flex-col min-w-0">
            <h1 className="font-headline text-title-md text-on-surface leading-tight truncate">
              AI Chat
            </h1>
            <span className="font-label text-label-sm text-tertiary truncate">
              {chatLoading ? 'Jarvis • Thinking...' : 'Jarvis • Ready'}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-gutter-sm shrink-0">
          <button
            type="button"
            onClick={() => {
              createNewChat();
              setHistoryOpen(false);
            }}
            aria-label="New conversation"
            className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md h-10 rounded-full bg-surface-container-high text-on-surface hover:bg-surface-container-highest focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary transition-colors duration-150 whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              add
            </span>
            <span className="hidden sm:inline font-label text-label-md">New</span>
          </button>

          <button
            type="button"
            onClick={() => setHistoryOpen((prev) => !prev)}
            aria-label="Conversation history"
            aria-expanded={historyOpen}
            className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md h-10 rounded-full bg-surface-container-high text-on-surface hover:bg-surface-container-highest focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary transition-colors duration-150 whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              history
            </span>
            <span className="font-label text-label-md">History</span>
          </button>
        </div>
      </header>

      {/* Collapsible Conversation History Drawer */}
      {historyOpen && (
        <section
          aria-label="Recent conversations"
          className="bg-surface-container-low border-b border-outline-variant/40 px-page-margin md:px-gutter-xl py-gutter-md flex flex-col gap-gutter-sm"
        >
          <div className="flex items-center justify-between">
            <span className="font-label text-label-md text-on-surface-variant">
              Recent Conversations
            </span>
            <button
              type="button"
              onClick={() => setHistoryOpen(false)}
              aria-label="Close history"
              className="w-8 h-8 rounded-full flex items-center justify-center text-on-surface-variant hover:text-on-surface"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                close
              </span>
            </button>
          </div>
          <div className="flex flex-col gap-gutter-xs max-h-60 overflow-y-auto">
            {chatSessions.map((session) => {
              const isActive = session.id === activeChat?.id;
              return (
                <button
                  key={session.id}
                  type="button"
                  onClick={() => {
                    selectChatSession(session.id);
                    setHistoryOpen(false);
                  }}
                  className={`w-full text-left px-gutter-md py-gutter-sm rounded-md flex items-center justify-between gap-gutter-sm transition-colors duration-150 min-h-[42px] ${
                    isActive
                      ? 'bg-surface-container text-on-surface'
                      : 'hover:bg-surface-container text-on-surface-variant'
                  }`}
                >
                  <span className="font-body text-body-sm truncate">{session.title}</span>
                  <span
                    className={`font-mono text-mono-sm tabular-nums shrink-0 ${
                      isActive ? 'text-primary' : 'text-outline'
                    }`}
                  >
                    {isActive ? 'Active' : session.updatedLabel}
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Chat Message Interface */}
      <main className="flex-1 px-page-margin md:px-gutter-xl pt-gutter-lg pb-40 md:pb-8 flex flex-col gap-gutter-lg">
        {messages.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center py-gutter-xl gap-gutter-lg text-center">
            <div className="w-14 h-14 rounded-2xl bg-primary-container/20 text-primary flex items-center justify-center">
              <span className="material-symbols-outlined text-headline-lg" aria-hidden="true">
                auto_awesome
              </span>
            </div>
            <div className="flex flex-col gap-gutter-xs max-w-sm">
              <h2 className="font-headline text-headline-md text-on-surface">
                Ask anything to start
              </h2>
              <p className="font-body text-body-md text-on-surface-variant text-pretty">
                Get clear step-by-step explanations, brainstorm ideas, or turn answers directly into study notes.
              </p>
            </div>
            <div className="flex flex-col gap-gutter-sm w-full max-w-md">
              {STARTER_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => void sendChatMessage(prompt)}
                  className="w-full text-left rounded-xl bg-surface-container px-gutter-lg py-gutter-md border border-outline-variant/40 hover:bg-surface-container-high transition-colors flex items-center justify-between gap-gutter-sm min-h-[48px]"
                >
                  <span className="font-body text-body-md text-on-surface">{prompt}</span>
                  <span className="material-symbols-outlined text-primary text-title-md shrink-0" aria-hidden="true">
                    arrow_forward
                  </span>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <>
            {/* Timestamp Divider */}
            <div className="flex justify-center">
              <span className="font-mono text-mono-sm text-outline px-gutter-md py-gutter-xs rounded-full bg-surface-container-low tabular-nums">
                {messages[0]?.timestamp || 'Today'}
              </span>
            </div>

            {messages.map((msg) => {
              if (msg.role === 'user') {
                return (
                  <div key={msg.id} className="flex justify-end">
                    <div className="max-w-[82%] rounded-2xl rounded-br-sm bg-primary-container text-on-primary-container px-gutter-lg py-gutter-md">
                      <p className="font-body text-body-md text-pretty whitespace-pre-wrap">
                        {msg.text}
                      </p>
                    </div>
                  </div>
                );
              }

              const isCopied = copiedId === msg.id;
              return (
                <article
                  key={msg.id}
                  className="w-full rounded-xl bg-surface-container p-gutter-lg border border-outline-variant/40 flex flex-col gap-gutter-md"
                >
                  <header className="flex items-center justify-between gap-gutter-sm">
                    <div className="flex items-center gap-gutter-sm min-w-0">
                      <span
                        className={`material-symbols-outlined text-title-lg shrink-0 ${
                          msg.icon === 'lightbulb' ? 'text-secondary' : 'text-primary'
                        }`}
                        aria-hidden="true"
                      >
                        {msg.icon || 'auto_awesome'}
                      </span>
                      <h2 className="font-title text-title-md text-on-surface truncate">
                        {msg.title || 'AI Response'}
                      </h2>
                    </div>
                    <span className="font-label text-label-sm text-tertiary shrink-0">
                      AI Response
                    </span>
                  </header>

                  <div className="flex flex-col gap-gutter-sm">
                    <p className="font-body text-body-md text-on-surface text-pretty whitespace-pre-wrap">
                      {msg.text}
                    </p>
                    {msg.bullets && msg.bullets.length > 0 && (
                      <ul className="flex flex-col gap-gutter-sm text-body-md text-on-surface-variant">
                        {msg.bullets.map((b, idx) => (
                          <li key={idx} className="flex items-start gap-gutter-sm">
                            <span className="w-1.5 h-1.5 rounded-full bg-secondary mt-2 shrink-0" />
                            <span className="font-body text-body-md text-on-surface-variant text-pretty">
                              {b.label && (
                                <strong className="text-on-surface font-semibold mr-1">
                                  {b.label}
                                </strong>
                              )}
                              {b.text}
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                    {msg.closing && (
                      <p className="font-body text-body-md text-on-surface-variant text-pretty">
                        {msg.closing}
                      </p>
                    )}
                  </div>

                  <footer className="flex flex-wrap items-center gap-gutter-sm pt-gutter-xs">
                    <button
                      type="button"
                      onClick={() => void handleCopyMessage(msg)}
                      className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-surface-container-high text-on-surface font-label text-label-md hover:bg-surface-container-highest transition-colors duration-150 min-h-[36px]"
                    >
                      <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                        {isCopied ? 'check' : 'content_copy'}
                      </span>
                      <span>{isCopied ? 'Copied' : 'Copy'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        saveResponseToNotes(
                          activeChat?.title || msg.title || 'Study Topic',
                          msg.text
                        )
                      }
                      className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-secondary-container/30 text-secondary font-label text-label-md hover:bg-secondary-container/45 transition-colors duration-150 min-h-[36px]"
                    >
                      <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                        menu_book
                      </span>
                      <span>Save as Notes</span>
                    </button>
                  </footer>
                </article>
              );
            })}
          </>
        )}

        {chatLoading && (
          <article
            aria-label="Generating response"
            className="w-full rounded-xl bg-surface-container p-gutter-lg border border-outline-variant/40 flex flex-col gap-gutter-md animate-pulse"
          >
            <div className="flex items-center gap-gutter-sm">
              <span className="material-symbols-outlined text-primary text-title-lg" aria-hidden="true">
                auto_awesome
              </span>
              <span className="font-title text-title-md text-on-surface">
                Thinking...
              </span>
            </div>
            <div className="flex flex-col gap-gutter-xs">
              <div className="h-3.5 w-3/4 rounded bg-surface-container-high" />
              <div className="h-3.5 w-full rounded bg-surface-container-high" />
              <div className="h-3.5 w-2/3 rounded bg-surface-container-high" />
            </div>
          </article>
        )}

        {chatError && (
          <div
            role="alert"
            className="rounded-xl bg-error-container/40 border border-error/40 p-gutter-md flex items-center justify-between gap-gutter-md"
          >
            <div className="flex items-center gap-gutter-sm min-w-0">
              <span className="material-symbols-outlined text-error text-title-md shrink-0" aria-hidden="true">
                error
              </span>
              <p className="font-body text-body-sm text-error">{chatError}</p>
            </div>
            <button
              type="button"
              onClick={clearChatError}
              className="font-label text-label-md text-error hover:underline shrink-0"
            >
              Dismiss
            </button>
          </div>
        )}

        <div ref={feedEndRef} />
      </main>

      {/* Docked Chat Input Bar */}
      <div className="fixed bottom-16 md:sticky md:bottom-0 left-0 right-0 max-w-md md:max-w-none mx-auto z-20 bg-surface/95 backdrop-blur-md px-page-margin md:px-gutter-xl py-gutter-md border-t border-outline-variant/30">
        <form
          onSubmit={handleSubmit}
          className="flex items-center gap-gutter-sm bg-surface-container-lowest border border-outline-variant/60 rounded-full pl-gutter-lg pr-gutter-xs py-gutter-xs focus-within:border-primary transition-colors duration-150"
        >
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Message Jarvis..."
            aria-label="Message Jarvis"
            disabled={chatLoading}
            className="flex-1 bg-transparent border-none text-body-md text-on-surface placeholder:text-outline focus:ring-0 outline-none p-0 min-h-[40px]"
          />
          <button
            type="submit"
            disabled={chatLoading || !inputText.trim()}
            aria-label="Send message"
            className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-primary-container text-on-primary-container hover:bg-inverse-primary disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary active:scale-95 transition-all duration-150 shrink-0"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              arrow_upward
            </span>
          </button>
        </form>
      </div>
    </div>
  );
}
