import { useState } from 'react';
import { MediaThumb } from '../components/MediaThumb';
import { useAssistant } from '../context/AssistantContext';
import { APP_LOGO_URL, USER_AVATAR_URL } from '../data/seedData';
import { ActivityItem } from '../types';

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

function getActivityMeta(type: ActivityItem['type']) {
  switch (type) {
    case 'notes':
      return {
        icon: 'menu_book',
        wrapClass: 'bg-secondary-container/25 text-secondary',
      };
    case 'summary':
      return {
        icon: 'summarize',
        wrapClass: 'bg-tertiary-container/30 text-tertiary',
      };
    case 'chat':
    default:
      return {
        icon: 'chat_bubble',
        wrapClass: 'bg-primary-container/25 text-primary',
      };
  }
}

export function HomeScreen() {
  const { navigateTo, settings, recentActivities, openActivity } = useAssistant();
  const [showAllActivity, setShowAllActivity] = useState(false);

  const firstName = settings.name.trim().split(/\s+/)[0] || 'there';
  const visibleActivities = showAllActivity
    ? recentActivities
    : recentActivities.slice(0, 3);

  return (
    <div className="flex flex-col flex-1">
      {/* Top App Header (Mobile primary header, hidden on desktop where sidebar shows branding) */}
      <header className="md:hidden px-page-margin pt-gutter-xl pb-gutter-md flex items-center justify-between gap-gutter-md">
        <div className="flex items-center gap-gutter-md min-w-0">
          <MediaThumb
            src={APP_LOGO_URL}
            alt="Jarvis logo"
            className="w-10 h-10 rounded-md object-cover border border-outline-variant/50 shrink-0"
            fallbackIcon="auto_awesome"
          />
          <div className="flex flex-col min-w-0">
            <span className="font-headline text-title-md text-on-surface leading-tight truncate">
              Jarvis
            </span>
            <span className="font-label text-label-sm text-tertiary truncate">
              Obsidian Core v2
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={() => navigateTo('settings')}
          aria-label="Account profile"
          className="w-11 h-11 rounded-full overflow-hidden border border-outline-variant/60 shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
        >
          <MediaThumb
            src={USER_AVATAR_URL}
            alt={`${settings.name} profile`}
            className="w-full h-full object-cover"
            fallbackIcon="person"
          />
        </button>
      </header>

      {/* Main Scrollable Content */}
      <main className="flex-1 px-page-margin md:px-gutter-xl md:pt-gutter-xl pb-24 md:pb-12 flex flex-col gap-section">
        {/* Welcome Message */}
        <section aria-labelledby="welcome-heading" className="flex flex-col gap-gutter-xs pt-gutter-xs">
          <h1
            id="welcome-heading"
            className="font-headline text-display-md-mobile md:text-display-md text-on-surface text-balance"
          >
            {getGreeting()}, {firstName}
          </h1>
          <p className="font-body text-body-md md:text-body-lg text-on-surface-variant text-pretty max-w-2xl">
            Choose a tool below to chat, build study notes, or condense long text.
          </p>
        </section>

        {/* Core AI Tools */}
        <section
          aria-label="AI Tools"
          className="flex flex-col gap-gutter-md md:grid md:grid-cols-3 md:items-stretch"
        >
          {/* AI Chat Assistant Card */}
          <button
            type="button"
            onClick={() => navigateTo('chat')}
            className="w-full text-left rounded-xl bg-surface-container p-gutter-lg border border-outline-variant/40 hover:bg-surface-container-high active:scale-[0.99] transition-all duration-150 flex items-center md:flex-col md:items-start md:justify-between gap-gutter-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
          >
            <div className="flex items-center md:w-full md:justify-between gap-gutter-lg shrink-0">
              <div className="w-12 h-12 rounded-lg bg-primary-container text-on-primary-container flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                  chat_bubble
                </span>
              </div>
              <span className="hidden md:inline-flex font-label text-label-sm px-gutter-sm py-0.5 rounded-full bg-primary-container/25 text-primary">
                Fast
              </span>
            </div>
            <div className="flex-1 min-w-0 flex flex-col gap-gutter-xs">
              <div className="flex items-center gap-gutter-sm">
                <h2 className="font-title text-title-md text-on-surface">AI Chat Assistant</h2>
                <span className="md:hidden font-label text-label-sm px-gutter-sm py-0.5 rounded-full bg-primary-container/25 text-primary">
                  Fast
                </span>
              </div>
              <p className="font-body text-body-sm text-on-surface-variant text-pretty">
                Ask questions, brainstorm ideas, or get step-by-step explanations.
              </p>
            </div>
            <span
              className="material-symbols-outlined text-on-surface-variant text-title-lg shrink-0 md:self-end"
              aria-hidden="true"
            >
              chevron_right
            </span>
          </button>

          {/* Study Notes Generator Card */}
          <button
            type="button"
            onClick={() => navigateTo('notes')}
            className="w-full text-left rounded-xl bg-surface-container p-gutter-lg border border-outline-variant/40 hover:bg-surface-container-high active:scale-[0.99] transition-all duration-150 flex items-center md:flex-col md:items-start md:justify-between gap-gutter-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
          >
            <div className="w-12 h-12 rounded-lg bg-secondary-container text-on-secondary-container flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                menu_book
              </span>
            </div>
            <div className="flex-1 min-w-0 flex flex-col gap-gutter-xs">
              <h2 className="font-title text-title-md text-on-surface">Study Notes Generator</h2>
              <p className="font-body text-body-sm text-on-surface-variant text-pretty">
                Turn any topic into organized outlines, key terms, and review questions.
              </p>
            </div>
            <span
              className="material-symbols-outlined text-on-surface-variant text-title-lg shrink-0 md:self-end"
              aria-hidden="true"
            >
              chevron_right
            </span>
          </button>

          {/* Text Summarizer Card */}
          <button
            type="button"
            onClick={() => navigateTo('summarize')}
            className="w-full text-left rounded-xl bg-surface-container p-gutter-lg border border-outline-variant/40 hover:bg-surface-container-high active:scale-[0.99] transition-all duration-150 flex items-center md:flex-col md:items-start md:justify-between gap-gutter-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
          >
            <div className="w-12 h-12 rounded-lg bg-tertiary-container text-on-tertiary-container flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                summarize
              </span>
            </div>
            <div className="flex-1 min-w-0 flex flex-col gap-gutter-xs">
              <h2 className="font-title text-title-md text-on-surface">Text Summarizer</h2>
              <p className="font-body text-body-sm text-on-surface-variant text-pretty">
                Paste articles or long documents to extract clear key takeaways.
              </p>
            </div>
            <span
              className="material-symbols-outlined text-on-surface-variant text-title-lg shrink-0 md:self-end"
              aria-hidden="true"
            >
              chevron_right
            </span>
          </button>
        </section>

        {/* Recent Activity Section */}
        <section aria-labelledby="recent-heading" className="flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between gap-gutter-md">
            <h2 id="recent-heading" className="font-headline text-title-lg text-on-surface">
              Recent Activity
            </h2>
            {recentActivities.length > 3 && (
              <button
                type="button"
                onClick={() => setShowAllActivity((prev) => !prev)}
                className="font-label text-label-md text-primary hover:underline min-h-[40px] px-gutter-sm flex items-center focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary rounded-md"
              >
                {showAllActivity ? 'Show less' : 'View all'}
              </button>
            )}
            {recentActivities.length <= 3 && recentActivities.length > 0 && (
              <button
                type="button"
                onClick={() => navigateTo('chat')}
                className="font-label text-label-md text-primary hover:underline min-h-[40px] px-gutter-sm flex items-center focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary rounded-md"
              >
                View all
              </button>
            )}
          </div>

          {visibleActivities.length === 0 ? (
            <div className="rounded-xl bg-surface-container-low p-gutter-xl border border-outline-variant/30 text-center flex flex-col items-center gap-gutter-sm">
              <span
                className="material-symbols-outlined text-headline-lg text-outline"
                aria-hidden="true"
              >
                history
              </span>
              <p className="font-body text-body-md text-on-surface-variant">
                No recent activity yet. Start a chat, build study notes, or summarize an article.
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-gutter-sm">
              {visibleActivities.map((item) => {
                const meta = getActivityMeta(item.type);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => openActivity(item)}
                    className="w-full text-left rounded-lg bg-surface-container-low p-gutter-md border border-outline-variant/30 hover:bg-surface-container transition-colors duration-150 flex items-center justify-between gap-gutter-md min-h-[60px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
                  >
                    <div className="flex items-center gap-gutter-md min-w-0">
                      <div
                        className={`w-9 h-9 rounded-md flex items-center justify-center shrink-0 ${meta.wrapClass}`}
                      >
                        <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                          {meta.icon}
                        </span>
                      </div>
                      <div className="min-w-0 flex flex-col">
                        <span className="font-label text-label-lg text-on-surface truncate">
                          {item.title}
                        </span>
                        <span className="font-body text-body-sm text-on-surface-variant truncate">
                          {item.subtitle}
                        </span>
                      </div>
                    </div>
                    <span className="font-mono text-mono-sm text-outline tabular-nums shrink-0">
                      {item.timeLabel}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
