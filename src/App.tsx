import React from 'react';
import { NavigationShell } from './components/NavigationShell';
import { AssistantProvider, useAssistant } from './context/AssistantContext';
import { AIChatScreen } from './screens/AIChatScreen';
import { HomeScreen } from './screens/HomeScreen';
import { SettingsScreen } from './screens/SettingsScreen';
import { StudyNotesScreen } from './screens/StudyNotesScreen';
import { TextSummarizerScreen } from './screens/TextSummarizerScreen';

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; message: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, message: error.message || 'Something went wrong.' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-surface text-on-surface flex items-center justify-center p-gutter-xl">
          <div className="max-w-md w-full rounded-xl bg-surface-container p-gutter-xl border border-outline-variant/40 flex flex-col gap-gutter-md text-center">
            <h1 className="font-headline text-headline-md text-on-surface">
              Unable to load view
            </h1>
            <p className="font-body text-body-md text-on-surface-variant">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-gutter-xl py-gutter-md rounded-full bg-primary-container text-on-primary-container font-label text-label-lg"
            >
              Reload App
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function ScreenRouter() {
  const { activeScreen } = useAssistant();

  return (
    <NavigationShell>
      {activeScreen === 'home' && <HomeScreen />}
      {activeScreen === 'chat' && <AIChatScreen />}
      {activeScreen === 'notes' && <StudyNotesScreen />}
      {activeScreen === 'summarize' && <TextSummarizerScreen />}
      {activeScreen === 'settings' && <SettingsScreen />}
    </NavigationShell>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AssistantProvider>
        <ScreenRouter />
      </AssistantProvider>
    </ErrorBoundary>
  );
}
