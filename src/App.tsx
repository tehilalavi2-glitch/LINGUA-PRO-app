/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import {
  Home,
  BookA,
  GraduationCap,
  Headphones,
  Mic,
  BookOpen,
  PenLine,
  FileCheck2,
  BarChart3,
  Settings,
  Menu,
  X,
} from 'lucide-react';
import type { LinguaDatabase, NavRoute, StudySession } from './types/lingua';
import { loadDatabase, saveDatabase } from './utils/storage';
import { getTodayKey, getTodayStats } from './utils/smartMemory';
import { HomeView } from './components/views/HomeView';
import { VocabularyView } from './components/views/VocabularyView';
import { GrammarView } from './components/views/GrammarView';
import { ListeningView } from './components/views/ListeningView';
import { SpeakingView } from './components/views/SpeakingView';
import { ReadingView } from './components/views/ReadingView';
import { WritingView } from './components/views/WritingView';
import { ExamsView } from './components/views/ExamsView';
import { ProgressView } from './components/views/ProgressView';
import { SettingsView } from './components/views/SettingsView';

const NAV_ITEMS: { id: NavRoute; label: string; shortLabel: string; Icon: typeof Home }[] = [
  { id: 'home', label: 'Home', shortLabel: 'Home', Icon: Home },
  { id: 'vocabulary', label: 'Vocabulary', shortLabel: 'Vocab', Icon: BookA },
  { id: 'grammar', label: 'Grammar', shortLabel: 'Grammar', Icon: GraduationCap },
  { id: 'listening', label: 'Listening', shortLabel: 'Listen', Icon: Headphones },
  { id: 'speaking', label: 'Speaking', shortLabel: 'Speak', Icon: Mic },
  { id: 'reading', label: 'Reading', shortLabel: 'Read', Icon: BookOpen },
  { id: 'writing', label: 'Writing', shortLabel: 'Write', Icon: PenLine },
  { id: 'exams', label: 'Exams', shortLabel: 'Exams', Icon: FileCheck2 },
  { id: 'progress', label: 'My Progress', shortLabel: 'Progress', Icon: BarChart3 },
  { id: 'settings', label: 'Settings', shortLabel: 'Settings', Icon: Settings },
];

export default function App() {
  const [db, setDb] = useState<LinguaDatabase>(() => loadDatabase());
  const [route, setRoute] = useState<NavRoute>('home');
  const [targetId, setTargetId] = useState<string | undefined>(undefined);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    saveDatabase(db);
  }, [db]);

  useEffect(() => {
    const scale = db.settings.textSize === 'compact' ? '0.92' : db.settings.textSize === 'large' ? '1.12' : '1';
    document.documentElement.style.setProperty('--app-font-scale', scale);
  }, [db.settings.textSize]);

  const updateDb = (updater: (prev: LinguaDatabase) => LinguaDatabase) => {
    setDb((prev) => updater(prev));
  };

  const replaceDb = (next: LinguaDatabase) => {
    setDb(next);
  };

  const logSession = (module: NavRoute, title: string, itemsCompleted: number, durationSeconds: number, scorePercent?: number) => {
    const session: StudySession = {
      id: `ses-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      dateKey: getTodayKey(),
      module,
      title,
      durationSeconds: Math.max(10, durationSeconds),
      itemsCompleted: Math.max(1, itemsCompleted),
      scorePercent,
      timestamp: Date.now(),
    };
    setDb((prev) => ({
      ...prev,
      studySessions: [session, ...prev.studySessions].slice(0, 500),
    }));
  };

  const navigate = (nextRoute: NavRoute, nextTargetId?: string) => {
    setRoute(nextRoute);
    setTargetId(nextTargetId);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const todayStats = getTodayStats(db);
  const reminderDue = (() => {
    if (!db.goals.reminderEnabled || todayStats.dailyProgressPercent >= 100) return false;
    const [hh, mm] = (db.goals.reminderTime || '19:00').split(':').map(Number);
    const now = new Date();
    const nowMin = now.getHours() * 60 + now.getMinutes();
    const targetMin = (hh || 19) * 60 + (mm || 0);
    return nowMin >= targetMin;
  })();

  const activeNav = NAV_ITEMS.find((n) => n.id === route) ?? NAV_ITEMS[0];

  return (
    <div className="min-h-screen bg-[#101820] text-[#F5F8FA] flex flex-col lg:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-60 lg:shrink-0 lg:flex-col lg:sticky lg:top-0 lg:h-screen bg-[#17242D] border-r border-[#F5F8FA]/8 px-4 py-6">
        <button
          type="button"
          onClick={() => navigate('home')}
          className="px-3 pb-6 text-left cursor-pointer"
        >
          <span className="block text-lg font-semibold tracking-tight text-[#F5F8FA] whitespace-nowrap">
            LINGUA PRO
          </span>
        </button>

        <nav className="flex-1 space-y-1 overflow-y-auto" aria-label="Main navigation">
          {NAV_ITEMS.map(({ id, label, Icon }) => {
            const active = route === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => navigate(id)}
                className={`w-full min-h-[44px] flex items-center gap-3 rounded-xl px-3.5 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-[#20D6C2] text-[#101820]'
                    : 'text-[#C4CDD3] hover:text-[#F5F8FA] hover:bg-[#101820]/60'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{label}</span>
              </button>
            );
          })}
        </nav>

        <div className="pt-4 mt-4 border-t border-[#F5F8FA]/8 px-3 text-xs text-[#87949C]">
          Offline English Lab
        </div>
      </aside>

      {/* Mobile Compact Header */}
      <header className="lg:hidden sticky top-0 z-30 h-13 bg-[#17242D]/95 border-b border-[#F5F8FA]/8 px-4 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => navigate('home')}
          className="text-base font-semibold tracking-tight text-[#F5F8FA] whitespace-nowrap shrink-0 cursor-pointer"
        >
          LINGUA PRO
        </button>
        <span className="text-xs text-[#87949C] truncate">{activeNav.label}</span>
        <button
          type="button"
          onClick={() => setMobileMenuOpen(true)}
          aria-label="Open all modules menu"
          className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-xl text-[#C4CDD3] hover:text-[#F5F8FA] cursor-pointer shrink-0"
        >
          <Menu className="h-5 w-5" />
        </button>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 min-w-0 px-4 py-5 sm:px-6 lg:px-10 lg:py-8 pb-24 lg:pb-10">
        <div className="max-w-6xl mx-auto space-y-6">
          {reminderDue && route === 'home' && (
            <div className="rounded-xl bg-[#17242D] border border-[#20D6C2]/35 px-4 py-3 text-xs text-[#C4CDD3] flex items-center justify-between gap-3">
              <span>
                Daily study reminder ({db.goals.reminderTime}) — {todayStats.dailyProgressPercent}% of today’s target complete.
              </span>
              <button
                type="button"
                onClick={() => navigate('vocabulary')}
                className="text-[#20D6C2] font-medium whitespace-nowrap hover:underline cursor-pointer"
              >
                Practice now
              </button>
            </div>
          )}

          {route === 'home' && <HomeView db={db} onNavigate={navigate} />}
          {route === 'vocabulary' && (
            <VocabularyView
              db={db}
              onUpdateDb={updateDb}
              onLogSession={(title, items, sec, score) => logSession('vocabulary', title, items, sec, score)}
            />
          )}
          {route === 'grammar' && (
            <GrammarView
              db={db}
              initialTopicId={targetId}
              onUpdateDb={updateDb}
              onLogSession={(title, items, sec, score) => logSession('grammar', title, items, sec, score)}
            />
          )}
          {route === 'listening' && (
            <ListeningView
              db={db}
              initialLessonId={targetId}
              onUpdateDb={updateDb}
              onLogSession={(title, items, sec, score) => logSession('listening', title, items, sec, score)}
            />
          )}
          {route === 'speaking' && (
            <SpeakingView
              db={db}
              onUpdateDb={updateDb}
              onLogSession={(title, items, sec, score) => logSession('speaking', title, items, sec, score)}
            />
          )}
          {route === 'reading' && (
            <ReadingView
              db={db}
              initialPassageId={targetId}
              onUpdateDb={updateDb}
              onLogSession={(title, items, sec, score) => logSession('reading', title, items, sec, score)}
            />
          )}
          {route === 'writing' && (
            <WritingView
              db={db}
              onUpdateDb={updateDb}
              onLogSession={(title, items, sec, score) => logSession('writing', title, items, sec, score)}
              onNavigate={navigate}
            />
          )}
          {route === 'exams' && (
            <ExamsView
              db={db}
              onUpdateDb={updateDb}
              onLogSession={(title, items, sec, score) => logSession('exams', title, items, sec, score)}
              onNavigate={navigate}
            />
          )}
          {route === 'progress' && <ProgressView db={db} onUpdateDb={updateDb} />}
          {route === 'settings' && (
            <SettingsView db={db} onReplaceDb={replaceDb} onUpdateDb={updateDb} />
          )}
        </div>
      </main>

      {/* Mobile Bottom Tab Bar (Thumb zone, compact height) */}
      <nav
        className="lg:hidden fixed bottom-0 left-0 right-0 z-30 h-16 bg-[#17242D]/95 border-t border-[#F5F8FA]/10 grid grid-cols-4 items-center px-2"
        aria-label="Primary mobile navigation"
      >
        {(
          [
            { id: 'home', label: 'Home', Icon: Home },
            { id: 'vocabulary', label: 'Vocab', Icon: BookA },
            { id: 'grammar', label: 'Grammar', Icon: GraduationCap },
          ] as const
        ).map(({ id, label, Icon }) => {
          const active = route === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => navigate(id)}
              className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium cursor-pointer ${
                active ? 'text-[#20D6C2]' : 'text-[#87949C]'
              }`}
            >
              <Icon className="h-5 w-5" />
              <span>{label}</span>
            </button>
          );
        })}
        <button
          type="button"
          onClick={() => setMobileMenuOpen(true)}
          className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium cursor-pointer ${
            !['home', 'vocabulary', 'grammar'].includes(route) ? 'text-[#20D6C2]' : 'text-[#87949C]'
          }`}
        >
          <Menu className="h-5 w-5" />
          <span>More</span>
        </button>
      </nav>

      {/* Mobile All-Modules Drawer */}
      {mobileMenuOpen && (
        <div
          className="lg:hidden fixed inset-0 z-50 bg-black/70 flex items-end"
          role="dialog"
          aria-modal="true"
          aria-label="All learning modules"
        >
          <div className="w-full max-h-[82vh] overflow-y-auto rounded-t-3xl bg-[#17242D] p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-[#F5F8FA]">All modules</h2>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close menu"
                className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-xl text-[#87949C] hover:text-[#F5F8FA] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {NAV_ITEMS.map(({ id, label, Icon }) => {
                const active = route === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => navigate(id)}
                    className={`min-h-[52px] flex items-center gap-2.5 rounded-xl px-4 text-sm font-medium cursor-pointer ${
                      active
                        ? 'bg-[#20D6C2] text-[#101820]'
                        : 'bg-[#101820] text-[#C4CDD3] hover:text-[#F5F8FA]'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span className="truncate">{label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
