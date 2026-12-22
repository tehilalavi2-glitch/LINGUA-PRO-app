import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Play, Pause, RotateCcw, Upload, Volume2, Check, X } from 'lucide-react';
import { LISTENING_LESSONS } from '../../data/readingListeningData';
import type { Difficulty, LinguaDatabase, ListeningLesson } from '../../types/lingua';
import {
  getOfflineVoiceStatus,
  pauseSpeech,
  resumeSpeech,
  speakOffline,
  stopSpeech,
} from '../../utils/offlineSpeech';
import { PageHeader, primaryBtnClass, secondaryBtnClass } from '../ui/Primitives';

export function ListeningView({
  db,
  initialLessonId,
  onUpdateDb,
  onLogSession,
}: {
  db: LinguaDatabase;
  initialLessonId?: string;
  onUpdateDb: (updater: (prev: LinguaDatabase) => LinguaDatabase) => void;
  onLogSession: (title: string, items: number, durationSec: number, score?: number) => void;
}) {
  const [difficulty, setDifficulty] = useState<'All' | Difficulty>('All');
  const [activeId, setActiveId] = useState<string | null>(initialLessonId ?? null);
  const [showTranscript, setShowTranscript] = useState(false);
  const [speed, setSpeed] = useState(db.settings.speechRate || 0.95);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [importedAudioUrl, setImportedAudioUrl] = useState<string | null>(null);
  const [importedAudioName, setImportedAudioName] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [startedAt, setStartedAt] = useState(() => Date.now());

  const voiceStatus = getOfflineVoiceStatus();

  useEffect(() => {
    if (initialLessonId) setActiveId(initialLessonId);
  }, [initialLessonId]);

  useEffect(() => {
    return () => {
      stopSpeech();
      if (importedAudioUrl) URL.revokeObjectURL(importedAudioUrl);
    };
  }, [importedAudioUrl]);

  const activeLesson: ListeningLesson | null = LISTENING_LESSONS.find((l) => l.id === activeId) ?? null;

  const filteredLessons = LISTENING_LESSONS.filter(
    (l) => difficulty === 'All' || l.difficulty === difficulty
  );

  const handlePlayLesson = (lesson: ListeningLesson) => {
    setVoiceError(null);
    if (!db.settings.soundEnabled) {
      setVoiceError('Sound is muted in Settings. Enable sound to play audio.');
      return;
    }
    const ok = speakOffline(
      lesson.transcript,
      speed,
      () => {
        setIsPlaying(true);
        setIsPaused(false);
      },
      () => {
        setIsPlaying(false);
        setIsPaused(false);
      },
      () => {
        setIsPlaying(false);
        setVoiceError(
          'No offline English text-to-speech voice is installed on this device. You can still read the transcript, answer comprehension questions, or import a local MP3/WAV audio file below.'
        );
      }
    );
    if (ok) {
      onUpdateDb((prev) => {
        const cur = prev.listeningProgress[lesson.id] ?? { lessonId: lesson.id, completed: false, playCount: 0 };
        return {
          ...prev,
          listeningProgress: {
            ...prev.listeningProgress,
            [lesson.id]: { ...cur, playCount: cur.playCount + 1 },
          },
        };
      });
    }
  };

  const handlePauseResume = () => {
    if (!isPlaying) return;
    if (isPaused) {
      resumeSpeech();
      setIsPaused(false);
    } else {
      pauseSpeech();
      setIsPaused(true);
    }
  };

  const handleSubmitQuiz = () => {
    if (!activeLesson) return;
    const correct = activeLesson.questions.filter((q) => answers[q.id] === q.correctIndex).length;
    const score = Math.round((correct / activeLesson.questions.length) * 100);
    setQuizSubmitted(true);
    onUpdateDb((prev) => {
      const cur = prev.listeningProgress[activeLesson.id] ?? { lessonId: activeLesson.id, completed: false, playCount: 0 };
      return {
        ...prev,
        listeningProgress: {
          ...prev.listeningProgress,
          [activeLesson.id]: {
            ...cur,
            completed: true,
            bestScore: Math.max(cur.bestScore ?? 0, score),
            completedAt: Date.now(),
          },
        },
      };
    });
    onLogSession(`Listening: ${activeLesson.title}`, 1, Math.max(30, Math.round((Date.now() - startedAt) / 1000)), score);
  };

  const handleImportAudio = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (importedAudioUrl) URL.revokeObjectURL(importedAudioUrl);
    const url = URL.createObjectURL(file);
    setImportedAudioUrl(url);
    setImportedAudioName(file.name);
    setVoiceError(null);
  };

  if (activeLesson) {
    const correctCount = activeLesson.questions.filter((q) => answers[q.id] === q.correctIndex).length;
    return (
      <div className="space-y-6">
        <button
          type="button"
          onClick={() => {
            stopSpeech();
            setIsPlaying(false);
            setIsPaused(false);
            setActiveId(null);
            setAnswers({});
            setQuizSubmitted(false);
            setShowTranscript(false);
          }}
          className="inline-flex min-h-[40px] items-center gap-2 text-sm text-[#C4CDD3] hover:text-[#20D6C2] cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>All listening lessons</span>
        </button>

        <PageHeader
          title={activeLesson.title}
          subtitle={`${activeLesson.format} · ${activeLesson.difficulty} · ${activeLesson.durationLabel}`}
        />

        <div className="rounded-2xl bg-[#17242D] p-5 sm:p-6 space-y-5">
          <p className="text-sm text-[#C4CDD3]">{activeLesson.summary}</p>

          <div className="flex flex-wrap items-center gap-3">
            <button type="button" onClick={() => handlePlayLesson(activeLesson)} className={primaryBtnClass}>
              <Play className="h-4 w-4" />
              <span>{isPlaying ? 'Restart audio' : 'Play lesson'}</span>
            </button>
            <button
              type="button"
              onClick={handlePauseResume}
              disabled={!isPlaying}
              className={secondaryBtnClass}
            >
              {isPaused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
              <span>{isPaused ? 'Resume' : 'Pause'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                stopSpeech();
                setIsPlaying(false);
                setIsPaused(false);
              }}
              className={secondaryBtnClass}
            >
              <RotateCcw className="h-4 w-4" />
              <span>Stop</span>
            </button>
            <button
              type="button"
              onClick={() => setShowTranscript((v) => !v)}
              className={secondaryBtnClass}
            >
              <span>{showTranscript ? 'Hide transcript' : 'Show transcript'}</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs text-[#87949C]">
            <label className="flex items-center gap-2">
              <span>Speed:</span>
              <select
                value={speed}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  setSpeed(val);
                  if (audioRef.current) audioRef.current.playbackRate = val;
                }}
                className="rounded-lg bg-[#101820] px-2.5 py-1.5 text-xs text-[#F5F8FA]"
              >
                <option value={0.75}>0.75× Slow</option>
                <option value={0.9}>0.9× Clear</option>
                <option value={1}>1.0× Normal</option>
                <option value={1.15}>1.15× Fast</option>
              </select>
            </label>
            <span className="inline-flex items-center gap-1.5">
              <Volume2 className="h-3.5 w-3.5" />
              {voiceStatus.hasLocalEnglishVoice ? `Voice ready: ${voiceStatus.voiceName}` : 'No local English TTS voice detected'}
            </span>
          </div>

          {voiceError && (
            <div className="rounded-xl bg-[#101820] border border-[#E5B45C]/40 px-4 py-3 text-xs text-[#E5B45C]">
              {voiceError}
            </div>
          )}

          {showTranscript && (
            <div className="rounded-xl bg-[#101820] p-4 sm:p-5 space-y-3">
              <p className="text-xs text-[#87949C]">Transcript</p>
              <p className="text-sm sm:text-base leading-relaxed text-[#F5F8FA]">{activeLesson.transcript}</p>
              <p className="text-xs text-[#87949C]">
                Key words: <span className="text-[#20D6C2]">{activeLesson.keyWords.join(' · ')}</span>
              </p>
            </div>
          )}

          {/* Local imported MP3/WAV player */}
          <div className="pt-4 border-t border-[#F5F8FA]/10 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs text-[#87949C]">Play your own local MP3 / WAV / M4A file (offline, stays on device)</span>
              <label className={`${secondaryBtnClass} cursor-pointer`}>
                <Upload className="h-4 w-4" />
                <span>Import audio</span>
                <input type="file" accept="audio/*" onChange={handleImportAudio} className="hidden" />
              </label>
            </div>
            {importedAudioUrl && (
              <div className="space-y-2">
                <p className="text-xs text-[#C4CDD3]">{importedAudioName}</p>
                <audio ref={audioRef} controls src={importedAudioUrl} className="w-full" />
              </div>
            )}
          </div>
        </div>

        {/* Comprehension questions */}
        <div className="rounded-2xl bg-[#17242D] p-5 sm:p-6 space-y-5">
          <h2 className="text-base font-semibold text-[#F5F8FA]">Listening comprehension</h2>
          <div className="space-y-5">
            {activeLesson.questions.map((q, idx) => (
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
                        disabled={quizSubmitted}
                        onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: oIdx }))}
                        className={`min-h-[44px] rounded-xl px-4 text-left text-sm transition-colors cursor-pointer ${
                          quizSubmitted && isRight
                            ? 'bg-[#45C996]/20 border border-[#45C996] text-[#F5F8FA]'
                            : quizSubmitted && chosen && !isRight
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
                {quizSubmitted && (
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
          </div>

          {!quizSubmitted ? (
            <button
              type="button"
              disabled={Object.keys(answers).length < activeLesson.questions.length}
              onClick={handleSubmitQuiz}
              className={primaryBtnClass}
            >
              Submit answers
            </button>
          ) : (
            <div className="pt-3 border-t border-[#F5F8FA]/10 flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm font-medium text-[#20D6C2] tabular-nums">
                Score: {correctCount} / {activeLesson.questions.length} ({Math.round((correctCount / activeLesson.questions.length) * 100)}%)
              </p>
              <button
                type="button"
                onClick={() => {
                  setAnswers({});
                  setQuizSubmitted(false);
                }}
                className={secondaryBtnClass}
              >
                Retry questions
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Listening Room"
        subtitle="Offline audio lessons, dialogues, stories, and pronunciation drills with no streaming required."
      />

      <div className="flex flex-wrap items-center gap-2 p-1 rounded-xl bg-[#17242D] w-fit">
        {(['All', 'Beginner', 'Elementary', 'Intermediate', 'Advanced'] as const).map((level) => (
          <button
            key={level}
            type="button"
            onClick={() => setDifficulty(level)}
            className={`min-h-[38px] px-3.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
              difficulty === level ? 'bg-[#20D6C2] text-[#101820]' : 'text-[#C4CDD3] hover:text-[#F5F8FA]'
            }`}
          >
            {level}
          </button>
        ))}
      </div>

      {!voiceStatus.hasLocalEnglishVoice && (
        <div className="rounded-xl bg-[#17242D] border border-[#E5B45C]/35 px-4 py-3 text-xs text-[#E5B45C]">
          No local English Text-to-Speech voice is currently installed on this browser. Lessons remain fully usable with transcripts, comprehension quizzes, and imported local audio files.
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredLessons.map((lesson) => {
          const p = db.listeningProgress[lesson.id];
          return (
            <button
              key={lesson.id}
              type="button"
              onClick={() => {
                setActiveId(lesson.id);
                setStartedAt(Date.now());
              }}
              className="text-left rounded-2xl bg-[#17242D] hover:bg-[#1D2C37] transition-colors p-5 space-y-2.5 cursor-pointer"
            >
              <div className="flex items-center justify-between text-xs text-[#87949C]">
                <span>
                  {lesson.format} · {lesson.difficulty} · {lesson.durationLabel}
                </span>
                {p?.bestScore !== undefined && (
                  <span className="tabular-nums text-[#20D6C2]">Best {p.bestScore}%</span>
                )}
              </div>
              <h2 className="text-base font-semibold text-[#F5F8FA]">{lesson.title}</h2>
              <p className="text-xs leading-relaxed text-[#C4CDD3]">{lesson.summary}</p>
            </button>
          );
        })}
      </div>
    </div>
  );
}
