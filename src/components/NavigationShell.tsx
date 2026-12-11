import React from 'react';
import { useAssistant } from '../context/AssistantContext';
import { APP_LOGO_URL, USER_AVATAR_URL } from '../data/seedData';
import { ScreenId } from '../types';
import { MediaThumb } from './MediaThumb';

interface NavItem {
  id: ScreenId;
  label: string;
  icon: string;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'home', label: 'Home', icon: 'home' },
  { id: 'chat', label: 'Chat', icon: 'chat_bubble' },
  { id: 'notes', label: 'Notes', icon: 'menu_book' },
  { id: 'summarize', label: 'Summarize', icon: 'summarize' },
  { id: 'settings', label: 'Settings', icon: 'settings' },
];

export function NavigationShell({ children }: { children: React.ReactNode }) {
  const { activeScreen, navigateTo, settings } = useAssistant();

  return (
    <div className="min-h-screen bg-surface-container-lowest text-on-surface font-body antialiased flex flex-col md:flex-row">
      {/* Desktop / Tablet Sidebar Navigation */}
      <aside
        aria-label="Desktop navigation"
        className="hidden md:flex md:w-64 lg:w-72 shrink-0 flex-col justify-between bg-surface border-r border-outline-variant/40 p-gutter-xl sticky top-0 h-screen"
      >
        <div className="flex flex-col gap-section">
          <button
            type="button"
            onClick={() => navigateTo('home')}
            className="flex items-center gap-gutter-md text-left rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
          >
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
          </button>

          <nav aria-label="Primary navigation" className="flex flex-col gap-gutter-xs">
            {NAV_ITEMS.map((item) => {
              const isActive = activeScreen === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigateTo(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`w-full min-h-[44px] px-gutter-md py-gutter-sm rounded-lg flex items-center gap-gutter-md transition-colors duration-150 whitespace-nowrap focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary ${
                    isActive
                      ? 'bg-primary-container/25 text-primary'
                      : 'text-on-surface-variant hover:bg-surface-container hover:text-on-surface'
                  }`}
                >
                  <span
                    className={`material-symbols-outlined text-title-lg ${
                      isActive ? 'material-symbols-filled' : ''
                    }`}
                    aria-hidden="true"
                  >
                    {item.icon}
                  </span>
                  <span className="font-label text-label-lg">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <button
          type="button"
          onClick={() => navigateTo('settings')}
          className="w-full p-gutter-md rounded-xl bg-surface-container border border-outline-variant/40 hover:bg-surface-container-high transition-colors duration-150 flex items-center gap-gutter-md text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
        >
          <MediaThumb
            src={USER_AVATAR_URL}
            alt={`${settings.name} profile`}
            className="w-10 h-10 rounded-full object-cover border border-outline-variant/60 shrink-0"
            fallbackIcon="person"
          />
          <div className="min-w-0 flex flex-col">
            <span className="font-label text-label-lg text-on-surface truncate">
              {settings.name}
            </span>
            <span className="font-body text-body-sm text-on-surface-variant truncate">
              {settings.email}
            </span>
          </div>
        </button>
      </aside>

      {/* Main App Surface */}
      <div className="flex-1 min-w-0 bg-surface text-on-surface flex flex-col w-full max-w-md md:max-w-none mx-auto relative">
        <div className="flex-1 w-full md:max-w-4xl md:mx-auto flex flex-col">
          {children}
        </div>

        {/* Mobile Bottom Navigation Bar (Stitch Shared Shell) */}
        <nav
          aria-label="Primary navigation"
          className="md:hidden fixed bottom-0 left-0 right-0 max-w-md mx-auto z-30 bg-surface-container-lowest border-t border-outline-variant/40 px-gutter-sm py-gutter-sm grid grid-cols-5 items-center"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeScreen === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigateTo(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`flex flex-col items-center justify-center gap-1 py-gutter-xs rounded-lg transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary ${
                  isActive
                    ? 'text-primary'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                <span
                  className={`px-gutter-md py-0.5 rounded-full flex items-center justify-center ${
                    isActive ? 'bg-primary-container/30' : ''
                  }`}
                >
                  <span
                    className={`material-symbols-outlined text-title-lg ${
                      isActive ? 'material-symbols-filled' : ''
                    }`}
                    aria-hidden="true"
                  >
                    {item.icon}
                  </span>
                </span>
                <span
                  className={`font-label text-label-sm whitespace-nowrap ${
                    isActive ? 'text-primary' : ''
                  }`}
                >
                  {item.label}
                </span>
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
