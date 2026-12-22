import { ArrowRight, BookOpen, Headphones, Mic, PenLine, FileCheck2 } from 'lucide-react';
import { GRAMMAR_TOPICS } from '../../data/grammarData';
import type { LinguaDatabase, NavRoute } from '../../types/lingua';
import {
  calculateStreak,
  getSmartRecommendation,
  getTodayStats,
  getWeakGrammarTopics,
  getWordsWaitingForReview,
  recommendCurrentLevel,
} from '../../utils/smartMemory';
import { PageHeader, ProgressBar, ProgressRing, primaryBtnClass } from '../ui/Primitives';

export function HomeView({
  db,
  onNavigate,
}: {
  db: LinguaDatabase;
  onNavigate: (route: NavRoute, targetId?: string) => void;
}) {
  const level = recommendCurrentLevel(db);
  const streak = calculateStreak(db);
  const todayStats = getTodayStats(db);
  const waitingIds = getWordsWaitingForReview(db);
  const recommendation = getSmartRecommendation(db);
  const weakTopics = getWeakGrammarTopics(db).slice(0, 2);

  const learnedVocab = Object.values(db.vocabProgress).filter(
    (p) => p.status === 'Learning' || p.status === 'Almost mastered' || p.status === 'Mastered'
  ).length;
  const masteredVocab = Object.values(db.vocabProgress).filter((p) => p.status === 'Mastered').length;
  const grammarCompleted = Object.values(db.grammarProgress).filter((g) => g.completed).length;
  const recentActivity = [...db.studySessions].sort((a, b) => b.timestamp - a.timestamp).slice(0, 5);

  const greeting = (() => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  })();

  return (
    <div className="space-y-7">
      <PageHeader
        title={`${greeting}, ${db.settings.learnerName}`}
        subtitle={`Current level: ${level} · ${db.vocabulary.length} words stored locally · Offline ready`}
      />

      {/* Focal Anchor: Recommended Next Lesson + Daily Progress Ring */}
      <section className="rounded-2xl bg-[#17242D] p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2.5 max-w-2xl">
          <p className="text-xs font-medium text-[#20D6C2]">{recommendation.priorityLabel}</p>
          <h2 className="text-xl sm:text-2xl font-semibold text-[#F5F8FA] text-balance">
            {recommendation.title}
          </h2>
          <p className="text-sm leading-relaxed text-[#C4CDD3]">{recommendation.reason}</p>
          <div className="pt-2">
            <button
              type="button"
              onClick={() => onNavigate(recommendation.route, recommendation.targetId)}
              className={primaryBtnClass}
            >
              <span>{recommendation.actionLabel}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="flex items-center gap-5 shrink-0 pt-4 lg:pt-0 border-t lg:border-t-0 lg:border-l border-[#F5F8FA]/10 lg:pl-6">
          <ProgressRing percent={todayStats.dailyProgressPercent} size={96} stroke={8} label="Today" />
          <div className="space-y-1 text-sm">
            <p className="font-semibold text-[#F5F8FA]">Daily learning goal</p>
            <p className="text-xs text-[#87949C] tabular-nums">
              {todayStats.vocabPracticedToday}/{db.goals.dailyVocabTarget} words · {todayStats.grammarDoneToday}/{db.goals.dailyGrammarTarget} grammar
            </p>
            <p className="text-xs text-[#87949C] tabular-nums">
              {todayStats.listeningDoneToday}/{db.goals.dailyListeningTarget} listen · {todayStats.readingDoneToday}/{db.goals.dailyReadingTarget} read
            </p>
            <p className="text-xs text-[#C4CDD3] tabular-nums pt-0.5">
              {todayStats.minutesToday} of {db.goals.dailyMinutesTarget} min studied
            </p>
          </div>
        </div>
      </section>

      {/* Key Metrics Row (real stored values only) */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-[#17242D] p-4 sm:p-5">
          <p className="text-xs text-[#87949C]">Current streak</p>
          <p className="mt-2 text-2xl sm:text-3xl font-semibold tabular-nums text-[#F5F8FA]">
            {streak} <span className="text-sm font-normal text-[#87949C]">{streak === 1 ? 'day' : 'days'}</span>
          </p>
          <p className="mt-1 text-xs text-[#87949C]">Stored locally</p>
        </div>

        <div className="rounded-2xl bg-[#17242D] p-4 sm:p-5">
          <p className="text-xs text-[#87949C]">Vocabulary learned</p>
          <p className="mt-2 text-2xl sm:text-3xl font-semibold tabular-nums text-[#F5F8FA]">
            {learnedVocab}
          </p>
          <p className="mt-1 text-xs text-[#87949C] tabular-nums">
            {masteredVocab} mastered of {db.vocabulary.length}
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('vocabulary')}
          className="text-left rounded-2xl bg-[#17242D] hover:bg-[#1D2C37] transition-colors p-4 sm:p-5 cursor-pointer"
        >
          <p className="text-xs text-[#87949C]">Waiting for review</p>
          <p className="mt-2 text-2xl sm:text-3xl font-semibold tabular-nums text-[#F5F8FA]">
            {waitingIds.length}
          </p>
          <p className="mt-1 text-xs text-[#20D6C2]">
            {waitingIds.length > 0 ? 'Open review queue' : 'Queue is clear'}
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('grammar')}
          className="text-left rounded-2xl bg-[#17242D] hover:bg-[#1D2C37] transition-colors p-4 sm:p-5 cursor-pointer"
        >
          <p className="text-xs text-[#87949C]">Grammar progress</p>
          <p className="mt-2 text-2xl sm:text-3xl font-semibold tabular-nums text-[#F5F8FA]">
            {grammarCompleted}/{GRAMMAR_TOPICS.length}
          </p>
          <div className="mt-2">
            <ProgressBar value={grammarCompleted} max={GRAMMAR_TOPICS.length} />
          </div>
        </button>
      </section>

      {/* Two-column lower section: Daily Study Plan + Recent Activity */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        <div className="rounded-2xl bg-[#17242D] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-[#F5F8FA]">Today’s practice</h3>
            <button
              type="button"
              onClick={() => onNavigate('progress')}
              className="text-xs font-medium text-[#20D6C2] hover:underline cursor-pointer"
            >
              Edit targets
            </button>
          </div>
          <div className="space-y-3.5">
            <ProgressBar
              label="Vocabulary words"
              value={todayStats.vocabPracticedToday}
              max={db.goals.dailyVocabTarget}
              valueText={`${todayStats.vocabPracticedToday} / ${db.goals.dailyVocabTarget}`}
            />
            <ProgressBar
              label="Grammar exercises"
              value={todayStats.grammarDoneToday}
              max={db.goals.dailyGrammarTarget}
              valueText={`${todayStats.grammarDoneToday} / ${db.goals.dailyGrammarTarget}`}
            />
            <ProgressBar
              label="Listening activity"
              value={todayStats.listeningDoneToday}
              max={db.goals.dailyListeningTarget}
              valueText={`${todayStats.listeningDoneToday} / ${db.goals.dailyListeningTarget}`}
            />
            <ProgressBar
              label="Reading passage"
              value={todayStats.readingDoneToday}
              max={db.goals.dailyReadingTarget}
              valueText={`${todayStats.readingDoneToday} / ${db.goals.dailyReadingTarget}`}
            />
          </div>

          {weakTopics.length > 0 && (
            <div className="pt-4 border-t border-[#F5F8FA]/10 space-y-2">
              <p className="text-xs font-medium text-[#E5B45C]">Topics needing attention</p>
              {weakTopics.map((wt) => (
                <button
                  key={wt.topicId}
                  type="button"
                  onClick={() => onNavigate('grammar', wt.topicId)}
                  className="w-full min-h-[44px] flex items-center justify-between text-left text-sm text-[#C4CDD3] hover:text-[#F5F8FA] py-1 cursor-pointer"
                >
                  <span>{wt.title}</span>
                  <span className="text-xs tabular-nums text-[#87949C]">
                    {wt.errorCount} mistake{wt.errorCount === 1 ? '' : 's'}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl bg-[#17242D] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-[#F5F8FA]">Recent activity</h3>
            <button
              type="button"
              onClick={() => onNavigate('progress')}
              className="text-xs font-medium text-[#20D6C2] hover:underline cursor-pointer"
            >
              Full report
            </button>
          </div>
          {recentActivity.length === 0 ? (
            <div className="py-6 text-sm text-[#87949C]">
              No study sessions recorded yet. Complete your first vocabulary card, grammar drill, or reading passage to begin tracking real progress.
            </div>
          ) : (
            <ul className="divide-y divide-[#F5F8FA]/8">
              {recentActivity.map((item) => (
                <li key={item.id} className="py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm text-[#F5F8FA] truncate">{item.title}</p>
                    <p className="text-xs text-[#87949C] capitalize">
                      {item.module} · {item.dateKey}
                    </p>
                  </div>
                  <div className="text-right shrink-0 text-xs tabular-nums text-[#C4CDD3]">
                    {item.scorePercent !== undefined ? `${item.scorePercent}%` : `${item.itemsCompleted} item${item.itemsCompleted === 1 ? '' : 's'}`}
                  </div>
                </li>
              ))}
            </ul>
          )}

          {/* Quick skill links */}
          <div className="pt-4 border-t border-[#F5F8FA]/10 grid grid-cols-2 sm:grid-cols-3 gap-2">
            {[
              { label: 'Listening', route: 'listening' as NavRoute, Icon: Headphones },
              { label: 'Speaking', route: 'speaking' as NavRoute, Icon: Mic },
              { label: 'Reading', route: 'reading' as NavRoute, Icon: BookOpen },
              { label: 'Writing', route: 'writing' as NavRoute, Icon: PenLine },
              { label: 'Exams', route: 'exams' as NavRoute, Icon: FileCheck2 },
            ].map(({ label, route, Icon }) => (
              <button
                key={route}
                type="button"
                onClick={() => onNavigate(route)}
                className="min-h-[44px] flex items-center gap-2 rounded-xl bg-[#101820] px-3 text-xs font-medium text-[#C4CDD3] hover:text-[#F5F8FA] hover:bg-[#1D2C37] transition-colors cursor-pointer"
              >
                <Icon className="h-4 w-4 text-[#20D6C2] shrink-0" />
                <span>{label}</span>
              </button>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
