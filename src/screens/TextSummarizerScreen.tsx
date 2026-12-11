import React, { useEffect, useState } from 'react';
import { useAssistant } from '../context/AssistantContext';
import { INITIAL_SUMMARY_TEXT } from '../data/seedData';

function countWords(value: string): number {
  const trimmed = value.trim();
  return trimmed ? trimmed.split(/\s+/).length : 0;
}

export function TextSummarizerScreen() {
  const {
    activeSummary,
    summaryLoading,
    summaryError,
    clearSummaryError,
    summarizeText,
    saveResponseToNotes,
  } = useAssistant();

  const [sourceText, setSourceText] = useState(
    activeSummary?.sourceText ?? INITIAL_SUMMARY_TEXT
  );
  const [copiedSummary, setCopiedSummary] = useState(false);

  useEffect(() => {
    if (activeSummary) {
      setSourceText(activeSummary.sourceText);
    }
  }, [activeSummary?.id]);

  const wordCount = countWords(sourceText);

  const handleSummarize = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sourceText.trim() || summaryLoading) return;
    await summarizeText(sourceText);
  };

  const handleCopySummary = async () => {
    if (!activeSummary) return;
    const text = [
      `TL;DR: ${activeSummary.tldr}`,
      '',
      'Key Takeaways:',
      ...(activeSummary.takeaways ?? []).map((t) => `• ${t}`),
    ].join('\n');

    try {
      await navigator.clipboard.writeText(text);
      setCopiedSummary(true);
      window.setTimeout(() => setCopiedSummary(false), 2000);
    } catch {
      // clipboard blocked fallback
    }
  };

  return (
    <div className="flex flex-col flex-1">
      {/* Top Header */}
      <header className="sticky top-0 z-20 bg-surface/95 backdrop-blur-md border-b border-outline-variant/40 px-page-margin md:px-gutter-xl py-gutter-md flex items-center justify-between gap-gutter-md">
        <div className="flex items-center gap-gutter-md min-w-0">
          <div className="w-9 h-9 rounded-md bg-tertiary-container text-on-tertiary-container flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              summarize
            </span>
          </div>
          <div className="flex flex-col min-w-0">
            <h1 className="font-headline text-title-md text-on-surface leading-tight truncate">
              Text Summarizer
            </h1>
            <span className="font-label text-label-sm text-on-surface-variant truncate">
              Condense articles &amp; docs
            </span>
          </div>
        </div>
        <span className="font-mono text-mono-sm px-gutter-md py-gutter-xs rounded-full bg-surface-container-high text-tertiary tabular-nums shrink-0">
          {wordCount} words
        </span>
      </header>

      {/* Main Content */}
      <main className="flex-1 px-page-margin md:px-gutter-xl pt-gutter-lg pb-24 md:pb-12 flex flex-col gap-section">
        {/* Large Text Input Area */}
        <form
          onSubmit={handleSummarize}
          aria-label="Source text input"
          className="rounded-xl bg-surface-container p-gutter-lg border border-outline-variant/40 flex flex-col gap-gutter-md"
        >
          <div className="flex items-center justify-between gap-gutter-sm">
            <label htmlFor="source-textarea" className="font-label text-label-md text-on-surface">
              Source Text
            </label>
            <button
              type="button"
              onClick={() => setSourceText('')}
              className="font-label text-label-md text-on-surface-variant hover:text-on-surface transition-colors duration-150 min-h-[32px] px-gutter-xs"
            >
              Clear
            </button>
          </div>

          <textarea
            id="source-textarea"
            rows={6}
            value={sourceText}
            onChange={(e) => setSourceText(e.target.value)}
            placeholder="Paste an article, email, or meeting transcript here..."
            className="w-full rounded-md bg-surface-container-lowest border border-outline-variant/60 p-gutter-md text-body-md text-on-surface placeholder:text-outline focus:border-primary focus:ring-1 focus:ring-primary outline-none resize-none transition-colors duration-150"
          />

          <button
            type="submit"
            disabled={summaryLoading || wordCount < 3}
            className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-xl py-gutter-md rounded-full bg-secondary-container text-on-secondary-container font-label text-label-lg hover:opacity-90 disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-secondary active:scale-[0.99] transition-all duration-150 min-h-[48px]"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              auto_awesome
            </span>
            <span>{summaryLoading ? 'Summarizing...' : 'Summarize Text'}</span>
          </button>
        </form>

        {summaryError && (
          <div
            role="alert"
            className="rounded-xl bg-error-container/40 border border-error/40 p-gutter-md flex items-center justify-between gap-gutter-md"
          >
            <div className="flex items-center gap-gutter-sm min-w-0">
              <span className="material-symbols-outlined text-error text-title-md shrink-0" aria-hidden="true">
                error
              </span>
              <p className="font-body text-body-sm text-error">{summaryError}</p>
            </div>
            <button
              type="button"
              onClick={clearSummaryError}
              className="font-label text-label-md text-error hover:underline shrink-0"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Summary Output Section */}
        <section aria-labelledby="summary-heading" className="flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between gap-gutter-md">
            <h2 id="summary-heading" className="font-headline text-title-lg text-on-surface">
              Summary Output
            </h2>
            {activeSummary && (
              <span className="font-label text-label-sm px-gutter-md py-gutter-xs rounded-full bg-primary-container/25 text-primary tabular-nums shrink-0">
                {activeSummary.reductionPercent}% shorter
              </span>
            )}
          </div>

          {summaryLoading ? (
            <div className="rounded-xl bg-surface-container p-gutter-lg border border-outline-variant/40 flex flex-col gap-gutter-md animate-pulse">
              <div className="h-16 w-full rounded-lg bg-surface-container-high" />
              <div className="h-4 w-1/3 rounded bg-surface-container-high" />
              <div className="h-4 w-full rounded bg-surface-container-high" />
              <div className="h-4 w-5/6 rounded bg-surface-container-high" />
            </div>
          ) : !activeSummary ? (
            <div className="rounded-xl bg-surface-container-low p-gutter-xl border border-outline-variant/30 text-center flex flex-col items-center gap-gutter-sm">
              <span className="material-symbols-outlined text-headline-lg text-outline" aria-hidden="true">
                summarize
              </span>
              <p className="font-body text-body-md text-on-surface-variant">
                Paste an article or notes above and tap Summarize Text to extract key takeaways.
              </p>
            </div>
          ) : (
            <article className="w-full rounded-xl bg-surface-container p-gutter-lg border border-outline-variant/40 flex flex-col gap-gutter-md">
              <div className="rounded-lg bg-surface-container-low p-gutter-md border border-outline-variant/30 flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-tertiary">TL;DR</span>
                <p className="font-body text-body-md text-on-surface text-pretty">
                  {activeSummary.tldr}
                </p>
              </div>

              <div className="flex flex-col gap-gutter-sm">
                <span className="font-label text-label-md text-on-surface">Key Takeaways</span>
                <ul className="flex flex-col gap-gutter-sm">
                  {(activeSummary.takeaways ?? []).map((item, idx) => (
                    <li key={idx} className="flex items-start gap-gutter-sm">
                      <span
                        className="material-symbols-outlined text-secondary text-title-md mt-0.5 shrink-0"
                        aria-hidden="true"
                      >
                        check_circle
                      </span>
                      <span className="font-body text-body-md text-on-surface-variant text-pretty">
                        {item}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <footer className="flex flex-wrap items-center gap-gutter-sm pt-gutter-xs">
                <button
                  type="button"
                  onClick={() => void handleCopySummary()}
                  className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-surface-container-high text-on-surface font-label text-label-md hover:bg-surface-container-highest transition-colors duration-150 min-h-[36px]"
                >
                  <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                    {copiedSummary ? 'check' : 'content_copy'}
                  </span>
                  <span>{copiedSummary ? 'Copied' : 'Copy Summary'}</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    saveResponseToNotes(activeSummary.title, activeSummary.tldr)
                  }
                  className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-secondary-container/30 text-secondary font-label text-label-md hover:bg-secondary-container/45 transition-colors duration-150 min-h-[36px]"
                >
                  <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                    menu_book
                  </span>
                  <span>Turn into Notes</span>
                </button>
              </footer>
            </article>
          )}
        </section>
      </main>
    </div>
  );
}
