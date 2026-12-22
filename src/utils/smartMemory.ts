import { GRAMMAR_TOPICS } from '../data/grammarData';
import { LISTENING_LESSONS, READING_PASSAGES } from '../data/readingListeningData';
import type {
  Difficulty,
  LinguaDatabase,
  SmartRecommendation,
  VocabStatus,
  VocabularyProgress,
} from '../types/lingua';

export const DAY_MS = 24 * 60 * 60 * 1000;

export function getTodayKey(ts = Date.now()): string {
  const d = new Date(ts);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getRecentDateKeys(days: number): string[] {
  const keys: string[] = [];
  const now = Date.now();
  for (let i = days - 1; i >= 0; i--) {
    keys.push(getTodayKey(now - i * DAY_MS));
  }
  return keys;
}

export function computeNextVocabProgress(
  existing: VocabularyProgress | undefined,
  wordId: string,
  isCorrect: boolean,
  now = Date.now()
): VocabularyProgress {
  const prev: VocabularyProgress = existing ?? {
    wordId,
    status: 'New',
    correctCount: 0,
    incorrectCount: 0,
    consecutiveCorrect: 0,
    lastPracticed: null,
    nextReviewAt: now,
  };

  if (!isCorrect) {
    return {
      wordId,
      status: 'Needs review',
      correctCount: prev.correctCount,
      incorrectCount: prev.incorrectCount + 1,
      consecutiveCorrect: 0,
      lastPracticed: now,
      // Bring missed words back quickly (10 minutes)
      nextReviewAt: now + 10 * 60 * 1000,
    };
  }

  const nextConsecutive = prev.consecutiveCorrect + 1;
  const nextCorrect = prev.correctCount + 1;
  let status: VocabStatus = 'Learning';
  let intervalMs = 6 * 60 * 60 * 1000; // 6 hours

  if (nextConsecutive >= 5) {
    status = 'Mastered';
    intervalMs = 14 * DAY_MS;
  } else if (nextConsecutive >= 3) {
    status = 'Almost mastered';
    intervalMs = 4 * DAY_MS;
  } else if (nextConsecutive === 2) {
    status = 'Learning';
    intervalMs = DAY_MS;
  } else if (prev.incorrectCount > 0 && nextConsecutive === 1) {
    status = 'Needs review';
    intervalMs = 4 * 60 * 60 * 1000;
  }

  return {
    wordId,
    status,
    correctCount: nextCorrect,
    incorrectCount: prev.incorrectCount,
    consecutiveCorrect: nextConsecutive,
    lastPracticed: now,
    nextReviewAt: now + intervalMs,
  };
}

export function getWordsWaitingForReview(db: LinguaDatabase, now = Date.now()): string[] {
  return db.vocabulary
    .filter((item) => {
      const p = db.vocabProgress[item.id];
      if (!p) return false;
      if (item.extraPractice) return true;
      return p.status === 'Needs review' || (p.status !== 'Mastered' && p.nextReviewAt <= now);
    })
    .sort((a, b) => {
      const pa = db.vocabProgress[a.id];
      const pb = db.vocabProgress[b.id];
      const aScore = (pa?.status === 'Needs review' ? -2 : 0) + (a.extraPractice ? -1 : 0);
      const bScore = (pb?.status === 'Needs review' ? -2 : 0) + (b.extraPractice ? -1 : 0);
      if (aScore !== bScore) return aScore - bScore;
      return (pa?.nextReviewAt ?? 0) - (pb?.nextReviewAt ?? 0);
    })
    .map((w) => w.id);
}

export function calculateStreak(db: LinguaDatabase): number {
  const activeDates = new Set(db.studySessions.map((s) => s.dateKey));
  if (activeDates.size === 0) return 0;

  let streak = 0;
  const today = getTodayKey();
  const yesterday = getTodayKey(Date.now() - DAY_MS);

  let cursor = activeDates.has(today) ? Date.now() : activeDates.has(yesterday) ? Date.now() - DAY_MS : 0;
  if (!cursor) return 0;

  while (activeDates.has(getTodayKey(cursor))) {
    streak += 1;
    cursor -= DAY_MS;
  }
  return streak;
}

export function getTodayStats(db: LinguaDatabase) {
  const todayKey = getTodayKey();
  const todaySessions = db.studySessions.filter((s) => s.dateKey === todayKey);

  const vocabPracticedToday = todaySessions
    .filter((s) => s.module === 'vocabulary')
    .reduce((sum, s) => sum + s.itemsCompleted, 0);

  const grammarDoneToday = todaySessions
    .filter((s) => s.module === 'grammar')
    .reduce((sum, s) => sum + s.itemsCompleted, 0);

  const listeningDoneToday = todaySessions
    .filter((s) => s.module === 'listening')
    .reduce((sum, s) => sum + s.itemsCompleted, 0);

  const readingDoneToday = todaySessions
    .filter((s) => s.module === 'reading')
    .reduce((sum, s) => sum + s.itemsCompleted, 0);

  const minutesToday = Math.round(
    todaySessions.reduce((sum, s) => sum + s.durationSeconds, 0) / 60
  );

  const targetTotal =
    Math.max(1, db.goals.dailyVocabTarget) +
    Math.max(1, db.goals.dailyGrammarTarget) +
    Math.max(1, db.goals.dailyListeningTarget) +
    Math.max(1, db.goals.dailyReadingTarget);

  const doneTotal =
    Math.min(vocabPracticedToday, db.goals.dailyVocabTarget) +
    Math.min(grammarDoneToday, db.goals.dailyGrammarTarget) +
    Math.min(listeningDoneToday, db.goals.dailyListeningTarget) +
    Math.min(readingDoneToday, db.goals.dailyReadingTarget);

  const dailyProgressPercent = Math.round((doneTotal / targetTotal) * 100);

  return {
    vocabPracticedToday,
    grammarDoneToday,
    listeningDoneToday,
    readingDoneToday,
    minutesToday,
    dailyProgressPercent: Math.min(100, dailyProgressPercent),
  };
}

export function getWeakGrammarTopics(db: LinguaDatabase): { topicId: string; title: string; errorRate: number; errorCount: number }[] {
  return GRAMMAR_TOPICS.map((topic) => {
    const p = db.grammarProgress[topic.id];
    const errors = p?.errorCount ?? 0;
    const correct = p?.correctCount ?? 0;
    const total = errors + correct;
    const errorRate = total > 0 ? errors / total : 0;
    return {
      topicId: topic.id,
      title: topic.title,
      errorRate,
      errorCount: errors,
    };
  })
    .filter((item) => item.errorCount > 0)
    .sort((a, b) => b.errorRate - a.errorRate || b.errorCount - a.errorCount);
}

export function recommendCurrentLevel(db: LinguaDatabase): Difficulty {
  const learnedCount = Object.values(db.vocabProgress).filter(
    (p) => p.status === 'Almost mastered' || p.status === 'Mastered'
  ).length;
  const completedGrammar = Object.values(db.grammarProgress).filter((g) => g.completed).length;

  if (learnedCount >= 60 && completedGrammar >= 14) return 'Advanced';
  if (learnedCount >= 35 && completedGrammar >= 8) return 'Intermediate';
  if (learnedCount >= 12 && completedGrammar >= 3) return 'Elementary';
  return db.settings.level || 'Beginner';
}

export function getSmartRecommendation(db: LinguaDatabase): SmartRecommendation {
  const weakGrammar = getWeakGrammarTopics(db);
  const reviewWords = getWordsWaitingForReview(db);
  const todayStats = getTodayStats(db);

  if (weakGrammar.length > 0 && weakGrammar[0].errorRate >= 0.35) {
    const topWeak = weakGrammar[0];
    return {
      title: `Review ${topWeak.title}`,
      reason: `You recorded ${topWeak.errorCount} mistake${topWeak.errorCount === 1 ? '' : 's'} here (${Math.round(topWeak.errorRate * 100)}% error rate). A focused explanation and short drill will reinforce this rule.`,
      route: 'grammar',
      targetId: topWeak.topicId,
      actionLabel: 'Practice grammar rule',
      priorityLabel: 'Weak topic detected',
    };
  }

  if (reviewWords.length >= 3) {
    return {
      title: `Review ${reviewWords.length} vocabulary words`,
      reason: 'These words are due in your spaced-repetition queue or were recently missed.',
      route: 'vocabulary',
      actionLabel: 'Start smart review',
      priorityLabel: 'Scheduled review',
    };
  }

  if (todayStats.grammarDoneToday < db.goals.dailyGrammarTarget) {
    const nextTopic = GRAMMAR_TOPICS.find((t) => !db.grammarProgress[t.id]?.completed) ?? GRAMMAR_TOPICS[0];
    return {
      title: `${nextTopic.number}. ${nextTopic.title}`,
      reason: nextTopic.summary,
      route: 'grammar',
      targetId: nextTopic.id,
      actionLabel: 'Open grammar lesson',
      priorityLabel: 'Daily goal',
    };
  }

  if (todayStats.listeningDoneToday < db.goals.dailyListeningTarget) {
    const nextListen = LISTENING_LESSONS.find((l) => !db.listeningProgress[l.id]?.completed) ?? LISTENING_LESSONS[0];
    return {
      title: nextListen.title,
      reason: `Listening (${nextListen.difficulty}) · ${nextListen.summary}`,
      route: 'listening',
      targetId: nextListen.id,
      actionLabel: 'Open listening room',
      priorityLabel: 'Daily goal',
    };
  }

  if (todayStats.readingDoneToday < db.goals.dailyReadingTarget) {
    const nextRead = READING_PASSAGES.find((r) => !db.readingProgress[r.id]?.completed) ?? READING_PASSAGES[0];
    return {
      title: nextRead.title,
      reason: `Reading (${nextRead.difficulty}) · About ${nextRead.estimatedMinutes} min offline read.`,
      route: 'reading',
      targetId: nextRead.id,
      actionLabel: 'Open reading center',
      priorityLabel: 'Daily goal',
    };
  }

  return {
    title: 'Take a mixed progress exam',
    reason: 'Your daily targets are complete. Check retention with a short timed offline exam.',
    route: 'exams',
    actionLabel: 'Open exam center',
    priorityLabel: 'Daily target reached',
  };
}

export function normalizeAnswer(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/\s+/g, ' ');
}

export function answersMatch(userAnswer: string, acceptedAnswers: string[]): boolean {
  const norm = normalizeAnswer(userAnswer);
  if (!norm) return false;
  const stripped = norm.replace(/[.?!]+$/g, '');
  return acceptedAnswers.some((ans) => {
    const aNorm = normalizeAnswer(ans);
    return aNorm === norm || aNorm.replace(/[.?!]+$/g, '') === stripped;
  });
}
