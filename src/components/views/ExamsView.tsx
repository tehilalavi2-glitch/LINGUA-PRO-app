import { useEffect, useState } from 'react';
import { Check, X, RotateCcw, Clock } from 'lucide-react';
import { GRAMMAR_TOPICS } from '../../data/grammarData';
import { LISTENING_LESSONS, READING_PASSAGES } from '../../data/readingListeningData';
import type {
  Difficulty,
  ExamConfig,
  ExamQuestionItem,
  ExamResult,
  LinguaDatabase,
  NavRoute,
} from '../../types/lingua';
import { answersMatch } from '../../utils/smartMemory';
import { EmptyState, PageHeader, primaryBtnClass, secondaryBtnClass } from '../ui/Primitives';

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function generateExamQuestions(db: LinguaDatabase, cfg: ExamConfig): ExamQuestionItem[] {
  const pool: ExamQuestionItem[] = [];
  const matchDiff = (d: Difficulty) => cfg.difficulty === 'All' || cfg.difficulty === d;
  const includeSource = (src: 'Vocabulary' | 'Grammar' | 'Reading' | 'Listening') => {
    if (cfg.type === 'Mixed' || cfg.type === 'Custom') {
      return cfg.type === 'Mixed' || cfg.topics.includes(src);
    }
    return cfg.type === src;
  };

  if (includeSource('Vocabulary')) {
    const words = db.vocabulary.filter((w) => matchDiff(w.difficulty));
    shuffle(words).slice(0, 12).forEach((w) => {
      const distractors = shuffle(db.vocabulary.filter((o) => o.id !== w.id)).slice(0, 3).map((o) => o.definition);
      pool.push({
        id: `ev-${w.id}`,
        source: 'Vocabulary',
        topicLabel: w.topic,
        prompt: `What is the definition of "${w.word}"?`,
        options: shuffle([w.definition, ...distractors]),
        correctAnswer: w.definition,
        explanation: `"${w.word}" means: ${w.definition}`,
      });
    });
  }

  if (includeSource('Grammar')) {
    GRAMMAR_TOPICS.filter((t) => matchDiff(t.difficulty)).forEach((t) => {
      t.exercises
        .filter((ex) => ex.options && ex.options.length >= 2)
        .forEach((ex) => {
          pool.push({
            id: `eg-${ex.id}`,
            source: 'Grammar',
            topicLabel: t.title,
            prompt: ex.prompt,
            options: ex.options ?? [],
            correctAnswer: ex.correctAnswer,
            explanation: ex.explanation,
          });
        });
    });
  }

  if (includeSource('Reading')) {
    READING_PASSAGES.filter((p) => matchDiff(p.difficulty)).forEach((p) => {
      p.questions.forEach((q) => {
        pool.push({
          id: `er-${q.id}`,
          source: 'Reading',
          topicLabel: p.title,
          context: p.body[0] + (p.body[1] ? ' ' + p.body[1] : ''),
          prompt: q.question,
          options: q.options,
          correctAnswer: q.options[q.correctIndex],
          explanation: q.explanation,
        });
      });
    });
  }

  if (includeSource('Listening')) {
    LISTENING_LESSONS.filter((l) => matchDiff(l.difficulty)).forEach((l) => {
      l.questions.forEach((q) => {
        pool.push({
          id: `el-${q.id}`,
          source: 'Listening',
          topicLabel: l.title,
          context: l.transcript,
          prompt: q.question,
          options: q.options,
          correctAnswer: q.options[q.correctIndex],
          explanation: q.explanation,
        });
      });
    });
  }

  const chosen = shuffle(pool).slice(0, cfg.questionCount);
  if (chosen.length > 0) return chosen;

  // Fallback to all levels if selected difficulty filter produced zero matches
  return generateExamQuestions(db, { ...cfg, difficulty: 'All' });
}

export function ExamsView({
  db,
  onUpdateDb,
  onLogSession,
  onNavigate,
}: {
  db: LinguaDatabase;
  onUpdateDb: (updater: (prev: LinguaDatabase) => LinguaDatabase) => void;
  onLogSession: (title: string, items: number, durationSec: number, score?: number) => void;
  onNavigate: (route: NavRoute) => void;
}) {
  const [examType, setExamType] = useState<ExamConfig['type']>('Mixed');
  const [difficulty, setDifficulty] = useState<Difficulty | 'All'>('All');
  const [questionCount, setQuestionCount] = useState(8);
  const [timeLimitMinutes, setTimeLimitMinutes] = useState(5);
  const [customTopics, setCustomTopics] = useState<string[]>(['Vocabulary', 'Grammar']);

  const [questions, setQuestions] = useState<ExamQuestionItem[] | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [remainingSec, setRemainingSec] = useState(0);
  const [startedAt, setStartedAt] = useState(0);
  const [result, setResult] = useState<ExamResult | null>(null);

  const finishExam = (qs: ExamQuestionItem[], ansMap: Record<string, string>) => {
    const detailed = qs.map((q) => {
      const userAns = ansMap[q.id] ?? '';
      const ok = answersMatch(userAns, [q.correctAnswer]);
      return {
        questionId: q.id,
        prompt: q.prompt,
        topicLabel: q.topicLabel,
        userAnswer: userAns || '(no answer)',
        correctAnswer: q.correctAnswer,
        isCorrect: ok,
        explanation: q.explanation,
      };
    });
    const correctCount = detailed.filter((d) => d.isCorrect).length;
    const scorePercent = qs.length > 0 ? Math.round((correctCount / qs.length) * 100) : 0;
    const weakTopics = Array.from(new Set(detailed.filter((d) => !d.isCorrect).map((d) => d.topicLabel)));
    const timeUsedSeconds = Math.max(1, Math.round((Date.now() - startedAt) / 1000));

    const res: ExamResult = {
      id: `ex-${Date.now()}`,
      examType,
      difficulty,
      startedAt,
      completedAt: Date.now(),
      totalQuestions: qs.length,
      correctCount,
      scorePercent,
      weakTopics,
      answers: detailed,
      timeUsedSeconds,
    };

    onUpdateDb((prev) => ({
      ...prev,
      examResults: [res, ...prev.examResults].slice(0, 50),
    }));
    onLogSession(`Exam: ${examType}`, qs.length, timeUsedSeconds, scorePercent);
    setQuestions(null);
    setResult(res);
  };

  useEffect(() => {
    if (!questions || remainingSec <= 0) return;
    const id = window.setInterval(() => {
      setRemainingSec((sec) => {
        if (sec <= 1) {
          window.clearInterval(id);
          finishExam(questions, answers);
          return 0;
        }
        return sec - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [questions, remainingSec]);

  const startExam = () => {
    const cfg: ExamConfig = {
      id: `cfg-${Date.now()}`,
      type: examType,
      topics: customTopics.length > 0 ? customTopics : ['Vocabulary', 'Grammar'],
      difficulty,
      questionCount,
      timeLimitMinutes,
    };
    const qs = generateExamQuestions(db, cfg);
    setQuestions(qs);
    setAnswers({});
    setResult(null);
    setStartedAt(Date.now());
    setRemainingSec(timeLimitMinutes * 60);
  };

  const toggleCustomTopic = (t: string) => {
    setCustomTopics((prev) => (prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]));
  };

  if (questions) {
    const mm = String(Math.floor(remainingSec / 60)).padStart(2, '0');
    const ss = String(remainingSec % 60).padStart(2, '0');
    return (
      <div className="space-y-6">
        <div className="sticky top-0 z-20 rounded-xl bg-[#17242D]/95 border border-[#F5F8FA]/10 px-4 py-3 flex items-center justify-between gap-3">
          <div className="text-sm font-medium text-[#F5F8FA]">
            {examType} exam · <span className="tabular-nums text-[#87949C]">{Object.keys(answers).length}/{questions.length} answered</span>
          </div>
          <div className="flex items-center gap-4">
            <span className={`inline-flex items-center gap-1.5 text-sm font-semibold tabular-nums ${remainingSec < 30 ? 'text-[#E86A6A]' : 'text-[#20D6C2]'}`}>
              <Clock className="h-4 w-4" />
              {mm}:{ss}
            </span>
            <button
              type="button"
              onClick={() => finishExam(questions, answers)}
              className={primaryBtnClass}
            >
              Submit exam
            </button>
          </div>
        </div>

        <div className="space-y-5">
          {questions.map((q, idx) => (
            <div key={q.id} className="rounded-2xl bg-[#17242D] p-5 space-y-4">
              <div className="space-y-1.5">
                <p className="text-xs text-[#87949C]">
                  {q.source} · {q.topicLabel}
                </p>
                {q.context && (
                  <p className="rounded-xl bg-[#101820] p-3.5 text-xs leading-relaxed text-[#C4CDD3]">
                    {q.context}
                  </p>
                )}
                <p className="text-base font-medium text-[#F5F8FA]">
                  {idx + 1}. {q.prompt}
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {q.options.map((opt) => {
                  const chosen = answers[q.id] === opt;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: opt }))}
                      className={`min-h-[46px] rounded-xl px-4 py-2.5 text-left text-sm transition-colors cursor-pointer ${
                        chosen
                          ? 'bg-[#20D6C2] text-[#101820] font-medium'
                          : 'bg-[#101820] border border-[#F5F8FA]/10 text-[#C4CDD3] hover:text-[#F5F8FA]'
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (result) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Exam results"
          subtitle={`${result.examType} · ${result.difficulty} · ${result.timeUsedSeconds}s elapsed`}
          action={
            <button type="button" onClick={startExam} className={primaryBtnClass}>
              <RotateCcw className="h-4 w-4" />
              <span>Repeat exam</span>
            </button>
          }
        />

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="rounded-2xl bg-[#17242D] p-5">
            <p className="text-xs text-[#87949C]">Final score</p>
            <p className="mt-2 text-3xl font-semibold tabular-nums text-[#20D6C2]">{result.scorePercent}%</p>
          </div>
          <div className="rounded-2xl bg-[#17242D] p-5">
            <p className="text-xs text-[#87949C]">Correct answers</p>
            <p className="mt-2 text-3xl font-semibold tabular-nums text-[#45C996]">
              {result.correctCount} / {result.totalQuestions}
            </p>
          </div>
          <div className="rounded-2xl bg-[#17242D] p-5">
            <p className="text-xs text-[#87949C]">Incorrect answers</p>
            <p className="mt-2 text-3xl font-semibold tabular-nums text-[#E86A6A]">
              {result.totalQuestions - result.correctCount}
            </p>
          </div>
        </div>

        {result.weakTopics.length > 0 && (
          <div className="rounded-2xl bg-[#17242D] p-5 space-y-2.5">
            <h2 className="text-sm font-semibold text-[#E5B45C]">Weak topics to review</h2>
            <p className="text-sm text-[#C4CDD3]">{result.weakTopics.join(' · ')}</p>
            <div className="pt-2 flex flex-wrap gap-2">
              <button type="button" onClick={() => onNavigate('grammar')} className={secondaryBtnClass}>
                Review grammar
              </button>
              <button type="button" onClick={() => onNavigate('vocabulary')} className={secondaryBtnClass}>
                Review vocabulary
              </button>
            </div>
          </div>
        )}

        <div className="rounded-2xl bg-[#17242D] divide-y divide-[#F5F8FA]/8">
          {result.answers.map((a, idx) => (
            <div key={a.questionId} className="p-4 sm:p-5 space-y-1.5">
              <div className="flex items-start gap-2">
                {a.isCorrect ? (
                  <Check className="h-4 w-4 text-[#45C996] shrink-0 mt-0.5" />
                ) : (
                  <X className="h-4 w-4 text-[#E86A6A] shrink-0 mt-0.5" />
                )}
                <p className="text-sm font-medium text-[#F5F8FA]">
                  {idx + 1}. {a.prompt}
                </p>
              </div>
              <p className="pl-6 text-xs text-[#C4CDD3]">
                Your answer: <span className={a.isCorrect ? 'text-[#45C996]' : 'text-[#E86A6A]'}>{a.userAnswer}</span>
                {!a.isCorrect && (
                  <>
                    {' '}· Correct: <span className="text-[#45C996]">{a.correctAnswer}</span>
                  </>
                )}
              </p>
              <p className="pl-6 text-xs text-[#87949C]">{a.explanation}</p>
            </div>
          ))}
        </div>

        <button type="button" onClick={() => setResult(null)} className={secondaryBtnClass}>
          Back to Exam Center
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Exam Center"
        subtitle="Configure timed offline tests, inspect explanations, and compare stored exam history."
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 rounded-2xl bg-[#17242D] p-5 sm:p-6 space-y-5">
          <h2 className="text-base font-semibold text-[#F5F8FA]">New exam configuration</h2>

          <div className="space-y-2">
            <p className="text-xs text-[#87949C]">Exam type</p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {(['Vocabulary', 'Grammar', 'Reading', 'Listening', 'Mixed', 'Custom'] as ExamConfig['type'][]).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setExamType(t)}
                  className={`min-h-[44px] rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                    examType === t ? 'bg-[#20D6C2] text-[#101820]' : 'bg-[#101820] text-[#C4CDD3] hover:text-[#F5F8FA]'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          {examType === 'Custom' && (
            <div className="space-y-2">
              <p className="text-xs text-[#87949C]">Select included modules</p>
              <div className="flex flex-wrap gap-2">
                {['Vocabulary', 'Grammar', 'Reading', 'Listening'].map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => toggleCustomTopic(m)}
                    className={`min-h-[40px] px-3.5 rounded-xl text-xs font-medium cursor-pointer ${
                      customTopics.includes(m)
                        ? 'bg-[#20D6C2]/20 border border-[#20D6C2] text-[#20D6C2]'
                        : 'bg-[#101820] border border-[#F5F8FA]/12 text-[#C4CDD3]'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <label className="space-y-1.5 block">
              <span className="text-xs text-[#87949C]">Difficulty</span>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value as Difficulty | 'All')}
                className="w-full min-h-[44px] rounded-xl bg-[#101820] border border-[#F5F8FA]/12 px-3 text-sm text-[#F5F8FA]"
              >
                <option value="All">All levels</option>
                <option value="Beginner">Beginner</option>
                <option value="Elementary">Elementary</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </label>
            <label className="space-y-1.5 block">
              <span className="text-xs text-[#87949C]">Questions</span>
              <select
                value={questionCount}
                onChange={(e) => setQuestionCount(Number(e.target.value))}
                className="w-full min-h-[44px] rounded-xl bg-[#101820] border border-[#F5F8FA]/12 px-3 text-sm text-[#F5F8FA]"
              >
                <option value={5}>5 questions</option>
                <option value={8}>8 questions</option>
                <option value={12}>12 questions</option>
                <option value={15}>15 questions</option>
              </select>
            </label>
            <label className="space-y-1.5 block">
              <span className="text-xs text-[#87949C]">Time limit</span>
              <select
                value={timeLimitMinutes}
                onChange={(e) => setTimeLimitMinutes(Number(e.target.value))}
                className="w-full min-h-[44px] rounded-xl bg-[#101820] border border-[#F5F8FA]/12 px-3 text-sm text-[#F5F8FA]"
              >
                <option value={3}>3 minutes</option>
                <option value={5}>5 minutes</option>
                <option value={10}>10 minutes</option>
                <option value={15}>15 minutes</option>
              </select>
            </label>
          </div>

          <button type="button" onClick={startExam} className={`${primaryBtnClass} w-full sm:w-auto`}>
            Start offline exam
          </button>
        </div>

        <div className="lg:col-span-5 space-y-3">
          <h2 className="text-base font-semibold text-[#F5F8FA]">Saved exam history ({db.examResults.length})</h2>
          {db.examResults.length === 0 ? (
            <EmptyState
              title="No exams taken yet"
              description="Completed exams are stored locally so you can compare progress and repeat weak areas."
            />
          ) : (
            <div className="rounded-2xl bg-[#17242D] divide-y divide-[#F5F8FA]/8">
              {db.examResults.map((er) => (
                <button
                  key={er.id}
                  type="button"
                  onClick={() => setResult(er)}
                  className="w-full p-4 flex items-center justify-between gap-3 text-left hover:bg-[#1D2C37] transition-colors cursor-pointer"
                >
                  <div>
                    <p className="text-sm font-medium text-[#F5F8FA]">{er.examType} exam</p>
                    <p className="text-xs text-[#87949C]">
                      {er.difficulty} · {new Date(er.completedAt).toLocaleDateString()} · {er.correctCount}/{er.totalQuestions}
                    </p>
                  </div>
                  <span className="text-lg font-semibold tabular-nums text-[#20D6C2]">{er.scorePercent}%</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
