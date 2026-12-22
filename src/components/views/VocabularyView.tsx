import { useMemo, useState } from 'react';
import { Plus, Search, Trash2, Edit3, Star, Volume2, RotateCcw, Check, X } from 'lucide-react';
import { INITIAL_VOCAB_CATEGORIES } from '../../data/vocabularyData';
import type {
  Difficulty,
  LinguaDatabase,
  VocabStatus,
  VocabularyItem,
} from '../../types/lingua';
import { computeNextVocabProgress, getWordsWaitingForReview, normalizeAnswer } from '../../utils/smartMemory';
import { getOfflineVoiceStatus, speakOffline } from '../../utils/offlineSpeech';
import {
  ConfirmDialog,
  EmptyState,
  Modal,
  PageHeader,
  inputClass,
  primaryBtnClass,
  secondaryBtnClass,
} from '../ui/Primitives';

type VocabTab = 'library' | 'practice';

type LearningMode =
  | 'flashcards'
  | 'recognition'
  | 'multiple-choice'
  | 'type-missing'
  | 'match'
  | 'complete-sentence'
  | 'choose-word'
  | 'spelling'
  | 'review-difficult';

const LEARNING_MODES: { id: LearningMode; label: string; desc: string }[] = [
  { id: 'flashcards', label: 'Flashcards', desc: 'Reveal definitions and rate recall.' },
  { id: 'recognition', label: 'Word recognition', desc: 'Pick the word matching a clue.' },
  { id: 'multiple-choice', label: 'Multiple choice', desc: 'Select the right definition.' },
  { id: 'type-missing', label: 'Type the missing word', desc: 'Fill in the blank from memory.' },
  { id: 'match', label: 'Match words & definitions', desc: 'Pair 4 words with meanings.' },
  { id: 'complete-sentence', label: 'Complete sentences', desc: 'Pick the best word in context.' },
  { id: 'choose-word', label: 'Choose the correct word', desc: 'Decide between two meanings.' },
  { id: 'spelling', label: 'Spelling practice', desc: 'Type the word accurately.' },
  { id: 'review-difficult', label: 'Review difficult words', desc: 'Focus on missed & starred items.' },
];

function shuffle<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function buildBlankSentence(item: VocabularyItem): string {
  const regex = new RegExp(`\\b${item.word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
  if (regex.test(item.example)) {
    return item.example.replace(regex, '_____');
  }
  return `${item.definition} → _____`;
}

export function VocabularyView({
  db,
  onUpdateDb,
  onLogSession,
}: {
  db: LinguaDatabase;
  onUpdateDb: (updater: (prev: LinguaDatabase) => LinguaDatabase) => void;
  onLogSession: (title: string, items: number, durationSec: number, score?: number) => void;
}) {
  const [tab, setTab] = useState<VocabTab>('practice');
  const [search, setSearch] = useState('');
  const [topicFilter, setTopicFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState<'All' | VocabStatus>('All');
  const [difficultyFilter, setDifficultyFilter] = useState<'All' | Difficulty>('All');
  const [sortBy, setSortBy] = useState<'word' | 'date' | 'difficulty'>('word');

  const [wordModalOpen, setWordModalOpen] = useState(false);
  const [editingWord, setEditingWord] = useState<VocabularyItem | null>(null);
  const [formWord, setFormWord] = useState('');
  const [formDef, setFormDef] = useState('');
  const [formExample, setFormExample] = useState('');
  const [formTopic, setFormTopic] = useState<string>(INITIAL_VOCAB_CATEGORIES[0]);
  const [formDiff, setFormDiff] = useState<Difficulty>('Beginner');

  const [categoryModalOpen, setCategoryModalOpen] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<VocabularyItem | null>(null);
  const [voiceNotice, setVoiceNotice] = useState<string | null>(null);

  // Practice state
  const [mode, setMode] = useState<LearningMode>('flashcards');
  const [sessionIndex, setSessionIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [typedInput, setTypedInput] = useState('');
  const [feedback, setFeedback] = useState<{ correct: boolean; message: string } | null>(null);
  const [sessionScore, setSessionScore] = useState({ correct: 0, total: 0 });
  const [matchSelectedWord, setMatchSelectedWord] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [matchError, setMatchError] = useState<string | null>(null);
  const [sessionStartedAt, setSessionStartedAt] = useState<number>(() => Date.now());
  const [deckSeed, setDeckSeed] = useState(0);

  const allCategories = useMemo(
    () => Array.from(new Set([...INITIAL_VOCAB_CATEGORIES, ...db.customCategories])),
    [db.customCategories]
  );

  const filteredWords = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = db.vocabulary.filter((item) => {
      if (topicFilter !== 'All' && item.topic !== topicFilter) return false;
      if (difficultyFilter !== 'All' && item.difficulty !== difficultyFilter) return false;
      const st = db.vocabProgress[item.id]?.status ?? 'New';
      if (statusFilter !== 'All' && st !== statusFilter) return false;
      if (
        q &&
        !item.word.toLowerCase().includes(q) &&
        !item.definition.toLowerCase().includes(q) &&
        !item.topic.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });

    const diffRank: Record<Difficulty, number> = {
      Beginner: 1,
      Elementary: 2,
      Intermediate: 3,
      Advanced: 4,
    };

    return list.sort((a, b) => {
      if (sortBy === 'date') return b.dateAdded - a.dateAdded;
      if (sortBy === 'difficulty') return diffRank[a.difficulty] - diffRank[b.difficulty];
      return a.word.localeCompare(b.word);
    });
  }, [db.vocabulary, db.vocabProgress, search, topicFilter, statusFilter, difficultyFilter, sortBy]);

  const practicePool = useMemo(() => {
    const waitingIds = new Set(getWordsWaitingForReview(db));
    const difficult = db.vocabulary.filter(
      (w) => waitingIds.has(w.id) || w.extraPractice || db.vocabProgress[w.id]?.status === 'Needs review'
    );
    const base = mode === 'review-difficult' ? difficult : db.vocabulary;
    if (base.length === 0) return [];
    // Prioritize unmastered or due words deterministically before shuffling
    const scored = shuffle(base).sort((a, b) => {
      const pa = db.vocabProgress[a.id];
      const pb = db.vocabProgress[b.id];
      const aPri = pa?.status === 'Needs review' ? 0 : a.extraPractice ? 1 : pa?.status === 'Mastered' ? 4 : 2;
      const bPri = pb?.status === 'Needs review' ? 0 : b.extraPractice ? 1 : pb?.status === 'Mastered' ? 4 : 2;
      return aPri - bPri;
    });
    return scored.slice(0, Math.min(8, scored.length));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, deckSeed, db.vocabulary.length]);

  const currentWord = practicePool[sessionIndex] ?? null;

  const mcOptions = useMemo(() => {
    if (!currentWord) return [];
    const others = shuffle(db.vocabulary.filter((w) => w.id !== currentWord.id)).slice(0, mode === 'choose-word' ? 1 : 3);
    return shuffle([currentWord, ...others]);
  }, [currentWord, mode, db.vocabulary]);

  const matchBatch = useMemo(() => {
    const batch = practicePool.slice(0, 4);
    return {
      words: batch,
      definitions: shuffle(batch),
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [practicePool, deckSeed]);

  const handlePronounce = (text: string) => {
    if (!db.settings.soundEnabled) {
      setVoiceNotice('Sound is muted in Settings.');
      return;
    }
    const status = getOfflineVoiceStatus();
    if (!status.hasLocalEnglishVoice) {
      setVoiceNotice('No offline English voice is installed on this device browser. Audio playback requires a local English TTS voice.');
      return;
    }
    setVoiceNotice(null);
    speakOffline(text, db.settings.speechRate, undefined, undefined, () => {
      setVoiceNotice('Offline speech voice is unavailable on this device.');
    });
  };

  const recordAnswer = (word: VocabularyItem, isCorrect: boolean) => {
    onUpdateDb((prev) => ({
      ...prev,
      vocabProgress: {
        ...prev.vocabProgress,
        [word.id]: computeNextVocabProgress(prev.vocabProgress[word.id], word.id, isCorrect),
      },
    }));
    const nextCorrect = sessionScore.correct + (isCorrect ? 1 : 0);
    const nextTotal = sessionScore.total + 1;
    setSessionScore({ correct: nextCorrect, total: nextTotal });
    setFeedback({
      correct: isCorrect,
      message: isCorrect
        ? `Correct — "${word.word}" scheduled for later review.`
        : `Review needed — "${word.word}": ${word.definition}`,
    });
  };

  const goNext = () => {
    setFeedback(null);
    setRevealed(false);
    setTypedInput('');
    if (sessionIndex + 1 >= practicePool.length) {
      const durationSec = Math.max(15, Math.round((Date.now() - sessionStartedAt) / 1000));
      const pct = sessionScore.total > 0 ? Math.round((sessionScore.correct / sessionScore.total) * 100) : 100;
      onLogSession(`Vocabulary: ${LEARNING_MODES.find((m) => m.id === mode)?.label ?? mode}`, sessionScore.total || practicePool.length, durationSec, pct);
      setSessionIndex(practicePool.length);
    } else {
      setSessionIndex((i) => i + 1);
    }
  };

  const restartMode = (nextMode: LearningMode) => {
    setMode(nextMode);
    setSessionIndex(0);
    setRevealed(false);
    setTypedInput('');
    setFeedback(null);
    setSessionScore({ correct: 0, total: 0 });
    setMatchSelectedWord(null);
    setMatchedIds([]);
    setMatchError(null);
    setSessionStartedAt(Date.now());
    setDeckSeed((s) => s + 1);
  };

  const openAddWord = () => {
    setEditingWord(null);
    setFormWord('');
    setFormDef('');
    setFormExample('');
    setFormTopic(allCategories[0]);
    setFormDiff('Beginner');
    setWordModalOpen(true);
  };

  const openEditWord = (item: VocabularyItem) => {
    setEditingWord(item);
    setFormWord(item.word);
    setFormDef(item.definition);
    setFormExample(item.example);
    setFormTopic(item.topic);
    setFormDiff(item.difficulty);
    setWordModalOpen(true);
  };

  const saveWord = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formWord.trim() || !formDef.trim()) return;
    onUpdateDb((prev) => {
      if (editingWord) {
        return {
          ...prev,
          vocabulary: prev.vocabulary.map((w) =>
            w.id === editingWord.id
              ? { ...w, word: formWord.trim(), definition: formDef.trim(), example: formExample.trim(), topic: formTopic, difficulty: formDiff }
              : w
          ),
        };
      }
      const next: VocabularyItem = {
        id: `usr-${Date.now()}`,
        word: formWord.trim(),
        definition: formDef.trim(),
        example: formExample.trim(),
        topic: formTopic,
        difficulty: formDiff,
        dateAdded: Date.now(),
        isCustom: true,
      };
      return { ...prev, vocabulary: [next, ...prev.vocabulary] };
    });
    setWordModalOpen(false);
  };

  const toggleExtraPractice = (wordId: string) => {
    onUpdateDb((prev) => ({
      ...prev,
      vocabulary: prev.vocabulary.map((w) => (w.id === wordId ? { ...w, extraPractice: !w.extraPractice } : w)),
    }));
  };

  const confirmDeleteWord = () => {
    if (!deleteTarget) return;
    onUpdateDb((prev) => {
      const nextProgress = { ...prev.vocabProgress };
      delete nextProgress[deleteTarget.id];
      return {
        ...prev,
        vocabulary: prev.vocabulary.filter((w) => w.id !== deleteTarget.id),
        vocabProgress: nextProgress,
      };
    });
    setDeleteTarget(null);
  };

  const saveCustomCategory = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newCategoryName.trim();
    if (!trimmed) return;
    onUpdateDb((prev) => ({
      ...prev,
      customCategories: prev.customCategories.includes(trimmed) ? prev.customCategories : [...prev.customCategories, trimmed],
    }));
    setNewCategoryName('');
    setCategoryModalOpen(false);
  };

  const waitingCount = getWordsWaitingForReview(db).length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Vocabulary Lab"
        subtitle={`${db.vocabulary.length} words · ${allCategories.length} categories · ${waitingCount} waiting for review`}
        action={
          <div className="flex items-center gap-2">
            <button type="button" onClick={openAddWord} className={primaryBtnClass}>
              <Plus className="h-4 w-4" />
              <span>Add word</span>
            </button>
          </div>
        }
      />

      {/* Primary tab selector */}
      <div className="flex items-center gap-2 p-1 rounded-xl bg-[#17242D] w-fit">
        <button
          type="button"
          onClick={() => setTab('practice')}
          className={`min-h-[40px] px-4 rounded-lg text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
            tab === 'practice' ? 'bg-[#20D6C2] text-[#101820]' : 'text-[#C4CDD3] hover:text-[#F5F8FA]'
          }`}
        >
          Learning modes (9)
        </button>
        <button
          type="button"
          onClick={() => setTab('library')}
          className={`min-h-[40px] px-4 rounded-lg text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
            tab === 'library' ? 'bg-[#20D6C2] text-[#101820]' : 'text-[#C4CDD3] hover:text-[#F5F8FA]'
          }`}
        >
          Word library
        </button>
      </div>

      {voiceNotice && (
        <div className="rounded-xl bg-[#17242D] border border-[#E5B45C]/40 px-4 py-3 text-xs text-[#E5B45C] flex items-center justify-between gap-3">
          <span>{voiceNotice}</span>
          <button
            type="button"
            onClick={() => setVoiceNotice(null)}
            className="text-[#C4CDD3] hover:text-[#F5F8FA] cursor-pointer"
            aria-label="Dismiss notice"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {tab === 'practice' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Mode selector */}
          <div className="lg:col-span-4 space-y-2">
            {LEARNING_MODES.map((m) => {
              const active = mode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => restartMode(m.id)}
                  className={`w-full min-h-[54px] text-left rounded-xl px-4 py-3 transition-colors cursor-pointer ${
                    active ? 'bg-[#1D2C37] border border-[#20D6C2]/60 text-[#F5F8FA]' : 'bg-[#17242D] border border-transparent text-[#C4CDD3] hover:bg-[#1D2C37]'
                  }`}
                >
                  <p className="text-sm font-medium">{m.label}</p>
                  <p className="text-xs text-[#87949C] mt-0.5">{m.desc}</p>
                </button>
              );
            })}
          </div>

          {/* Active exercise stage */}
          <div className="lg:col-span-8">
            {practicePool.length === 0 ? (
              <EmptyState
                title={mode === 'review-difficult' ? 'No difficult words waiting' : 'No words available'}
                description={
                  mode === 'review-difficult'
                    ? 'Words you miss or mark for extra practice will appear here automatically.'
                    : 'Add words to your library to begin practicing.'
                }
                action={
                  <button type="button" onClick={() => restartMode('flashcards')} className={primaryBtnClass}>
                    Open flashcards
                  </button>
                }
              />
            ) : mode === 'match' ? (
              <div className="rounded-2xl bg-[#17242D] p-5 sm:p-6 space-y-5">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-semibold text-[#F5F8FA]">Match words with definitions</h2>
                    <p className="text-xs text-[#87949C] mt-0.5">Tap a word, then tap its matching English definition.</p>
                  </div>
                  <button type="button" onClick={() => restartMode('match')} className={secondaryBtnClass}>
                    <RotateCcw className="h-4 w-4" />
                    <span>New set</span>
                  </button>
                </div>

                {matchError && <p className="text-xs text-[#E86A6A]">{matchError}</p>}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2.5">
                    <p className="text-xs text-[#87949C]">Words</p>
                    {matchBatch.words.map((w) => {
                      const done = matchedIds.includes(w.id);
                      const selected = matchSelectedWord === w.id;
                      return (
                        <button
                          key={w.id}
                          type="button"
                          disabled={done}
                          onClick={() => {
                            setMatchSelectedWord(w.id);
                            setMatchError(null);
                          }}
                          className={`w-full min-h-[52px] rounded-xl px-4 text-left text-sm font-medium transition-colors cursor-pointer ${
                            done
                              ? 'bg-[#101820] text-[#45C996] opacity-70 cursor-default'
                              : selected
                              ? 'bg-[#20D6C2] text-[#101820]'
                              : 'bg-[#101820] text-[#F5F8FA] hover:bg-[#1D2C37]'
                          }`}
                        >
                          {done ? `Matched: ${w.word}` : w.word}
                        </button>
                      );
                    })}
                  </div>
                  <div className="space-y-2.5">
                    <p className="text-xs text-[#87949C]">Definitions</p>
                    {matchBatch.definitions.map((d) => {
                      const done = matchedIds.includes(d.id);
                      return (
                        <button
                          key={d.id}
                          type="button"
                          disabled={done || !matchSelectedWord}
                          onClick={() => {
                            if (!matchSelectedWord) return;
                            if (matchSelectedWord === d.id) {
                              const nextMatched = [...matchedIds, d.id];
                              setMatchedIds(nextMatched);
                              setMatchSelectedWord(null);
                              setMatchError(null);
                              recordAnswer(d, true);
                              if (nextMatched.length === matchBatch.words.length) {
                                onLogSession('Vocabulary: Matching', matchBatch.words.length, Math.max(15, Math.round((Date.now() - sessionStartedAt) / 1000)), 100);
                              }
                            } else {
                              setMatchError('Not a match — try another definition.');
                              const wrongItem = matchBatch.words.find((w) => w.id === matchSelectedWord);
                              if (wrongItem) recordAnswer(wrongItem, false);
                            }
                          }}
                          className={`w-full min-h-[52px] rounded-xl px-4 py-2.5 text-left text-xs leading-snug transition-colors cursor-pointer ${
                            done
                              ? 'bg-[#101820] text-[#45C996] opacity-70 cursor-default'
                              : 'bg-[#101820] text-[#C4CDD3] hover:text-[#F5F8FA] hover:bg-[#1D2C37] disabled:opacity-50'
                          }`}
                        >
                          {d.definition}
                        </button>
                      );
                    })}
                  </div>
                </div>
                {matchedIds.length === matchBatch.words.length && (
                  <div className="pt-3 border-t border-[#F5F8FA]/10 flex items-center justify-between gap-3">
                    <span className="text-sm text-[#45C996]">All pairs matched and saved to Smart Memory.</span>
                    <button type="button" onClick={() => restartMode('match')} className={primaryBtnClass}>
                      Next set
                    </button>
                  </div>
                )}
              </div>
            ) : sessionIndex >= practicePool.length ? (
              <div className="rounded-2xl bg-[#17242D] p-6 sm:p-8 text-center space-y-4">
                <p className="text-xs font-medium text-[#20D6C2]">Session complete</p>
                <h2 className="text-2xl font-semibold text-[#F5F8FA] tabular-nums">
                  {sessionScore.correct} / {sessionScore.total} correct
                </h2>
                <p className="text-sm text-[#87949C] max-w-md mx-auto">
                  Every answer has updated your local Smart Memory review intervals. Missed words will return sooner.
                </p>
                <div className="pt-2 flex justify-center gap-3">
                  <button type="button" onClick={() => restartMode(mode)} className={primaryBtnClass}>
                    Practice another round
                  </button>
                </div>
              </div>
            ) : currentWord ? (
              <div className="rounded-2xl bg-[#17242D] p-5 sm:p-6 space-y-5">
                <div className="flex items-center justify-between text-xs text-[#87949C]">
                  <span>
                    {LEARNING_MODES.find((m) => m.id === mode)?.label} · {currentWord.topic} · {currentWord.difficulty}
                  </span>
                  <span className="tabular-nums">
                    {sessionIndex + 1} / {practicePool.length}
                  </span>
                </div>

                {/* Flashcards */}
                {mode === 'flashcards' || mode === 'review-difficult' ? (
                  <div className="space-y-5">
                    <div className="rounded-xl bg-[#101820] p-6 text-center space-y-3">
                      <p className="text-3xl font-semibold text-[#F5F8FA]">{currentWord.word}</p>
                      <button
                        type="button"
                        onClick={() => handlePronounce(currentWord.word)}
                        className="inline-flex min-h-[40px] items-center gap-1.5 text-xs text-[#20D6C2] hover:underline cursor-pointer"
                      >
                        <Volume2 className="h-4 w-4" />
                        <span>Pronounce offline</span>
                      </button>
                      {revealed ? (
                        <div className="pt-4 border-t border-[#F5F8FA]/10 space-y-2 text-left sm:text-center">
                          <p className="text-base text-[#F5F8FA]">{currentWord.definition}</p>
                          <p className="text-sm text-[#87949C] italic">“{currentWord.example}”</p>
                          <p className="text-xs text-[#C4CDD3]">
                            Status: {db.vocabProgress[currentWord.id]?.status ?? 'New'}
                          </p>
                        </div>
                      ) : (
                        <p className="pt-2 text-xs text-[#87949C]">Try recalling the definition before revealing.</p>
                      )}
                    </div>

                    {!revealed ? (
                      <button type="button" onClick={() => setRevealed(true)} className={`${primaryBtnClass} w-full`}>
                        Reveal definition
                      </button>
                    ) : !feedback ? (
                      <div className="grid grid-cols-2 gap-3">
                        <button
                          type="button"
                          onClick={() => recordAnswer(currentWord, false)}
                          className="min-h-[48px] rounded-xl bg-[#101820] border border-[#E86A6A]/50 text-sm font-medium text-[#E86A6A] hover:bg-[#E86A6A]/10 transition-colors cursor-pointer"
                        >
                          Needs review
                        </button>
                        <button
                          type="button"
                          onClick={() => recordAnswer(currentWord, true)}
                          className="min-h-[48px] rounded-xl bg-[#20D6C2] text-sm font-semibold text-[#101820] hover:bg-[#17A898] transition-colors cursor-pointer"
                        >
                          I knew it
                        </button>
                      </div>
                    ) : null}
                  </div>
                ) : mode === 'multiple-choice' || mode === 'choose-word' || mode === 'recognition' || mode === 'complete-sentence' ? (
                  <div className="space-y-4">
                    <div className="rounded-xl bg-[#101820] p-5">
                      <p className="text-xs text-[#87949C] mb-2">
                        {mode === 'complete-sentence'
                          ? 'Complete the sentence:'
                          : mode === 'recognition'
                          ? 'Which word matches this definition?'
                          : 'Choose the correct answer:'}
                      </p>
                      <p className="text-lg font-medium text-[#F5F8FA]">
                        {mode === 'complete-sentence'
                          ? buildBlankSentence(currentWord)
                          : mode === 'recognition'
                          ? currentWord.definition
                          : currentWord.word}
                      </p>
                    </div>
                    <div className="grid grid-cols-1 gap-2.5">
                      {mcOptions.map((opt) => {
                        const isPickedCorrect = feedback && opt.id === currentWord.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            disabled={Boolean(feedback)}
                            onClick={() => recordAnswer(currentWord, opt.id === currentWord.id)}
                            className={`min-h-[48px] rounded-xl px-4 py-3 text-left text-sm transition-colors cursor-pointer ${
                              isPickedCorrect
                                ? 'bg-[#45C996]/20 border border-[#45C996] text-[#F5F8FA]'
                                : 'bg-[#101820] border border-[#F5F8FA]/10 text-[#C4CDD3] hover:text-[#F5F8FA] hover:border-[#20D6C2]/60 disabled:cursor-default'
                            }`}
                          >
                            {mode === 'complete-sentence' || mode === 'recognition' ? opt.word : opt.definition}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ) : (
                  /* Type missing word / Spelling practice */
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (feedback || !typedInput.trim()) return;
                      const ok = normalizeAnswer(typedInput) === normalizeAnswer(currentWord.word);
                      recordAnswer(currentWord, ok);
                    }}
                    className="space-y-4"
                  >
                    <div className="rounded-xl bg-[#101820] p-5 space-y-2">
                      <p className="text-xs text-[#87949C]">
                        {mode === 'spelling' ? 'Spell the word from its definition:' : 'Type the missing English word:'}
                      </p>
                      <p className="text-base text-[#F5F8FA]">
                        {mode === 'type-missing' ? buildBlankSentence(currentWord) : currentWord.definition}
                      </p>
                      {mode === 'spelling' && (
                        <button
                          type="button"
                          onClick={() => handlePronounce(currentWord.word)}
                          className="inline-flex min-h-[36px] items-center gap-1.5 text-xs text-[#20D6C2] hover:underline cursor-pointer"
                        >
                          <Volume2 className="h-4 w-4" />
                          <span>Hear word (if local voice installed)</span>
                        </button>
                      )}
                      <p className="text-xs text-[#87949C]">
                        Hint: {currentWord.word[0].toUpperCase()} ({currentWord.word.length} letters)
                      </p>
                    </div>
                    <input
                      type="text"
                      value={typedInput}
                      onChange={(e) => setTypedInput(e.target.value)}
                      disabled={Boolean(feedback)}
                      placeholder="Type the English word..."
                      className={inputClass}
                      autoComplete="off"
                    />
                    {!feedback && (
                      <button type="submit" disabled={!typedInput.trim()} className={primaryBtnClass}>
                        Check spelling
                      </button>
                    )}
                  </form>
                )}

                {feedback && (
                  <div className="pt-4 border-t border-[#F5F8FA]/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-start gap-2.5">
                      {feedback.correct ? (
                        <Check className="h-5 w-5 text-[#45C996] shrink-0 mt-0.5" />
                      ) : (
                        <X className="h-5 w-5 text-[#E86A6A] shrink-0 mt-0.5" />
                      )}
                      <p className="text-sm text-[#C4CDD3]">{feedback.message}</p>
                    </div>
                    <button type="button" onClick={goNext} className={primaryBtnClass}>
                      {sessionIndex + 1 >= practicePool.length ? 'Finish round' : 'Next word'}
                    </button>
                  </div>
                )}
              </div>
            ) : null}
          </div>
        </div>
      ) : (
        /* Library Tab */
        <div className="space-y-5">
          <div className="rounded-2xl bg-[#17242D] p-4 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              <div className="relative lg:col-span-2">
                <Search className="h-4 w-4 text-[#87949C] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search word, definition, topic..."
                  className={`${inputClass} pl-10`}
                />
              </div>
              <select
                value={topicFilter}
                onChange={(e) => setTopicFilter(e.target.value)}
                className={inputClass}
                aria-label="Filter by topic"
              >
                <option value="All">All topics ({allCategories.length})</option>
                {allCategories.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as 'All' | VocabStatus)}
                className={inputClass}
                aria-label="Filter by learning status"
              >
                <option value="All">All statuses</option>
                <option value="New">New</option>
                <option value="Learning">Learning</option>
                <option value="Needs review">Needs review</option>
                <option value="Almost mastered">Almost mastered</option>
                <option value="Mastered">Mastered</option>
              </select>
              <select
                value={difficultyFilter}
                onChange={(e) => setDifficultyFilter(e.target.value as 'All' | Difficulty)}
                className={inputClass}
                aria-label="Filter by difficulty"
              >
                <option value="All">All levels</option>
                <option value="Beginner">Beginner</option>
                <option value="Elementary">Elementary</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#87949C]">
              <span className="tabular-nums">{filteredWords.length} words shown</span>
              <div className="flex items-center gap-3">
                <label className="flex items-center gap-2">
                  <span>Sort:</span>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as 'word' | 'date' | 'difficulty')}
                    className="rounded-lg bg-[#101820] px-2.5 py-1.5 text-xs text-[#F5F8FA]"
                  >
                    <option value="word">A–Z</option>
                    <option value="date">Date added</option>
                    <option value="difficulty">Difficulty</option>
                  </select>
                </label>
                <button
                  type="button"
                  onClick={() => setCategoryModalOpen(true)}
                  className="text-[#20D6C2] hover:underline cursor-pointer"
                >
                  New category
                </button>
              </div>
            </div>
          </div>

          {filteredWords.length === 0 ? (
            <EmptyState
              title="No matching words"
              description="Try clearing your search or filters, or add a new personal word."
            />
          ) : (
            <div className="rounded-2xl bg-[#17242D] divide-y divide-[#F5F8FA]/8">
              {filteredWords.map((item) => {
                const prog = db.vocabProgress[item.id];
                const status = prog?.status ?? 'New';
                return (
                  <div key={item.id} className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-baseline gap-2">
                        <span className="text-base font-semibold text-[#F5F8FA]">{item.word}</span>
                        <span className="text-xs text-[#87949C]">
                          {item.topic} · {item.difficulty} · {status}
                          {item.extraPractice ? ' · Extra practice' : ''}
                        </span>
                      </div>
                      <p className="text-sm text-[#C4CDD3]">{item.definition}</p>
                      {item.example && <p className="text-xs text-[#87949C] italic">“{item.example}”</p>}
                      {prog && (
                        <p className="text-[11px] text-[#87949C] tabular-nums">
                          {prog.correctCount} right · {prog.incorrectCount} missed · Streak {prog.consecutiveCorrect}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => handlePronounce(item.word)}
                        aria-label={`Pronounce ${item.word}`}
                        className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-xl text-[#87949C] hover:text-[#20D6C2] hover:bg-[#101820] cursor-pointer"
                      >
                        <Volume2 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleExtraPractice(item.id)}
                        aria-label={`Mark ${item.word} for extra practice`}
                        className={`min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-xl hover:bg-[#101820] cursor-pointer ${
                          item.extraPractice ? 'text-[#E5B45C]' : 'text-[#87949C] hover:text-[#F5F8FA]'
                        }`}
                      >
                        <Star className="h-4 w-4" fill={item.extraPractice ? 'currentColor' : 'none'} />
                      </button>
                      <button
                        type="button"
                        onClick={() => openEditWord(item)}
                        aria-label={`Edit ${item.word}`}
                        className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-xl text-[#87949C] hover:text-[#F5F8FA] hover:bg-[#101820] cursor-pointer"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(item)}
                        aria-label={`Delete ${item.word}`}
                        className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-xl text-[#87949C] hover:text-[#E86A6A] hover:bg-[#101820] cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Add / Edit Word Modal */}
      <Modal
        open={wordModalOpen}
        title={editingWord ? 'Edit vocabulary word' : 'Add vocabulary word'}
        onClose={() => setWordModalOpen(false)}
      >
        <form onSubmit={saveWord} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs text-[#C4CDD3]">English word</label>
            <input
              required
              value={formWord}
              onChange={(e) => setFormWord(e.target.value)}
              placeholder="e.g., resilient"
              className={inputClass}
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs text-[#C4CDD3]">English definition</label>
            <input
              required
              value={formDef}
              onChange={(e) => setFormDef(e.target.value)}
              placeholder="Short, clear definition"
              className={inputClass}
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs text-[#C4CDD3]">Example sentence</label>
            <input
              value={formExample}
              onChange={(e) => setFormExample(e.target.value)}
              placeholder="Write a clear sentence using this word"
              className={inputClass}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs text-[#C4CDD3]">Topic</label>
              <select value={formTopic} onChange={(e) => setFormTopic(e.target.value)} className={inputClass}>
                {allCategories.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs text-[#C4CDD3]">Difficulty</label>
              <select value={formDiff} onChange={(e) => setFormDiff(e.target.value as Difficulty)} className={inputClass}>
                <option value="Beginner">Beginner</option>
                <option value="Elementary">Elementary</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>
          </div>
          <div className="pt-2 flex justify-end gap-3">
            <button type="button" onClick={() => setWordModalOpen(false)} className={secondaryBtnClass}>
              Cancel
            </button>
            <button type="submit" className={primaryBtnClass}>
              {editingWord ? 'Save changes' : 'Add word'}
            </button>
          </div>
        </form>
      </Modal>

      {/* New Category Modal */}
      <Modal
        open={categoryModalOpen}
        title="Create custom category"
        onClose={() => setCategoryModalOpen(false)}
      >
        <form onSubmit={saveCustomCategory} className="space-y-4">
          <input
            required
            value={newCategoryName}
            onChange={(e) => setNewCategoryName(e.target.value)}
            placeholder="e.g., Science, Literature"
            className={inputClass}
          />
          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => setCategoryModalOpen(false)} className={secondaryBtnClass}>
              Cancel
            </button>
            <button type="submit" className={primaryBtnClass}>
              Create category
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete vocabulary word"
        message={`Remove "${deleteTarget?.word ?? ''}" and its local learning history?`}
        confirmLabel="Delete"
        destructive
        onConfirm={confirmDeleteWord}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
