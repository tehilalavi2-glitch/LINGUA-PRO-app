import { useEffect, useState } from 'react';
import { ArrowLeft, Bookmark, Check, X } from 'lucide-react';
import { READING_PASSAGES } from '../../data/readingListeningData';
import type { LinguaDatabase, ReadingPassage } from '../../types/lingua';
import { PageHeader, primaryBtnClass, secondaryBtnClass } from '../ui/Primitives';

export function ReadingView({
  db,
  initialPassageId,
  onUpdateDb,
  onLogSession,
}: {
  db: LinguaDatabase;
  initialPassageId?: string;
  onUpdateDb: (updater: (prev: LinguaDatabase) => LinguaDatabase) => void;
  onLogSession: (title: string, items: number, durationSec: number, score?: number) => void;
}) {
  const [activeId, setActiveId] = useState<string | null>(initialPassageId ?? null);
  const [filterFavorites, setFilterFavorites] = useState(false);
  const [fontPx, setFontPx] = useState(16);
  const [lineSpacing, setLineSpacing] = useState<'normal' | 'relaxed' | 'loose'>('relaxed');
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [startedAt, setStartedAt] = useState(() => Date.now());

  useEffect(() => {
    if (initialPassageId) setActiveId(initialPassageId);
  }, [initialPassageId]);

  const activePassage: ReadingPassage | null = READING_PASSAGES.find((p) => p.id === activeId) ?? null;

  const list = READING_PASSAGES.filter((p) => {
    if (filterFavorites && !db.readingProgress[p.id]?.favorite) return false;
    return true;
  });

  const toggleHighlight = (passageId: string, rawWord: string) => {
    const clean = rawWord.toLowerCase().replace(/[^a-z'-]/g, '');
    if (clean.length < 2) return;
    onUpdateDb((prev) => {
      const cur = prev.readingProgress[passageId] ?? {
        passageId,
        completed: false,
        favorite: false,
        highlightedWords: [],
      };
      const exists = cur.highlightedWords.includes(clean);
      return {
        ...prev,
        readingProgress: {
          ...prev.readingProgress,
          [passageId]: {
            ...cur,
            highlightedWords: exists
              ? cur.highlightedWords.filter((w) => w !== clean)
              : [...cur.highlightedWords, clean],
          },
        },
      };
    });
  };

  const toggleFavorite = (passageId: string) => {
    onUpdateDb((prev) => {
      const cur = prev.readingProgress[passageId] ?? {
        passageId,
        completed: false,
        favorite: false,
        highlightedWords: [],
      };
      return {
        ...prev,
        readingProgress: {
          ...prev.readingProgress,
          [passageId]: { ...cur, favorite: !cur.favorite },
        },
      };
    });
  };

  const markCompleted = (passage: ReadingPassage, score?: number) => {
    onUpdateDb((prev) => {
      const cur = prev.readingProgress[passage.id] ?? {
        passageId: passage.id,
        completed: false,
        favorite: false,
        highlightedWords: [],
      };
      return {
        ...prev,
        readingProgress: {
          ...prev.readingProgress,
          [passage.id]: {
            ...cur,
            completed: true,
            bestScore: score !== undefined ? Math.max(cur.bestScore ?? 0, score) : cur.bestScore,
            completedAt: Date.now(),
          },
        },
      };
    });
    onLogSession(`Reading: ${passage.title}`, 1, Math.max(30, Math.round((Date.now() - startedAt) / 1000)), score);
  };

  if (activePassage) {
    const progress = db.readingProgress[activePassage.id];
    const highlighted = progress?.highlightedWords ?? [];
    const leadingClass =
      lineSpacing === 'normal' ? 'leading-normal' : lineSpacing === 'loose' ? 'leading-loose' : 'leading-relaxed';
    const correctCount = activePassage.questions.filter((q) => answers[q.id] === q.correctIndex).length;

    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              setActiveId(null);
              setAnswers({});
              setSubmitted(false);
            }}
            className="inline-flex min-h-[40px] items-center gap-2 text-sm text-[#C4CDD3] hover:text-[#20D6C2] cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>All passages</span>
          </button>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => toggleFavorite(activePassage.id)}
              className={secondaryBtnClass}
            >
              <Bookmark className="h-4 w-4" fill={progress?.favorite ? '#20D6C2' : 'none'} />
              <span>{progress?.favorite ? 'Saved' : 'Save favorite'}</span>
            </button>
            <button
              type="button"
              onClick={() => markCompleted(activePassage)}
              className={secondaryBtnClass}
            >
              <Check className="h-4 w-4" />
              <span>{progress?.completed ? 'Completed' : 'Mark complete'}</span>
            </button>
          </div>
        </div>

        <PageHeader
          title={activePassage.title}
          subtitle={`${activePassage.format} · ${activePassage.difficulty} · ${activePassage.estimatedMinutes} min read`}
        />

        {/* Reading controls */}
        <div className="rounded-xl bg-[#17242D] px-4 py-3 flex flex-wrap items-center justify-between gap-4 text-xs text-[#C4CDD3]">
          <span>Tap any word inside the passage to highlight it for review.</span>
          <div className="flex flex-wrap items-center gap-4">
            <label className="flex items-center gap-2">
              <span>Size:</span>
              <input
                type="range"
                min={14}
                max={22}
                value={fontPx}
                onChange={(e) => setFontPx(Number(e.target.value))}
                className="accent-[#20D6C2]"
              />
              <span className="tabular-nums w-8">{fontPx}px</span>
            </label>
            <label className="flex items-center gap-2">
              <span>Spacing:</span>
              <select
                value={lineSpacing}
                onChange={(e) => setLineSpacing(e.target.value as 'normal' | 'relaxed' | 'loose')}
                className="rounded-lg bg-[#101820] px-2.5 py-1.5 text-xs text-[#F5F8FA]"
              >
                <option value="normal">Compact</option>
                <option value="relaxed">Relaxed</option>
                <option value="loose">Wide</option>
              </select>
            </label>
          </div>
        </div>

        <article className={`rounded-2xl bg-[#17242D] p-5 sm:p-8 space-y-5 max-w-3xl ${leadingClass}`} style={{ fontSize: `${fontPx}px` }}>
          {activePassage.body.map((para, pIdx) => (
            <p key={pIdx} className="text-[#F5F8FA]">
              {para.split(/\s+/).map((token, wIdx) => {
                const clean = token.toLowerCase().replace(/[^a-z'-]/g, '');
                const isMarked = clean.length >= 2 && highlighted.includes(clean);
                return (
                  <span key={`${pIdx}-${wIdx}`}>
                    <button
                      type="button"
                      onClick={() => toggleHighlight(activePassage.id, token)}
                      className={`inline text-left rounded px-0.5 transition-colors cursor-pointer ${
                        isMarked ? 'bg-[#20D6C2]/25 text-[#20D6C2]' : 'hover:bg-[#101820]'
                      }`}
                    >
                      {token}
                    </button>{' '}
                  </span>
                );
              })}
            </p>
          ))}
        </article>

        {/* Vocabulary list + Highlighted words */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-2xl bg-[#17242D] p-5 space-y-3">
            <h2 className="text-base font-semibold text-[#F5F8FA]">Key vocabulary</h2>
            <ul className="divide-y divide-[#F5F8FA]/8">
              {activePassage.vocabulary.map((v) => (
                <li key={v.word} className="py-2 text-sm flex flex-col sm:flex-row sm:justify-between gap-1">
                  <span className="font-medium text-[#20D6C2]">{v.word}</span>
                  <span className="text-[#C4CDD3] text-xs sm:text-right">{v.meaning}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-2xl bg-[#17242D] p-5 space-y-3">
            <h2 className="text-base font-semibold text-[#F5F8FA]">Words to review ({highlighted.length})</h2>
            {highlighted.length === 0 ? (
              <p className="text-xs text-[#87949C]">Tap words inside the text above to save them for quick review.</p>
            ) : (
              <p className="text-sm leading-relaxed text-[#C4CDD3]">{highlighted.join(' · ')}</p>
            )}
          </div>
        </div>

        {/* Comprehension Quiz */}
        <div className="rounded-2xl bg-[#17242D] p-5 sm:p-6 space-y-5">
          <h2 className="text-base font-semibold text-[#F5F8FA]">Comprehension questions</h2>
          {activePassage.questions.map((q, idx) => (
            <div key={q.id} className="space-y-2.5">
              <p className="text-sm font-medium text-[#F5F8FA]">
                {idx + 1}. {q.question}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {q.options.map((opt, oIdx) => {
                  const chosen = answers[q.id] === oIdx;
                  const isRight = q.correctIndex === oIdx;
                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={submitted}
                      onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: oIdx }))}
                      className={`min-h-[44px] rounded-xl px-4 text-left text-sm transition-colors cursor-pointer ${
                        submitted && isRight
                          ? 'bg-[#45C996]/20 border border-[#45C996] text-[#F5F8FA]'
                          : submitted && chosen && !isRight
                          ? 'bg-[#E86A6A]/20 border border-[#E86A6A] text-[#F5F8FA]'
                          : chosen
                          ? 'bg-[#20D6C2] text-[#101820] font-medium'
                          : 'bg-[#101820] border border-[#F5F8FA]/10 text-[#C4CDD3] hover:text-[#F5F8FA]'
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
              {submitted && (
                <p className="text-xs text-[#87949C] flex items-center gap-1.5">
                  {answers[q.id] === q.correctIndex ? (
                    <Check className="h-4 w-4 text-[#45C996]" />
                  ) : (
                    <X className="h-4 w-4 text-[#E86A6A]" />
                  )}
                  <span>{q.explanation}</span>
                </p>
              )}
            </div>
          ))}
          {!submitted ? (
            <button
              type="button"
              disabled={Object.keys(answers).length < activePassage.questions.length}
              onClick={() => {
                const score = Math.round((correctCount / activePassage.questions.length) * 100);
                setSubmitted(true);
                markCompleted(activePassage, score);
              }}
              className={primaryBtnClass}
            >
              Submit answers
            </button>
          ) : (
            <p className="text-sm font-medium text-[#20D6C2] tabular-nums">
              Final score: {correctCount} / {activePassage.questions.length} ({Math.round((correctCount / activePassage.questions.length) * 100)}%)
            </p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reading Center"
        subtitle="Structured offline library with adjustable text, word highlighting, favorites, and comprehension quizzes."
      />

      <div className="flex items-center gap-2 p-1 rounded-xl bg-[#17242D] w-fit">
        <button
          type="button"
          onClick={() => setFilterFavorites(false)}
          className={`min-h-[38px] px-4 rounded-lg text-xs font-medium cursor-pointer ${
            !filterFavorites ? 'bg-[#20D6C2] text-[#101820]' : 'text-[#C4CDD3] hover:text-[#F5F8FA]'
          }`}
        >
          All passages ({READING_PASSAGES.length})
        </button>
        <button
          type="button"
          onClick={() => setFilterFavorites(true)}
          className={`min-h-[38px] px-4 rounded-lg text-xs font-medium cursor-pointer ${
            filterFavorites ? 'bg-[#20D6C2] text-[#101820]' : 'text-[#C4CDD3] hover:text-[#F5F8FA]'
          }`}
        >
          Favorites
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {list.map((p) => {
          const prog = db.readingProgress[p.id];
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => {
                setActiveId(p.id);
                setStartedAt(Date.now());
              }}
              className="text-left rounded-2xl bg-[#17242D] hover:bg-[#1D2C37] transition-colors p-5 space-y-2.5 cursor-pointer"
            >
              <div className="flex items-center justify-between text-xs text-[#87949C]">
                <span>
                  {p.format} · {p.difficulty} · {p.estimatedMinutes} min
                </span>
                <span className="text-[#20D6C2]">
                  {prog?.completed ? (prog.bestScore !== undefined ? `${prog.bestScore}%` : 'Done') : prog?.favorite ? 'Saved' : ''}
                </span>
              </div>
              <h2 className="text-base font-semibold text-[#F5F8FA]">{p.title}</h2>
              <p className="text-xs text-[#C4CDD3] line-clamp-2">{p.body[0]}</p>
            </button>
          );
        })}
      </div>
    </div>
  );
}
