import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Check, X } from 'lucide-react';
import { GRAMMAR_TOPICS } from '../../data/grammarData';
import type { Exercise, ExerciseAttempt, LinguaDatabase } from '../../types/lingua';
import { answersMatch } from '../../utils/smartMemory';
import {
  EmptyState,
  PageHeader,
  ProgressBar,
  inputClass,
  primaryBtnClass,
  secondaryBtnClass,
} from '../ui/Primitives';

type SubTab = 'learn' | 'guided' | 'independent' | 'mini-test';

export function GrammarView({
  db,
  initialTopicId,
  onUpdateDb,
  onLogSession,
}: {
  db: LinguaDatabase;
  initialTopicId?: string;
  onUpdateDb: (updater: (prev: LinguaDatabase) => LinguaDatabase) => void;
  onLogSession: (title: string, items: number, durationSec: number, score?: number) => void;
}) {
  const [viewMode, setViewMode] = useState<'topics' | 'errors'>('topics');
  const [selectedTopicId, setSelectedTopicId] = useState<string | null>(initialTopicId ?? null);
  const [subTab, setSubTab] = useState<SubTab>('learn');

  const [exIndex, setExIndex] = useState(0);
  const [userAnswer, setUserAnswer] = useState('');
  const [orderPicked, setOrderPicked] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<{
    isCorrect: boolean;
    exercise: Exercise;
    submitted: string;
  } | null>(null);
  const [stageStats, setStageStats] = useState({ correct: 0, total: 0 });
  const [stageStartedAt, setStageStartedAt] = useState(() => Date.now());

  useEffect(() => {
    if (initialTopicId) {
      setSelectedTopicId(initialTopicId);
      setSubTab('learn');
    }
  }, [initialTopicId]);

  const activeTopic = useMemo(
    () => GRAMMAR_TOPICS.find((t) => t.id === selectedTopicId) ?? null,
    [selectedTopicId]
  );

  const stageExercises = useMemo(() => {
    if (!activeTopic || subTab === 'learn') return [];
    const list = activeTopic.exercises.filter((e) => e.stage === subTab);
    return list.length > 0 ? list : activeTopic.exercises;
  }, [activeTopic, subTab]);

  const currentExercise = stageExercises[exIndex] ?? null;

  const openStage = (stage: SubTab) => {
    setSubTab(stage);
    setExIndex(0);
    setUserAnswer('');
    setOrderPicked([]);
    setFeedback(null);
    setStageStats({ correct: 0, total: 0 });
    setStageStartedAt(Date.now());
  };

  const submitExercise = (rawAnswer: string) => {
    if (!activeTopic || !currentExercise || feedback) return;
    const isCorrect = answersMatch(rawAnswer, currentExercise.acceptedAnswers);

    const attempt: ExerciseAttempt = {
      id: `att-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      topicId: activeTopic.id,
      exerciseId: currentExercise.id,
      type: currentExercise.type,
      userAnswer: rawAnswer.trim(),
      correctAnswer: currentExercise.correctAnswer,
      isCorrect,
      timestamp: Date.now(),
      module: 'grammar',
    };

    onUpdateDb((prev) => {
      const existing = prev.grammarProgress[activeTopic.id] ?? {
        topicId: activeTopic.id,
        guidedCompleted: false,
        independentCompleted: false,
        completed: false,
        errorCount: 0,
        correctCount: 0,
      };
      return {
        ...prev,
        exerciseAttempts: [attempt, ...prev.exerciseAttempts].slice(0, 300),
        grammarProgress: {
          ...prev.grammarProgress,
          [activeTopic.id]: {
            ...existing,
            correctCount: existing.correctCount + (isCorrect ? 1 : 0),
            errorCount: existing.errorCount + (isCorrect ? 0 : 1),
            lastPracticed: Date.now(),
          },
        },
      };
    });

    setStageStats((s) => ({
      correct: s.correct + (isCorrect ? 1 : 0),
      total: s.total + 1,
    }));
    setFeedback({ isCorrect, exercise: currentExercise, submitted: rawAnswer.trim() });
  };

  const advanceExercise = () => {
    if (!activeTopic) return;
    setFeedback(null);
    setUserAnswer('');
    setOrderPicked([]);

    if (exIndex + 1 >= stageExercises.length) {
      const score = stageStats.total > 0 ? Math.round((stageStats.correct / stageStats.total) * 100) : 100;
      const durationSec = Math.max(15, Math.round((Date.now() - stageStartedAt) / 1000));
      onUpdateDb((prev) => {
        const existing = prev.grammarProgress[activeTopic.id] ?? {
          topicId: activeTopic.id,
          guidedCompleted: false,
          independentCompleted: false,
          completed: false,
          errorCount: 0,
          correctCount: 0,
        };
        const guidedCompleted = existing.guidedCompleted || subTab === 'guided';
        const independentCompleted = existing.independentCompleted || subTab === 'independent';
        const miniTestBestScore =
          subTab === 'mini-test'
            ? Math.max(existing.miniTestBestScore ?? 0, score)
            : existing.miniTestBestScore;
        const completed =
          existing.completed || (subTab === 'mini-test' && score >= 60) || (guidedCompleted && independentCompleted && miniTestBestScore !== undefined);
        return {
          ...prev,
          grammarProgress: {
            ...prev.grammarProgress,
            [activeTopic.id]: {
              ...existing,
              guidedCompleted,
              independentCompleted,
              miniTestBestScore,
              completed,
              lastPracticed: Date.now(),
            },
          },
        };
      });
      onLogSession(`Grammar: ${activeTopic.title} (${subTab})`, stageStats.total, durationSec, score);
      setExIndex(stageExercises.length);
    } else {
      setExIndex((i) => i + 1);
    }
  };

  const errorHistoryByTopic = useMemo(() => {
    const errors = db.exerciseAttempts.filter((a) => !a.isCorrect && a.module === 'grammar');
    const grouped: Record<string, ExerciseAttempt[]> = {};
    errors.forEach((err) => {
      if (!grouped[err.topicId]) grouped[err.topicId] = [];
      grouped[err.topicId].push(err);
    });
    return grouped;
  }, [db.exerciseAttempts]);

  const completedCount = Object.values(db.grammarProgress).filter((g) => g.completed).length;

  if (activeTopic) {
    return (
      <div className="space-y-6">
        <button
          type="button"
          onClick={() => {
            setSelectedTopicId(null);
            setSubTab('learn');
          }}
          className="inline-flex min-h-[40px] items-center gap-2 text-sm text-[#C4CDD3] hover:text-[#20D6C2] cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>All grammar topics</span>
        </button>

        <PageHeader
          title={`${activeTopic.number}. ${activeTopic.title}`}
          subtitle={`${activeTopic.difficulty} · ${activeTopic.summary}`}
        />

        <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-[#17242D] w-fit">
          {(
            [
              { id: 'learn', label: 'Explanation' },
              { id: 'guided', label: 'Guided practice' },
              { id: 'independent', label: 'Independent' },
              { id: 'mini-test', label: 'Mini-test' },
            ] as { id: SubTab; label: string }[]
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => openStage(t.id)}
              className={`min-h-[40px] px-3.5 rounded-lg text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                subTab === t.id ? 'bg-[#20D6C2] text-[#101820]' : 'text-[#C4CDD3] hover:text-[#F5F8FA]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {subTab === 'learn' ? (
          <div className="space-y-6">
            <div className="rounded-2xl bg-[#17242D] p-5 sm:p-6 space-y-3">
              <h2 className="text-base font-semibold text-[#F5F8FA]">Rule summary</h2>
              {activeTopic.explanation.map((line, i) => (
                <p key={i} className="text-sm leading-relaxed text-[#C4CDD3]">{line}</p>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="rounded-2xl bg-[#17242D] p-5 space-y-3">
                <h3 className="text-sm font-semibold text-[#45C996]">Positive</h3>
                {activeTopic.positiveExamples.map((e, i) => (
                  <div key={i} className="text-sm">
                    <p className="text-xs text-[#87949C]">{e.label}</p>
                    <p className="text-[#F5F8FA]">{e.sentence}</p>
                  </div>
                ))}
              </div>
              <div className="rounded-2xl bg-[#17242D] p-5 space-y-3">
                <h3 className="text-sm font-semibold text-[#E86A6A]">Negative</h3>
                {activeTopic.negativeExamples.map((e, i) => (
                  <div key={i} className="text-sm">
                    <p className="text-xs text-[#87949C]">{e.label}</p>
                    <p className="text-[#F5F8FA]">{e.sentence}</p>
                  </div>
                ))}
              </div>
              <div className="rounded-2xl bg-[#17242D] p-5 space-y-3">
                <h3 className="text-sm font-semibold text-[#20D6C2]">Questions</h3>
                {activeTopic.questionExamples.map((e, i) => (
                  <div key={i} className="text-sm">
                    <p className="text-xs text-[#87949C]">{e.label}</p>
                    <p className="text-[#F5F8FA]">{e.sentence}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl bg-[#17242D] p-5 sm:p-6 space-y-4">
              <h3 className="text-base font-semibold text-[#E5B45C]">Common mistakes</h3>
              <div className="divide-y divide-[#F5F8FA]/8">
                {activeTopic.commonMistakes.map((m, i) => (
                  <div key={i} className="py-3 first:pt-0 last:pb-0 space-y-1">
                    <p className="text-sm text-[#E86A6A] line-through">{m.wrong}</p>
                    <p className="text-sm font-medium text-[#45C996]">{m.right}</p>
                    <p className="text-xs text-[#87949C]">{m.explanation}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <button type="button" onClick={() => openStage('guided')} className={primaryBtnClass}>
                Start guided practice
              </button>
              <button type="button" onClick={() => openStage('mini-test')} className={secondaryBtnClass}>
                Take mini-test
              </button>
            </div>
          </div>
        ) : exIndex >= stageExercises.length ? (
          <div className="rounded-2xl bg-[#17242D] p-6 sm:p-8 text-center space-y-4">
            <p className="text-xs font-medium text-[#20D6C2]">Stage finished</p>
            <h2 className="text-2xl font-semibold text-[#F5F8FA] tabular-nums">
              {stageStats.correct} / {stageStats.total} correct
            </h2>
            <p className="text-sm text-[#87949C] max-w-md mx-auto">
              Results and any rule errors were saved locally to your Smart Memory history.
            </p>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <button type="button" onClick={() => openStage(subTab)} className={secondaryBtnClass}>
                Retry stage
              </button>
              {subTab !== 'mini-test' && (
                <button
                  type="button"
                  onClick={() => openStage(subTab === 'guided' ? 'independent' : 'mini-test')}
                  className={primaryBtnClass}
                >
                  {subTab === 'guided' ? 'Continue to independent' : 'Open mini-test'}
                </button>
              )}
            </div>
          </div>
        ) : currentExercise ? (
          <div className="rounded-2xl bg-[#17242D] p-5 sm:p-6 space-y-5">
            <div className="flex items-center justify-between text-xs text-[#87949C]">
              <span className="capitalize">
                {currentExercise.type.replace(/-/g, ' ')} · {currentExercise.difficulty}
              </span>
              <span className="tabular-nums">
                {exIndex + 1} / {stageExercises.length}
              </span>
            </div>

            <div className="rounded-xl bg-[#101820] p-5">
              <p className="text-base sm:text-lg font-medium text-[#F5F8FA]">{currentExercise.prompt}</p>
              {currentExercise.hint && <p className="mt-2 text-xs text-[#87949C]">Hint: {currentExercise.hint}</p>}
            </div>

            {currentExercise.options && currentExercise.options.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {currentExercise.options.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    disabled={Boolean(feedback)}
                    onClick={() => submitExercise(opt)}
                    className={`min-h-[48px] rounded-xl px-4 text-left text-sm transition-colors cursor-pointer ${
                      feedback && answersMatch(opt, currentExercise.acceptedAnswers)
                        ? 'bg-[#45C996]/20 border border-[#45C996] text-[#F5F8FA]'
                        : 'bg-[#101820] border border-[#F5F8FA]/10 text-[#C4CDD3] hover:text-[#F5F8FA] hover:border-[#20D6C2]/60 disabled:cursor-default'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            ) : currentExercise.type === 'sentence-order' && currentExercise.words ? (
              <div className="space-y-4">
                <div className="min-h-[52px] rounded-xl bg-[#101820] border border-[#F5F8FA]/12 p-3 flex flex-wrap gap-2 items-center">
                  {orderPicked.length === 0 ? (
                    <span className="text-xs text-[#87949C]">Tap words below in order...</span>
                  ) : (
                    orderPicked.map((w, idx) => (
                      <button
                        key={`${w}-${idx}`}
                        type="button"
                        disabled={Boolean(feedback)}
                        onClick={() => setOrderPicked((p) => p.filter((_, i) => i !== idx))}
                        className="min-h-[38px] rounded-lg bg-[#20D6C2] text-[#101820] px-3 text-sm font-medium cursor-pointer"
                      >
                        {w}
                      </button>
                    ))
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  {currentExercise.words.map((w, idx) => {
                    const used = orderPicked.includes(w);
                    return (
                      <button
                        key={`${w}-${idx}`}
                        type="button"
                        disabled={used || Boolean(feedback)}
                        onClick={() => setOrderPicked((p) => [...p, w])}
                        className="min-h-[44px] rounded-xl bg-[#101820] border border-[#F5F8FA]/12 px-4 text-sm text-[#F5F8FA] hover:border-[#20D6C2] disabled:opacity-30 cursor-pointer"
                      >
                        {w}
                      </button>
                    );
                  })}
                </div>
                {!feedback && (
                  <button
                    type="button"
                    disabled={orderPicked.length !== currentExercise.words.length}
                    onClick={() => submitExercise(orderPicked.join(' '))}
                    className={primaryBtnClass}
                  >
                    Check sentence
                  </button>
                )}
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  submitExercise(userAnswer);
                }}
                className="space-y-3"
              >
                <input
                  type="text"
                  value={userAnswer}
                  onChange={(e) => setUserAnswer(e.target.value)}
                  disabled={Boolean(feedback)}
                  placeholder="Type your answer..."
                  className={inputClass}
                  autoComplete="off"
                />
                {!feedback && (
                  <button type="submit" disabled={!userAnswer.trim()} className={primaryBtnClass}>
                    Check answer
                  </button>
                )}
                <p className="text-[11px] text-[#87949C]">
                  Transparent rule-based matching checks predefined accepted forms and spacing.
                </p>
              </form>
            )}

            {feedback && (
              <div className="rounded-xl bg-[#101820] p-4 space-y-3 border border-[#F5F8FA]/10">
                <div className="flex items-start gap-2.5">
                  {feedback.isCorrect ? (
                    <Check className="h-5 w-5 text-[#45C996] shrink-0 mt-0.5" />
                  ) : (
                    <X className="h-5 w-5 text-[#E86A6A] shrink-0 mt-0.5" />
                  )}
                  <div className="space-y-1 text-sm">
                    <p className={feedback.isCorrect ? 'text-[#45C996] font-medium' : 'text-[#E86A6A] font-medium'}>
                      {feedback.isCorrect ? 'Correct answer' : 'Incorrect — error analysis'}
                    </p>
                    {!feedback.isCorrect && (
                      <>
                        {feedback.exercise.incorrectPart && (
                          <p className="text-xs text-[#C4CDD3]">
                            Incorrect part: <span className="text-[#E86A6A]">{feedback.exercise.incorrectPart}</span>
                          </p>
                        )}
                        <p className="text-xs text-[#C4CDD3]">
                          Your answer: <span className="text-[#F5F8FA]">{feedback.submitted}</span>
                        </p>
                        <p className="text-xs text-[#C4CDD3]">
                          Correct answer: <span className="text-[#45C996] font-medium">{feedback.exercise.correctAnswer}</span>
                        </p>
                      </>
                    )}
                    <p className="text-xs text-[#87949C] pt-1">{feedback.exercise.explanation}</p>
                  </div>
                </div>
                <div className="flex justify-end">
                  <button type="button" onClick={advanceExercise} className={primaryBtnClass}>
                    {exIndex + 1 >= stageExercises.length ? 'Finish stage' : 'Next exercise'}
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : null}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Grammar Master"
        subtitle={`${completedCount} of ${GRAMMAR_TOPICS.length} units completed · All rule checks run offline`}
      />

      <div className="flex items-center gap-2 p-1 rounded-xl bg-[#17242D] w-fit">
        <button
          type="button"
          onClick={() => setViewMode('topics')}
          className={`min-h-[40px] px-4 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
            viewMode === 'topics' ? 'bg-[#20D6C2] text-[#101820]' : 'text-[#C4CDD3] hover:text-[#F5F8FA]'
          }`}
        >
          19 Grammar units
        </button>
        <button
          type="button"
          onClick={() => setViewMode('errors')}
          className={`min-h-[40px] px-4 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
            viewMode === 'errors' ? 'bg-[#20D6C2] text-[#101820]' : 'text-[#C4CDD3] hover:text-[#F5F8FA]'
          }`}
        >
          Error history
        </button>
      </div>

      {viewMode === 'topics' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {GRAMMAR_TOPICS.map((topic) => {
            const p = db.grammarProgress[topic.id];
            const totalTries = (p?.correctCount ?? 0) + (p?.errorCount ?? 0);
            return (
              <button
                key={topic.id}
                type="button"
                onClick={() => {
                  setSelectedTopicId(topic.id);
                  setSubTab('learn');
                }}
                className="text-left rounded-2xl bg-[#17242D] hover:bg-[#1D2C37] transition-colors p-5 space-y-3 cursor-pointer"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs text-[#87949C]">
                      {topic.difficulty} · {p?.completed ? 'Completed' : totalTries > 0 ? 'In progress' : 'Not started'}
                    </p>
                    <h2 className="mt-1 text-base font-semibold text-[#F5F8FA]">
                      {topic.number}. {topic.title}
                    </h2>
                  </div>
                  {p?.miniTestBestScore !== undefined && (
                    <span className="text-xs tabular-nums text-[#20D6C2]">{p.miniTestBestScore}%</span>
                  )}
                </div>
                <p className="text-xs leading-relaxed text-[#C4CDD3]">{topic.summary}</p>
                <ProgressBar
                  value={(p?.guidedCompleted ? 1 : 0) + (p?.independentCompleted ? 1 : 0) + (p?.miniTestBestScore !== undefined ? 1 : 0)}
                  max={3}
                  valueText={`${p?.errorCount ?? 0} error${(p?.errorCount ?? 0) === 1 ? '' : 's'}`}
                />
              </button>
            );
          })}
        </div>
      ) : Object.keys(errorHistoryByTopic).length === 0 ? (
        <EmptyState
          title="No recorded grammar errors yet"
          description="Mistakes made during grammar exercises are stored locally here by topic so you can review weak rules anytime."
        />
      ) : (
        <div className="space-y-4">
          {Object.entries(errorHistoryByTopic).map(([topicId, attempts]) => {
            const topic = GRAMMAR_TOPICS.find((t) => t.id === topicId);
            return (
              <div key={topicId} className="rounded-2xl bg-[#17242D] p-5 space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="text-base font-semibold text-[#F5F8FA]">
                    {topic ? `${topic.number}. ${topic.title}` : topicId}
                  </h3>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedTopicId(topicId);
                      openStage('guided');
                    }}
                    className="text-xs font-medium text-[#20D6C2] hover:underline cursor-pointer"
                  >
                    Practice again
                  </button>
                </div>
                <ul className="divide-y divide-[#F5F8FA]/8">
                  {attempts.slice(0, 5).map((a) => (
                    <li key={a.id} className="py-2.5 text-xs space-y-1">
                      <p className="text-[#E86A6A]">Answered: {a.userAnswer || '(blank)'}</p>
                      <p className="text-[#45C996]">Correct: {a.correctAnswer}</p>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
