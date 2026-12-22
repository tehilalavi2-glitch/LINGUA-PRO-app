import { useEffect, useRef, useState } from 'react';
import { Mic, Square, Play, Volume2, Trash2, Save, RotateCcw } from 'lucide-react';
import { SPEAKING_PROMPTS } from '../../data/writingSpeakingData';
import type { AudioRecording, LinguaDatabase, SpeakingMode } from '../../types/lingua';
import {
  getOfflineVoiceStatus,
  speakOffline,
  supportsAudioRecording,
  supportsOfflineRecognition,
} from '../../utils/offlineSpeech';
import { deleteAudioBlob, getAudioBlob, saveAudioBlob } from '../../utils/storage';
import { EmptyState, PageHeader, primaryBtnClass, secondaryBtnClass } from '../ui/Primitives';

const SPEAKING_MODES: SpeakingMode[] = [
  'Repeat the sentence',
  'Read aloud',
  'Answer a displayed question',
  'Practice difficult words',
  'Speak for one minute',
  'Repeat a corrected sentence',
];

export function SpeakingView({
  db,
  onUpdateDb,
  onLogSession,
}: {
  db: LinguaDatabase;
  onUpdateDb: (updater: (prev: LinguaDatabase) => LinguaDatabase) => void;
  onLogSession: (title: string, items: number, durationSec: number, score?: number) => void;
}) {
  const [mode, setMode] = useState<SpeakingMode>('Repeat the sentence');
  const [promptIndex, setPromptIndex] = useState(0);
  const [isRecording, setIsRecording] = useState(false);
  const [recordError, setRecordError] = useState<string | null>(null);
  const [currentBlob, setCurrentBlob] = useState<Blob | null>(null);
  const [currentAudioUrl, setCurrentAudioUrl] = useState<string | null>(null);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [selfScore, setSelfScore] = useState<number>(4);
  const [savedUrlMap, setSavedUrlMap] = useState<Record<string, string>>({});
  const [countdown, setCountdown] = useState(60);
  const [timerRunning, setTimerRunning] = useState(false);
  const [voiceNote, setVoiceNote] = useState<string | null>(null);

  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);

  const modePrompts = SPEAKING_PROMPTS.filter((p) => p.mode === mode);
  const activePrompt = modePrompts[promptIndex % Math.max(1, modePrompts.length)] ?? SPEAKING_PROMPTS[0];

  const canRecord = supportsAudioRecording();
  const hasOfflineRecog = supportsOfflineRecognition();
  const voiceStatus = getOfflineVoiceStatus();

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
      if (currentAudioUrl) URL.revokeObjectURL(currentAudioUrl);
      Object.values(savedUrlMap).forEach((u) => URL.revokeObjectURL(u));
    };
  }, [currentAudioUrl, savedUrlMap]);

  const startRecording = async () => {
    setRecordError(null);
    if (!canRecord) {
      setRecordError('Microphone recording is not supported in this browser environment.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(stream);
      chunksRef.current = [];
      mr.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };
      mr.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: mr.mimeType || 'audio/webm' });
        stream.getTracks().forEach((t) => t.stop());
        if (currentAudioUrl) URL.revokeObjectURL(currentAudioUrl);
        setCurrentBlob(blob);
        setCurrentAudioUrl(URL.createObjectURL(blob));
      };
      recorderRef.current = mr;
      mr.start();
      setIsRecording(true);
      setElapsedSec(0);
      timerRef.current = window.setInterval(() => setElapsedSec((s) => s + 1), 1000);
    } catch {
      setRecordError('Microphone permission was denied or no microphone is available on this device.');
    }
  };

  const stopRecording = () => {
    if (recorderRef.current && isRecording) {
      recorderRef.current.stop();
      setIsRecording(false);
      if (timerRef.current) {
        window.clearInterval(timerRef.current);
        timerRef.current = null;
      }
    }
  };

  const handleSaveRecording = async () => {
    if (!currentBlob) return;
    const id = `rec-${Date.now()}`;
    try {
      await saveAudioBlob(id, currentBlob);
      const meta: AudioRecording = {
        id,
        mode,
        promptText: activePrompt.prompt,
        createdAt: Date.now(),
        durationSec: elapsedSec,
        mimeType: currentBlob.type || 'audio/webm',
        selfScore,
        saved: true,
      };
      onUpdateDb((prev) => ({
        ...prev,
        recordingsMeta: [meta, ...prev.recordingsMeta],
      }));
      onLogSession(`Speaking: ${mode}`, 1, Math.max(15, elapsedSec));
      setCurrentBlob(null);
      if (currentAudioUrl) URL.revokeObjectURL(currentAudioUrl);
      setCurrentAudioUrl(null);
    } catch {
      setRecordError('Could not save recording to local device storage.');
    }
  };

  const loadSavedPlayback = async (id: string) => {
    if (savedUrlMap[id]) return;
    const blob = await getAudioBlob(id);
    if (blob) {
      const url = URL.createObjectURL(blob);
      setSavedUrlMap((prev) => ({ ...prev, [id]: url }));
    }
  };

  const handleDeleteSaved = async (id: string) => {
    await deleteAudioBlob(id);
    if (savedUrlMap[id]) URL.revokeObjectURL(savedUrlMap[id]);
    setSavedUrlMap((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
    onUpdateDb((prev) => ({
      ...prev,
      recordingsMeta: prev.recordingsMeta.filter((r) => r.id !== id),
    }));
  };

  const playModelAudio = () => {
    setVoiceNote(null);
    if (!voiceStatus.hasLocalEnglishVoice) {
      setVoiceNote('No local English TTS voice is installed here. Use your own ear and the rhythm tip to practice.');
      return;
    }
    speakOffline(activePrompt.prompt, db.settings.speechRate, undefined, undefined, () => {
      setVoiceNote('Local voice playback is unavailable.');
    });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Speaking Studio"
        subtitle="Record locally, replay, compare manually, and track honest self-assessments offline."
      />

      {!hasOfflineRecog && (
        <div className="rounded-xl bg-[#17242D] border border-[#E5B45C]/35 px-4 py-3 text-xs text-[#E5B45C]">
          Offline automatic pronunciation scoring is unavailable on this device because no offline speech-recognition engine is installed. Voice recording, replay, local saving, and manual self-assessment remain fully active — no fabricated scores are shown.
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-4 space-y-2">
          {SPEAKING_MODES.map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => {
                setMode(m);
                setPromptIndex(0);
                setCountdown(60);
                setTimerRunning(false);
              }}
              className={`w-full min-h-[48px] text-left rounded-xl px-4 py-3 text-sm transition-colors cursor-pointer ${
                mode === m
                  ? 'bg-[#1D2C37] border border-[#20D6C2]/60 text-[#F5F8FA] font-medium'
                  : 'bg-[#17242D] border border-transparent text-[#C4CDD3] hover:bg-[#1D2C37]'
              }`}
            >
              {m}
            </button>
          ))}
        </div>

        <div className="lg:col-span-8 space-y-5">
          <div className="rounded-2xl bg-[#17242D] p-5 sm:p-6 space-y-5">
            <div className="flex items-center justify-between text-xs text-[#87949C]">
              <span>
                {mode} · {activePrompt.difficulty}
              </span>
              {modePrompts.length > 1 && (
                <button
                  type="button"
                  onClick={() => setPromptIndex((i) => i + 1)}
                  className="text-[#20D6C2] hover:underline cursor-pointer"
                >
                  Next prompt
                </button>
              )}
            </div>

            <div className="rounded-xl bg-[#101820] p-5 space-y-3">
              <p className="text-lg sm:text-xl font-medium leading-relaxed text-[#F5F8FA]">
                {activePrompt.prompt}
              </p>
              <p className="text-xs text-[#87949C]">Tip: {activePrompt.tip}</p>
              {activePrompt.modelAnswer && (
                <p className="text-xs text-[#C4CDD3] pt-2 border-t border-[#F5F8FA]/10">
                  Reference: {activePrompt.modelAnswer}
                </p>
              )}
            </div>

            {mode === 'Speak for one minute' && (
              <div className="flex flex-wrap items-center gap-4 rounded-xl bg-[#101820] px-4 py-3">
                <span className="text-2xl font-semibold tabular-nums text-[#20D6C2]">
                  {Math.floor(countdown / 60)}:{String(countdown % 60).padStart(2, '0')}
                </span>
                <button type="button" onClick={() => setTimerRunning((v) => !v)} className={secondaryBtnClass}>
                  {timerRunning ? 'Pause timer' : 'Start 1-min timer'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTimerRunning(false);
                    setCountdown(60);
                  }}
                  className="text-xs text-[#87949C] hover:text-[#F5F8FA] cursor-pointer"
                >
                  Reset
                </button>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3">
              <button type="button" onClick={playModelAudio} className={secondaryBtnClass}>
                <Volume2 className="h-4 w-4" />
                <span>Listen reference</span>
              </button>
              {!isRecording ? (
                <button type="button" onClick={startRecording} className={primaryBtnClass}>
                  <Mic className="h-4 w-4" />
                  <span>Record voice</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={stopRecording}
                  className="min-h-[44px] inline-flex items-center gap-2 rounded-xl bg-[#E86A6A] px-5 text-sm font-semibold text-[#101820] cursor-pointer"
                >
                  <Square className="h-4 w-4" />
                  <span className="tabular-nums">Stop ({elapsedSec}s)</span>
                </button>
              )}
            </div>

            {voiceNote && <p className="text-xs text-[#E5B45C]">{voiceNote}</p>}
            {recordError && <p className="text-xs text-[#E86A6A]">{recordError}</p>}

            {currentAudioUrl && (
              <div className="rounded-xl bg-[#101820] p-4 space-y-4">
                <p className="text-xs text-[#C4CDD3]">Replay your recording ({elapsedSec}s)</p>
                <audio controls src={currentAudioUrl} className="w-full" />
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <label className="text-xs text-[#C4CDD3] flex items-center gap-2">
                    <span>Self-assessment (1–5):</span>
                    <select
                      value={selfScore}
                      onChange={(e) => setSelfScore(Number(e.target.value))}
                      className="rounded-lg bg-[#17242D] px-2.5 py-1.5 text-xs text-[#F5F8FA]"
                    >
                      <option value={1}>1 — Needs practice</option>
                      <option value={2}>2 — Hesitant</option>
                      <option value={3}>3 — Clear enough</option>
                      <option value={4}>4 — Good rhythm</option>
                      <option value={5}>5 — Smooth & clear</option>
                    </select>
                  </label>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setCurrentBlob(null);
                        if (currentAudioUrl) URL.revokeObjectURL(currentAudioUrl);
                        setCurrentAudioUrl(null);
                      }}
                      className={secondaryBtnClass}
                    >
                      <RotateCcw className="h-4 w-4" />
                      <span>Re-record</span>
                    </button>
                    <button type="button" onClick={handleSaveRecording} className={primaryBtnClass}>
                      <Save className="h-4 w-4" />
                      <span>Save locally</span>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Saved local recordings */}
          <div className="space-y-3">
            <h2 className="text-base font-semibold text-[#F5F8FA]">Saved recordings ({db.recordingsMeta.length})</h2>
            {db.recordingsMeta.length === 0 ? (
              <EmptyState
                title="No saved recordings yet"
                description="Record any sentence above and save it locally in device storage to replay and compare over time."
              />
            ) : (
              <div className="rounded-2xl bg-[#17242D] divide-y divide-[#F5F8FA]/8">
                {db.recordingsMeta.map((rec) => (
                  <div key={rec.id} className="p-4 space-y-2.5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-sm text-[#F5F8FA]">{rec.promptText}</p>
                        <p className="text-xs text-[#87949C] tabular-nums">
                          {rec.mode} · {rec.durationSec}s · Self-score {rec.selfScore}/5
                        </p>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => loadSavedPlayback(rec.id)}
                          aria-label="Play saved recording"
                          className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-xl text-[#20D6C2] hover:bg-[#101820] cursor-pointer"
                        >
                          <Play className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteSaved(rec.id)}
                          aria-label="Delete recording"
                          className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-xl text-[#87949C] hover:text-[#E86A6A] hover:bg-[#101820] cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                    {savedUrlMap[rec.id] && (
                      <audio controls src={savedUrlMap[rec.id]} className="w-full" />
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
