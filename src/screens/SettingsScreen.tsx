import React, { useState } from 'react';
import { MediaThumb } from '../components/MediaThumb';
import { useAssistant } from '../context/AssistantContext';
import { USER_AVATAR_URL } from '../data/seedData';
import { AccentColor } from '../types';

const ACCENT_OPTIONS: Array<{
  id: AccentColor;
  label: string;
  description: string;
  swatchClass: string;
}> = [
  {
    id: 'purple',
    label: 'Purple',
    description: 'Purple & Electric Blue',
    swatchClass: 'bg-[#7C3AED]',
  },
  {
    id: 'blue',
    label: 'Electric Blue',
    description: 'Electric Blue & Indigo',
    swatchClass: 'bg-[#0053DB]',
  },
  {
    id: 'cyan',
    label: 'Cyan',
    description: 'Cyan & Deep Slate',
    swatchClass: 'bg-[#006E95]',
  },
];

export function SettingsScreen() {
  const { settings, updateSettings, clearAllHistory } = useAssistant();
  const [editingProfile, setEditingProfile] = useState(false);
  const [draftName, setDraftName] = useState(settings.name);
  const [draftEmail, setDraftEmail] = useState(settings.email);
  const [confirmClear, setConfirmClear] = useState(false);
  const [clearedFeedback, setClearedFeedback] = useState(false);

  const activeAccentMeta =
    ACCENT_OPTIONS.find((a) => a.id === settings.accentColor) ?? ACCENT_OPTIONS[0];

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = draftName.trim() || settings.name;
    const cleanEmail = draftEmail.trim() || settings.email;
    updateSettings({ name: cleanName, email: cleanEmail });
    setEditingProfile(false);
  };

  const handleConfirmClear = () => {
    clearAllHistory();
    setConfirmClear(false);
    setClearedFeedback(true);
    window.setTimeout(() => setClearedFeedback(false), 3000);
  };

  return (
    <div className="flex flex-col flex-1">
      {/* Top Header */}
      <header className="sticky top-0 z-20 bg-surface/95 backdrop-blur-md border-b border-outline-variant/40 px-page-margin md:px-gutter-xl py-gutter-md flex items-center justify-between gap-gutter-md">
        <div className="flex items-center gap-gutter-md">
          <div className="w-9 h-9 rounded-md bg-surface-container-high text-primary flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              settings
            </span>
          </div>
          <h1 className="font-headline text-title-md text-on-surface leading-tight">Settings</h1>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 px-page-margin md:px-gutter-xl pt-gutter-lg pb-24 md:pb-12 flex flex-col gap-section">
        {/* User Profile Section */}
        <section
          aria-label="User profile"
          className="rounded-xl bg-surface-container p-gutter-lg border border-outline-variant/40 flex flex-col gap-gutter-md"
        >
          <div className="flex items-center gap-gutter-lg">
            <MediaThumb
              src={USER_AVATAR_URL}
              alt={`${settings.name} profile photo`}
              className="w-16 h-16 rounded-full object-cover border-2 border-primary shrink-0"
              fallbackIcon="person"
            />
            <div className="flex-1 min-w-0 flex flex-col gap-gutter-xs">
              <div className="flex items-center gap-gutter-sm">
                <h2 className="font-headline text-title-lg text-on-surface truncate">
                  {settings.name}
                </h2>
                <span className="font-label text-label-sm px-gutter-sm py-0.5 rounded-full bg-primary-container text-on-primary-container shrink-0">
                  {settings.tier}
                </span>
              </div>
              <span className="font-body text-body-sm text-on-surface-variant truncate">
                {settings.email}
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                setDraftName(settings.name);
                setDraftEmail(settings.email);
                setEditingProfile((prev) => !prev);
              }}
              aria-label={editingProfile ? 'Cancel editing profile' : 'Edit profile'}
              aria-expanded={editingProfile}
              className="w-11 h-11 rounded-full bg-surface-container-high text-on-surface-variant hover:text-on-surface flex items-center justify-center shrink-0 transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                {editingProfile ? 'close' : 'edit'}
              </span>
            </button>
          </div>

          {editingProfile && (
            <form
              onSubmit={handleSaveProfile}
              className="pt-gutter-md border-t border-outline-variant/30 flex flex-col gap-gutter-md"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-md text-on-surface-variant">
                    Display Name
                  </span>
                  <input
                    type="text"
                    value={draftName}
                    onChange={(e) => setDraftName(e.target.value)}
                    required
                    className="w-full rounded-md bg-surface-container-lowest border border-outline-variant/60 px-gutter-md py-gutter-sm text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary outline-none"
                  />
                </label>
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-md text-on-surface-variant">
                    Email Address
                  </span>
                  <input
                    type="email"
                    value={draftEmail}
                    onChange={(e) => setDraftEmail(e.target.value)}
                    required
                    className="w-full rounded-md bg-surface-container-lowest border border-outline-variant/60 px-gutter-md py-gutter-sm text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary outline-none"
                  />
                </label>
              </div>
              <div className="flex items-center justify-end gap-gutter-sm">
                <button
                  type="button"
                  onClick={() => setEditingProfile(false)}
                  className="px-gutter-lg py-gutter-sm rounded-full bg-surface-container-high text-on-surface font-label text-label-md hover:bg-surface-container-highest transition-colors min-h-[40px]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-gutter-lg py-gutter-sm rounded-full bg-primary-container text-on-primary-container font-label text-label-md hover:opacity-90 transition-opacity min-h-[40px]"
                >
                  Save Profile
                </button>
              </div>
            </form>
          )}
        </section>

        {/* Theme Settings */}
        <section aria-labelledby="theme-heading" className="flex flex-col gap-gutter-md">
          <h2 id="theme-heading" className="font-label text-label-md text-on-surface-variant px-gutter-xs">
            Theme Settings
          </h2>

          <div className="rounded-xl bg-surface-container border border-outline-variant/40 divide-y divide-outline-variant/30">
            {/* Dark Mode Toggle */}
            <div className="flex items-center justify-between gap-gutter-lg p-gutter-lg">
              <div className="flex items-center gap-gutter-md min-w-0">
                <span className="material-symbols-outlined text-primary text-title-lg shrink-0" aria-hidden="true">
                  dark_mode
                </span>
                <div className="flex flex-col">
                  <span className="font-label text-label-lg text-on-surface">Dark Theme</span>
                  <span id="dark-theme-desc" className="font-body text-body-sm text-on-surface-variant">
                    {settings.darkTheme
                      ? 'Deep navy & obsidian surfaces'
                      : 'Crisp light surfaces'}
                  </span>
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={settings.darkTheme}
                aria-label="Dark Theme"
                aria-describedby="dark-theme-desc"
                onClick={() => updateSettings({ darkTheme: !settings.darkTheme })}
                className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full p-1 transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary ${
                  settings.darkTheme
                    ? 'bg-primary-container'
                    : 'bg-surface-container-highest border border-outline-variant'
                }`}
              >
                <span
                  className={`inline-block h-5 w-5 rounded-full transition-transform duration-150 ${
                    settings.darkTheme
                      ? 'translate-x-5 bg-on-primary-container'
                      : 'translate-x-0 bg-on-surface-variant'
                  }`}
                />
              </button>
            </div>

            {/* Accent Color Picker Row */}
            <div className="p-gutter-lg flex items-center justify-between gap-gutter-md">
              <div className="flex items-center gap-gutter-md min-w-0">
                <span className="material-symbols-outlined text-secondary text-title-lg shrink-0" aria-hidden="true">
                  palette
                </span>
                <div className="flex flex-col">
                  <span className="font-label text-label-lg text-on-surface">Accent Color</span>
                  <span className="font-body text-body-sm text-on-surface-variant truncate">
                    {activeAccentMeta.description}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-gutter-sm shrink-0" role="group" aria-label="Accent color choices">
                {ACCENT_OPTIONS.map((opt) => {
                  const selected = settings.accentColor === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => updateSettings({ accentColor: opt.id })}
                      aria-label={`${opt.label} accent`}
                      aria-pressed={selected}
                      className="w-10 h-10 rounded-full flex items-center justify-center focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
                    >
                      <span
                        className={`w-6 h-6 rounded-full ${opt.swatchClass} transition-transform ${
                          selected
                            ? 'ring-2 ring-primary ring-offset-2 ring-offset-surface-container scale-105'
                            : 'opacity-80 hover:opacity-100'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* Privacy Settings */}
        <section aria-labelledby="privacy-heading" className="flex flex-col gap-gutter-md">
          <h2 id="privacy-heading" className="font-label text-label-md text-on-surface-variant px-gutter-xs">
            Privacy Settings
          </h2>

          <div className="rounded-xl bg-surface-container border border-outline-variant/40 divide-y divide-outline-variant/30">
            {/* Save History Toggle */}
            <div className="flex items-center justify-between gap-gutter-lg p-gutter-lg">
              <div className="flex items-center gap-gutter-md min-w-0">
                <span className="material-symbols-outlined text-tertiary text-title-lg shrink-0" aria-hidden="true">
                  shield
                </span>
                <div className="flex flex-col">
                  <span className="font-label text-label-lg text-on-surface">Local History Only</span>
                  <span id="local-history-desc" className="font-body text-body-sm text-on-surface-variant">
                    Keep prompts stored on this device
                  </span>
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={settings.localHistoryOnly}
                aria-label="Local History Only"
                aria-describedby="local-history-desc"
                onClick={() => updateSettings({ localHistoryOnly: !settings.localHistoryOnly })}
                className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full p-1 transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary ${
                  settings.localHistoryOnly
                    ? 'bg-primary-container'
                    : 'bg-surface-container-highest border border-outline-variant'
                }`}
              >
                <span
                  className={`inline-block h-5 w-5 rounded-full transition-transform duration-150 ${
                    settings.localHistoryOnly
                      ? 'translate-x-5 bg-on-primary-container'
                      : 'translate-x-0 bg-on-surface-variant'
                  }`}
                />
              </button>
            </div>

            {/* Clear History Action */}
            <div className="flex flex-col">
              <button
                type="button"
                onClick={() => setConfirmClear((prev) => !prev)}
                className="w-full p-gutter-lg flex items-center justify-between gap-gutter-md text-left hover:bg-surface-container-high transition-colors duration-150 rounded-b-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
              >
                <div className="flex items-center gap-gutter-md">
                  <span className="material-symbols-outlined text-error text-title-lg shrink-0" aria-hidden="true">
                    delete_outline
                  </span>
                  <div className="flex flex-col">
                    <span className="font-body text-body-md text-error font-medium">
                      Clear Conversation History
                    </span>
                    <span className="font-body text-body-sm text-on-surface-variant">
                      {clearedFeedback
                        ? 'All saved chats, notes, and summaries cleared'
                        : 'Remove saved chats and notes'}
                    </span>
                  </div>
                </div>
                <span className="material-symbols-outlined text-on-surface-variant text-title-md" aria-hidden="true">
                  {confirmClear ? 'expand_less' : 'chevron_right'}
                </span>
              </button>

              {confirmClear && (
                <div className="px-gutter-lg pb-gutter-lg pt-gutter-sm flex flex-wrap items-center justify-between gap-gutter-md bg-surface-container-low rounded-b-xl border-t border-outline-variant/20">
                  <span className="font-body text-body-sm text-on-surface-variant">
                    Clear all saved chats, notes, and summaries?
                  </span>
                  <div className="flex items-center gap-gutter-sm">
                    <button
                      type="button"
                      onClick={() => setConfirmClear(false)}
                      className="px-gutter-md py-gutter-xs rounded-full bg-surface-container-high text-on-surface font-label text-label-md min-h-[36px]"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={handleConfirmClear}
                      className="px-gutter-md py-gutter-xs rounded-full bg-error-container text-error font-label text-label-md min-h-[36px]"
                    >
                      Clear All
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* About Application */}
        <section aria-labelledby="about-heading" className="flex flex-col gap-gutter-md">
          <h2 id="about-heading" className="font-label text-label-md text-on-surface-variant px-gutter-xs">
            About Application
          </h2>

          <div className="rounded-xl bg-surface-container border border-outline-variant/40 divide-y divide-outline-variant/30">
            <div className="p-gutter-lg flex items-center justify-between gap-gutter-md">
              <div className="flex items-center gap-gutter-md">
                <span className="material-symbols-outlined text-on-surface-variant text-title-lg shrink-0" aria-hidden="true">
                  info
                </span>
                <span className="font-body text-body-md text-on-surface">App Version</span>
              </div>
              <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
                v2.4.0
              </span>
            </div>
            <div className="p-gutter-lg flex items-center justify-between gap-gutter-md">
              <div className="flex items-center gap-gutter-md">
                <span className="material-symbols-outlined text-on-surface-variant text-title-lg shrink-0" aria-hidden="true">
                  memory
                </span>
                <span className="font-body text-body-md text-on-surface">AI Engine</span>
              </div>
              <span className="font-label text-label-md text-tertiary">Obsidian Core v2</span>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
