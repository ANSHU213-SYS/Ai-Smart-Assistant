import React, { useEffect, useState } from 'react';
import { useAssistant } from '../context/AssistantContext';
import { NoteFormat } from '../types';

const FORMAT_OPTIONS: Array<{ id: NoteFormat; label: string }> = [
  { id: 'outline', label: 'Outline' },
  { id: 'key_terms', label: 'Key Terms' },
  { id: 'exam_prep', label: 'Exam Prep' },
];

export function StudyNotesScreen() {
  const {
    studyNotes,
    activeNote,
    notesLoading,
    notesError,
    clearNotesError,
    selectStudyNote,
    generateStudyNotes,
  } = useAssistant();

  const [topicInput, setTopicInput] = useState(
    activeNote?.topic ?? 'Photosynthesis & Light Reactions'
  );
  const [selectedFormat, setSelectedFormat] = useState<NoteFormat>(
    activeNote?.format ?? 'outline'
  );
  const [copiedAll, setCopiedAll] = useState(false);
  const [revealedAnswers, setRevealedAnswers] = useState<Record<number, boolean>>({});

  useEffect(() => {
    if (activeNote) {
      setTopicInput(activeNote.topic);
      setSelectedFormat(activeNote.format);
      setRevealedAnswers({});
    }
  }, [activeNote?.id]);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topicInput.trim() || notesLoading) return;
    await generateStudyNotes(topicInput, selectedFormat);
  };

  const handleCopyAll = async () => {
    if (!activeNote) return;
    const text = [
      `Study Notes: ${activeNote.topic}`,
      '',
      `${activeNote.overview?.title ?? '1. Core Overview'}`,
      activeNote.overview?.summary ?? '',
      '',
      `${activeNote.stages?.title ?? '2. Key Concepts'}`,
      ...(activeNote.stages?.items ?? []).map((item) => `• ${item.heading}: ${item.detail}`),
      '',
      `${activeNote.keyTerms?.title ?? '3. Key Terms'}`,
      ...(activeNote.keyTerms?.terms ?? []).map((t) => `• ${t.term}: ${t.definition}`),
      '',
      `${activeNote.reviewQuestions?.title ?? '4. Review Questions'}`,
      ...(activeNote.reviewQuestions?.questions ?? []).map(
        (q, i) => `Q${i + 1}: ${q.question}\nA: ${q.answer}`
      ),
    ].join('\n');

    try {
      await navigator.clipboard.writeText(text);
      setCopiedAll(true);
      window.setTimeout(() => setCopiedAll(false), 2000);
    } catch {
      // clipboard blocked fallback
    }
  };

  const toggleAnswer = (idx: number) => {
    setRevealedAnswers((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  return (
    <div className="flex flex-col flex-1">
      {/* Top Header */}
      <header className="sticky top-0 z-20 bg-surface/95 backdrop-blur-md border-b border-outline-variant/40 px-page-margin md:px-gutter-xl py-gutter-md flex items-center justify-between gap-gutter-md">
        <div className="flex items-center gap-gutter-md min-w-0">
          <div className="w-9 h-9 rounded-md bg-secondary-container text-on-secondary-container flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              menu_book
            </span>
          </div>
          <div className="flex flex-col min-w-0">
            <h1 className="font-headline text-title-md text-on-surface leading-tight truncate">
              Study Notes
            </h1>
            <span className="font-label text-label-sm text-on-surface-variant truncate">
              Structured topic outlines
            </span>
          </div>
        </div>
        <span className="font-label text-label-sm px-gutter-md py-gutter-xs rounded-full bg-surface-container-high text-secondary tabular-nums shrink-0">
          {activeNote ? '4 Sections' : '0 Sections'}
        </span>
      </header>

      {/* Main Content */}
      <main className="flex-1 px-page-margin md:px-gutter-xl pt-gutter-lg pb-24 md:pb-12 flex flex-col gap-section">
        {/* Topic Input & Generate Section */}
        <form
          onSubmit={handleGenerate}
          aria-label="Create study notes"
          className="rounded-xl bg-surface-container p-gutter-lg border border-outline-variant/40 flex flex-col gap-gutter-md"
        >
          <label className="w-full flex flex-col gap-gutter-sm">
            <span className="font-label text-label-md text-on-surface">Study Topic</span>
            <input
              type="text"
              value={topicInput}
              onChange={(e) => setTopicInput(e.target.value)}
              placeholder="Enter any subject or chapter..."
              aria-describedby="topic-hint"
              className="w-full rounded-md bg-surface-container-lowest border border-outline-variant/60 px-gutter-lg py-gutter-md text-body-md text-on-surface placeholder:text-outline focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-colors duration-150"
            />
            <span id="topic-hint" className="font-body text-body-sm text-on-surface-variant">
              Includes core concepts, definitions, and review questions.
            </span>
          </label>

          {/* Format Selector Chips */}
          <div className="flex flex-wrap items-center gap-gutter-sm" role="group" aria-label="Note format">
            {FORMAT_OPTIONS.map((opt) => {
              const isSelected = selectedFormat === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setSelectedFormat(opt.id)}
                  aria-pressed={isSelected}
                  className={`px-gutter-md py-gutter-xs rounded-full font-label text-label-md transition-colors duration-150 min-h-[36px] ${
                    isSelected
                      ? 'bg-primary-container/30 border border-primary/50 text-primary'
                      : 'bg-surface-container-high text-on-surface-variant hover:text-on-surface border border-transparent'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          {/* Generate Notes Button */}
          <button
            type="submit"
            disabled={notesLoading || !topicInput.trim()}
            className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-xl py-gutter-md rounded-full bg-primary-container text-on-primary-container font-label text-label-lg hover:bg-inverse-primary disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary active:scale-[0.99] transition-all duration-150 min-h-[48px]"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              auto_awesome
            </span>
            <span>{notesLoading ? 'Generating Notes...' : 'Generate Notes'}</span>
          </button>
        </form>

        {/* Saved Note Sets Selector (shown when user has multiple notes) */}
        {studyNotes.length > 1 && (
          <div className="flex items-center gap-gutter-sm overflow-x-auto pb-gutter-xs">
            {studyNotes.map((note) => {
              const active = note.id === activeNote?.id;
              return (
                <button
                  key={note.id}
                  type="button"
                  onClick={() => selectStudyNote(note.id)}
                  className={`px-gutter-md py-gutter-xs rounded-full font-label text-label-md whitespace-nowrap shrink-0 transition-colors min-h-[36px] ${
                    active
                      ? 'bg-secondary-container text-on-secondary-container'
                      : 'bg-surface-container text-on-surface-variant hover:text-on-surface border border-outline-variant/40'
                  }`}
                >
                  {note.topic}
                </button>
              );
            })}
          </div>
        )}

        {notesError && (
          <div
            role="alert"
            className="rounded-xl bg-error-container/40 border border-error/40 p-gutter-md flex items-center justify-between gap-gutter-md"
          >
            <div className="flex items-center gap-gutter-sm min-w-0">
              <span className="material-symbols-outlined text-error text-title-md shrink-0" aria-hidden="true">
                error
              </span>
              <p className="font-body text-body-sm text-error">{notesError}</p>
            </div>
            <button
              type="button"
              onClick={clearNotesError}
              className="font-label text-label-md text-error hover:underline shrink-0"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Organized Study Notes Output */}
        <section aria-labelledby="notes-output-heading" className="flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between gap-gutter-md">
            <h2
              id="notes-output-heading"
              className="font-headline text-title-lg text-on-surface truncate"
            >
              {activeNote ? `Notes: ${activeNote.topic}` : 'Organized Notes'}
            </h2>
            {activeNote && (
              <button
                type="button"
                onClick={() => void handleCopyAll()}
                className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-surface-container-high text-on-surface font-label text-label-md hover:bg-surface-container-highest transition-colors duration-150 shrink-0 min-h-[36px]"
              >
                <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                  {copiedAll ? 'check' : 'content_copy'}
                </span>
                <span>{copiedAll ? 'Copied' : 'Copy All'}</span>
              </button>
            )}
          </div>

          {notesLoading ? (
            <div className="flex flex-col gap-gutter-md animate-pulse">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="rounded-xl bg-surface-container p-gutter-lg border border-outline-variant/40 flex flex-col gap-gutter-sm"
                >
                  <div className="h-4 w-1/3 rounded bg-surface-container-high" />
                  <div className="h-3.5 w-full rounded bg-surface-container-high" />
                  <div className="h-3.5 w-4/5 rounded bg-surface-container-high" />
                </div>
              ))}
            </div>
          ) : !activeNote ? (
            <div className="rounded-xl bg-surface-container-low p-gutter-xl border border-outline-variant/30 text-center flex flex-col items-center gap-gutter-sm">
              <span className="material-symbols-outlined text-headline-lg text-outline" aria-hidden="true">
                menu_book
              </span>
              <p className="font-body text-body-md text-on-surface-variant">
                Enter any study topic above and tap Generate Notes to build an organized outline.
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-gutter-md">
              {/* Note Block 1: Overview */}
              <article className="w-full rounded-xl bg-surface-container p-gutter-lg border border-outline-variant/40 flex flex-col gap-gutter-sm">
                <header className="flex items-center justify-between gap-gutter-sm">
                  <h3 className="font-title text-title-md text-on-surface">
                    {activeNote.overview?.title ?? '1. Core Overview'}
                  </h3>
                  <span className="font-label text-label-sm text-tertiary">
                    {activeNote.overview?.tag ?? 'Summary'}
                  </span>
                </header>
                <p className="font-body text-body-md text-on-surface-variant text-pretty">
                  {activeNote.overview?.summary ?? ''}
                </p>
              </article>

              {/* Note Block 2: Stages / Concepts */}
              <article className="w-full rounded-xl bg-surface-container p-gutter-lg border border-outline-variant/40 flex flex-col gap-gutter-md">
                <header className="flex items-center justify-between gap-gutter-sm">
                  <h3 className="font-title text-title-md text-on-surface">
                    {activeNote.stages?.title ?? '2. Key Concepts'}
                  </h3>
                  <span className="font-label text-label-sm text-secondary">
                    {activeNote.stages?.tag ?? 'Process'}
                  </span>
                </header>
                <ul className="flex flex-col gap-gutter-sm">
                  {(activeNote.stages?.items ?? []).map((item, idx) => (
                    <li
                      key={idx}
                      className="rounded-md bg-surface-container-low p-gutter-md flex flex-col gap-gutter-xs"
                    >
                      <span
                        className={`font-label text-label-lg ${
                          idx % 2 === 0 ? 'text-primary' : 'text-secondary'
                        }`}
                      >
                        {item.heading}
                      </span>
                      <span className="font-body text-body-sm text-on-surface-variant">
                        {item.detail}
                      </span>
                    </li>
                  ))}
                </ul>
              </article>

              {/* Note Block 3: Key Vocabulary */}
              <article className="w-full rounded-xl bg-surface-container p-gutter-lg border border-outline-variant/40 flex flex-col gap-gutter-sm">
                <header className="flex items-center justify-between gap-gutter-sm">
                  <h3 className="font-title text-title-md text-on-surface">
                    {activeNote.keyTerms?.title ?? '3. Key Terms'}
                  </h3>
                  <span className="font-label text-label-sm text-primary">
                    {activeNote.keyTerms?.tag ?? 'Vocabulary'}
                  </span>
                </header>
                <div className="flex flex-col gap-gutter-xs">
                  {(activeNote.keyTerms?.terms ?? []).map((t, idx) => (
                    <p key={idx} className="font-body text-body-md text-on-surface-variant">
                      <strong className="text-on-surface font-semibold mr-1">{t.term}:</strong>
                      {t.definition}
                    </p>
                  ))}
                </div>
              </article>

              {/* Note Block 4: Review Questions */}
              <article className="w-full rounded-xl bg-surface-container p-gutter-lg border border-outline-variant/40 flex flex-col gap-gutter-md">
                <header className="flex items-center justify-between gap-gutter-sm">
                  <h3 className="font-title text-title-md text-on-surface">
                    {activeNote.reviewQuestions?.title ?? '4. Review Questions'}
                  </h3>
                  <span className="font-label text-label-sm text-tertiary">
                    {activeNote.reviewQuestions?.tag ?? 'Practice'}
                  </span>
                </header>
                <div className="flex flex-col gap-gutter-sm">
                  {(activeNote.reviewQuestions?.questions ?? []).map((q, idx) => {
                    const isOpen = !!revealedAnswers[idx];
                    return (
                      <div
                        key={idx}
                        className="rounded-md bg-surface-container-low p-gutter-md flex flex-col gap-gutter-sm"
                      >
                        <p className="font-body text-body-md text-on-surface font-medium">
                          {q.question}
                        </p>
                        {isOpen && (
                          <p className="font-body text-body-sm text-on-surface-variant pt-gutter-xs border-t border-outline-variant/25">
                            {q.answer}
                          </p>
                        )}
                        <button
                          type="button"
                          onClick={() => toggleAnswer(idx)}
                          className="self-start font-label text-label-md text-primary hover:underline"
                        >
                          {isOpen ? 'Hide Answer' : 'Reveal Answer'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </article>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
