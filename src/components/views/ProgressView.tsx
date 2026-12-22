import { GRAMMAR_TOPICS } from '../../data/grammarData';
import { LISTENING_LESSONS, READING_PASSAGES } from '../../data/readingListeningData';
import type { LinguaDatabase, VocabStatus } from '../../types/lingua';
import { getRecentDateKeys, getTodayStats, getWordsWaitingForReview } from '../../utils/smartMemory';
import { PageHeader, ProgressBar, inputClass } from '../ui/Primitives';

export function ProgressView({
  db,
  onUpdateDb,
}: {
  db: LinguaDatabase;
  onUpdateDb: (updater: (prev: LinguaDatabase) => LinguaDatabase) => void;
}) {
  const todayStats = getTodayStats(db);
  const weekKeys = getRecentDateKeys(7);

  const weeklyBars = weekKeys.map((key) => {
    const secs = db.studySessions
      .filter((s) => s.dateKey === key)
      .reduce((sum, s) => sum + s.durationSeconds, 0);
    const label = new Date(`${key}T12:00:00`).toLocaleDateString(undefined, { weekday: 'short' });
    return { key, label, minutes: Math.round(secs / 60) };
  });

  const maxMinutes = Math.max(10, ...weeklyBars.map((b) => b.minutes));
  const totalWeeklyMinutes = weeklyBars.reduce((sum, b) => sum + b.minutes, 0);

  const statusCounts: Record<VocabStatus, number> = {
    New: 0,
    Learning: 0,
    'Needs review': 0,
    'Almost mastered': 0,
    Mastered: 0,
  };
  db.vocabulary.forEach((w) => {
    const st = db.vocabProgress[w.id]?.status ?? 'New';
    statusCounts[st] += 1;
  });

  const grammarCompleted = Object.values(db.grammarProgress).filter((g) => g.completed).length;
  const readingCompleted = Object.values(db.readingProgress).filter((r) => r.completed).length;
  const listeningCompleted = Object.values(db.listeningProgress).filter((l) => l.completed).length;
  const avgExam =
    db.examResults.length > 0
      ? Math.round(db.examResults.reduce((s, r) => s + r.scorePercent, 0) / db.examResults.length)
      : null;

  const updateGoal = (patch: Partial<LinguaDatabase['goals']>) => {
    onUpdateDb((prev) => ({
      ...prev,
      goals: { ...prev.goals, ...patch },
    }));
  };

  return (
    <div className="space-y-7">
      <PageHeader
        title="My Progress"
        subtitle="All statistics come exclusively from your actual locally stored activity — no simulated progress."
      />

      {/* Core totals */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-[#17242D] p-4 sm:p-5">
          <p className="text-xs text-[#87949C]">Words learned</p>
          <p className="mt-2 text-2xl font-semibold tabular-nums text-[#F5F8FA]">
            {statusCounts.Learning + statusCounts['Almost mastered'] + statusCounts.Mastered}
          </p>
          <p className="mt-1 text-xs text-[#87949C] tabular-nums">{statusCounts.Mastered} mastered</p>
        </div>
        <div className="rounded-2xl bg-[#17242D] p-4 sm:p-5">
          <p className="text-xs text-[#87949C]">Waiting for review</p>
          <p className="mt-2 text-2xl font-semibold tabular-nums text-[#F5F8FA]">
            {getWordsWaitingForReview(db).length}
          </p>
          <p className="mt-1 text-xs text-[#87949C] tabular-nums">{statusCounts['Needs review']} marked missed</p>
        </div>
        <div className="rounded-2xl bg-[#17242D] p-4 sm:p-5">
          <p className="text-xs text-[#87949C]">Average exam score</p>
          <p className="mt-2 text-2xl font-semibold tabular-nums text-[#20D6C2]">
            {avgExam !== null ? `${avgExam}%` : '—'}
          </p>
          <p className="mt-1 text-xs text-[#87949C] tabular-nums">{db.examResults.length} exams saved</p>
        </div>
        <div className="rounded-2xl bg-[#17242D] p-4 sm:p-5">
          <p className="text-xs text-[#87949C]">Weekly study time</p>
          <p className="mt-2 text-2xl font-semibold tabular-nums text-[#F5F8FA]">{totalWeeklyMinutes}m</p>
          <p className="mt-1 text-xs text-[#87949C] tabular-nums">{todayStats.minutesToday}m today</p>
        </div>
      </div>

      {/* Weekly SVG Bar Chart + Module Completion */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        <div className="rounded-2xl bg-[#17242D] p-5 sm:p-6 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-[#F5F8FA]">Last 7 days (minutes)</h2>
            <span className="text-xs text-[#87949C] tabular-nums">Target {db.goals.dailyMinutesTarget}m/day</span>
          </div>
          <div className="h-44 flex items-end justify-between gap-2 pt-4">
            {weeklyBars.map((b) => {
              const heightPct = b.minutes > 0 ? Math.max(8, Math.round((b.minutes / maxMinutes) * 100)) : 2;
              return (
                <div key={b.key} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                  <span className="text-[11px] tabular-nums text-[#C4CDD3]">
                    {b.minutes > 0 ? `${b.minutes}` : ''}
                  </span>
                  <div className="w-full max-w-[36px] flex items-end flex-1 bg-[#101820] rounded-lg overflow-hidden">
                    <div
                      className={`w-full rounded-t-lg transition-all ${b.minutes > 0 ? 'bg-[#20D6C2]' : 'bg-[#283A47]/40'}`}
                      style={{ height: `${heightPct}%` }}
                    />
                  </div>
                  <span className="text-[11px] text-[#87949C]">{b.label}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="rounded-2xl bg-[#17242D] p-5 sm:p-6 space-y-4">
          <h2 className="text-base font-semibold text-[#F5F8FA]">Skill module progress</h2>
          <div className="space-y-4">
            <ProgressBar
              label="Grammar units completed"
              value={grammarCompleted}
              max={GRAMMAR_TOPICS.length}
              valueText={`${grammarCompleted} / ${GRAMMAR_TOPICS.length}`}
            />
            <ProgressBar
              label="Reading passages completed"
              value={readingCompleted}
              max={READING_PASSAGES.length}
              valueText={`${readingCompleted} / ${READING_PASSAGES.length}`}
            />
            <ProgressBar
              label="Listening lessons completed"
              value={listeningCompleted}
              max={LISTENING_LESSONS.length}
              valueText={`${listeningCompleted} / ${LISTENING_LESSONS.length}`}
            />
            <ProgressBar
              label="Vocabulary mastered"
              value={statusCounts.Mastered}
              max={Math.max(1, db.vocabulary.length)}
              valueText={`${statusCounts.Mastered} / ${db.vocabulary.length}`}
              tone="success"
            />
          </div>
          <p className="text-xs text-[#87949C] pt-2 tabular-nums">
            Writing drafts saved: {db.writingDrafts.length} · Voice recordings saved: {db.recordingsMeta.length}
          </p>
        </div>
      </div>

      {/* Vocabulary Memory Breakdown */}
      <div className="rounded-2xl bg-[#17242D] p-5 sm:p-6 space-y-4">
        <h2 className="text-base font-semibold text-[#F5F8FA]">Smart Memory vocabulary status</h2>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {(['New', 'Learning', 'Needs review', 'Almost mastered', 'Mastered'] as VocabStatus[]).map((st) => (
            <div key={st} className="rounded-xl bg-[#101820] p-3.5 text-center">
              <p className="text-xl font-semibold tabular-nums text-[#F5F8FA]">{statusCounts[st]}</p>
              <p className="text-[11px] text-[#87949C] mt-1">{st}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Personal Learning Plan & Daily Targets */}
      <div className="rounded-2xl bg-[#17242D] p-5 sm:p-6 space-y-5">
        <div>
          <h2 className="text-base font-semibold text-[#F5F8FA]">Personal learning plan</h2>
          <p className="text-xs text-[#87949C] mt-0.5">
            Customize your daily targets and in-app study reminder. Saved locally without cloud sync.
          </p>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          <label className="space-y-1.5 block">
            <span className="text-xs text-[#C4CDD3]">Words / day</span>
            <input
              type="number"
              min={1}
              max={100}
              value={db.goals.dailyVocabTarget}
              onChange={(e) => updateGoal({ dailyVocabTarget: Math.max(1, Number(e.target.value) || 1) })}
              className={inputClass}
            />
          </label>
          <label className="space-y-1.5 block">
            <span className="text-xs text-[#C4CDD3]">Grammar / day</span>
            <input
              type="number"
              min={1}
              max={30}
              value={db.goals.dailyGrammarTarget}
              onChange={(e) => updateGoal({ dailyGrammarTarget: Math.max(1, Number(e.target.value) || 1) })}
              className={inputClass}
            />
          </label>
          <label className="space-y-1.5 block">
            <span className="text-xs text-[#C4CDD3]">Listening / day</span>
            <input
              type="number"
              min={1}
              max={10}
              value={db.goals.dailyListeningTarget}
              onChange={(e) => updateGoal({ dailyListeningTarget: Math.max(1, Number(e.target.value) || 1) })}
              className={inputClass}
            />
          </label>
          <label className="space-y-1.5 block">
            <span className="text-xs text-[#C4CDD3]">Reading / day</span>
            <input
              type="number"
              min={1}
              max={10}
              value={db.goals.dailyReadingTarget}
              onChange={(e) => updateGoal({ dailyReadingTarget: Math.max(1, Number(e.target.value) || 1) })}
              className={inputClass}
            />
          </label>
          <label className="space-y-1.5 block">
            <span className="text-xs text-[#C4CDD3]">Minutes / day</span>
            <input
              type="number"
              min={5}
              max={180}
              value={db.goals.dailyMinutesTarget}
              onChange={(e) => updateGoal({ dailyMinutesTarget: Math.max(5, Number(e.target.value) || 5) })}
              className={inputClass}
            />
          </label>
        </div>

        <div className="pt-3 border-t border-[#F5F8FA]/10 flex flex-wrap items-center gap-4 text-sm">
          <label className="inline-flex items-center gap-2.5 cursor-pointer text-[#C4CDD3]">
            <input
              type="checkbox"
              checked={db.goals.reminderEnabled}
              onChange={(e) => updateGoal({ reminderEnabled: e.target.checked })}
              className="h-4 w-4 accent-[#20D6C2]"
            />
            <span>In-app daily study reminder</span>
          </label>
          {db.goals.reminderEnabled && (
            <input
              type="time"
              value={db.goals.reminderTime}
              onChange={(e) => updateGoal({ reminderTime: e.target.value })}
              className="rounded-xl bg-[#101820] border border-[#F5F8FA]/12 px-3 py-2 text-sm text-[#F5F8FA]"
            />
          )}
        </div>
      </div>
    </div>
  );
}
