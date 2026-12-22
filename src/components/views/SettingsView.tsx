import { useState } from 'react';
import { Download, Upload, Trash2, Smartphone, ShieldCheck } from 'lucide-react';
import type { Difficulty, LinguaDatabase } from '../../types/lingua';
import {
  clearAllAudioBlobs,
  createInitialDatabase,
  downloadTextFile,
  exportBackupJson,
  getStorageStatsBytes,
  parseBackupJson,
  parseImportedVocabulary,
} from '../../utils/storage';
import { getOfflineVoiceStatus, supportsAudioRecording } from '../../utils/offlineSpeech';
import { ConfirmDialog, PageHeader, inputClass, primaryBtnClass, secondaryBtnClass } from '../ui/Primitives';

export function SettingsView({
  db,
  onReplaceDb,
  onUpdateDb,
}: {
  db: LinguaDatabase;
  onReplaceDb: (next: LinguaDatabase) => void;
  onUpdateDb: (updater: (prev: LinguaDatabase) => LinguaDatabase) => void;
}) {
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [resetOpen, setResetOpen] = useState(false);

  const storageInfo = getStorageStatsBytes();
  const voiceStatus = getOfflineVoiceStatus();
  const micSupported = supportsAudioRecording();

  const updateSettings = (patch: Partial<LinguaDatabase['settings']>) => {
    onUpdateDb((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
  };

  const handleExportBackup = () => {
    const content = exportBackupJson(db);
    const stamp = new Date().toISOString().slice(0, 10);
    downloadTextFile(`lingua-pro-backup-${stamp}.json`, content, 'application/json');
    setNotice({ type: 'ok', text: 'Local backup exported successfully.' });
  };

  const handleRestoreBackup = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const restored = parseBackupJson(text);
      if (!restored) {
        setNotice({ type: 'err', text: 'Invalid backup JSON file. Nothing was changed.' });
        return;
      }
      onReplaceDb(restored);
      setNotice({ type: 'ok', text: 'Backup restored cleanly on this device.' });
    } catch {
      setNotice({ type: 'err', text: 'Could not read the selected backup file.' });
    }
    e.target.value = '';
  };

  const handleImportVocab = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const imported = parseImportedVocabulary(text);
      if (imported.length === 0) {
        setNotice({ type: 'err', text: 'No valid words found. Use CSV (word,definition,example,topic,difficulty) or JSON array.' });
        return;
      }
      onUpdateDb((prev) => ({
        ...prev,
        vocabulary: [...imported, ...prev.vocabulary],
      }));
      setNotice({ type: 'ok', text: `Imported ${imported.length} new vocabulary words locally.` });
    } catch {
      setNotice({ type: 'err', text: 'Failed to import vocabulary file.' });
    }
    e.target.value = '';
  };

  const handleReset = async () => {
    await clearAllAudioBlobs();
    onReplaceDb(createInitialDatabase());
    setResetOpen(false);
    setNotice({ type: 'ok', text: 'All local learning progress and recordings have been reset.' });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Settings"
        subtitle="Local preferences, offline backup and restore, storage details, and Android APK build notes."
      />

      {notice && (
        <div
          className={`rounded-xl px-4 py-3 text-sm border ${
            notice.type === 'ok'
              ? 'bg-[#17242D] border-[#45C996]/50 text-[#45C996]'
              : 'bg-[#17242D] border-[#E86A6A]/50 text-[#E86A6A]'
          }`}
        >
          {notice.text}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* Learner & display */}
        <section className="rounded-2xl bg-[#17242D] p-5 sm:p-6 space-y-4">
          <h2 className="text-base font-semibold text-[#F5F8FA]">Profile & display</h2>

          <label className="space-y-1.5 block">
            <span className="text-xs text-[#C4CDD3]">Display name</span>
            <input
              value={db.settings.learnerName}
              onChange={(e) => updateSettings({ learnerName: e.target.value })}
              className={inputClass}
            />
          </label>

          <label className="space-y-1.5 block">
            <span className="text-xs text-[#C4CDD3]">Starting English level</span>
            <select
              value={db.settings.level}
              onChange={(e) => updateSettings({ level: e.target.value as Difficulty })}
              className={inputClass}
            >
              <option value="Beginner">Beginner</option>
              <option value="Elementary">Elementary</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>
          </label>

          <div className="grid grid-cols-2 gap-3">
            <label className="space-y-1.5 block">
              <span className="text-xs text-[#C4CDD3]">Text size</span>
              <select
                value={db.settings.textSize}
                onChange={(e) => updateSettings({ textSize: e.target.value as LinguaDatabase['settings']['textSize'] })}
                className={inputClass}
              >
                <option value="compact">Compact (4" screen)</option>
                <option value="normal">Normal</option>
                <option value="large">Large</option>
              </select>
            </label>
            <label className="space-y-1.5 block">
              <span className="text-xs text-[#C4CDD3]">Default speech speed</span>
              <select
                value={db.settings.speechRate}
                onChange={(e) => updateSettings({ speechRate: Number(e.target.value) })}
                className={inputClass}
              >
                <option value={0.75}>0.75× Slow</option>
                <option value={0.9}>0.9× Clear</option>
                <option value={0.95}>0.95× Balanced</option>
                <option value={1}>1.0× Normal</option>
                <option value={1.15}>1.15× Fast</option>
              </select>
            </label>
          </div>

          <label className="inline-flex items-center gap-2.5 text-sm text-[#C4CDD3] cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={db.settings.soundEnabled}
              onChange={(e) => updateSettings({ soundEnabled: e.target.checked })}
              className="h-4 w-4 accent-[#20D6C2]"
            />
            <span>Enable local audio playback</span>
          </label>
        </section>

        {/* Storage & Backup */}
        <section className="rounded-2xl bg-[#17242D] p-5 sm:p-6 space-y-4">
          <h2 className="text-base font-semibold text-[#F5F8FA]">Storage & backup</h2>
          <p className="text-xs text-[#87949C] tabular-nums">
            Database size: {storageInfo.dbLabel} · {db.vocabulary.length} words · {db.studySessions.length} sessions · {db.recordingsMeta.length} recordings
          </p>

          <div className="flex flex-wrap gap-2.5">
            <button type="button" onClick={handleExportBackup} className={primaryBtnClass}>
              <Download className="h-4 w-4" />
              <span>Export backup JSON</span>
            </button>
            <label className={`${secondaryBtnClass} cursor-pointer`}>
              <Upload className="h-4 w-4" />
              <span>Restore backup</span>
              <input type="file" accept=".json,application/json" onChange={handleRestoreBackup} className="hidden" />
            </label>
          </div>

          <div className="pt-3 border-t border-[#F5F8FA]/10 space-y-2.5">
            <p className="text-xs text-[#C4CDD3]">Import custom vocabulary (CSV or JSON)</p>
            <label className={`${secondaryBtnClass} cursor-pointer w-fit`}>
              <Upload className="h-4 w-4" />
              <span>Import word list</span>
              <input type="file" accept=".csv,.json,text/csv,application/json" onChange={handleImportVocab} className="hidden" />
            </label>
            <p className="text-[11px] text-[#87949C]">
              CSV columns: word,definition,example,topic,difficulty
            </p>
          </div>

          <div className="pt-3 border-t border-[#F5F8FA]/10">
            <button
              type="button"
              onClick={() => setResetOpen(true)}
              className="min-h-[44px] inline-flex items-center gap-2 rounded-xl bg-[#101820] border border-[#E86A6A]/45 px-4 text-sm font-medium text-[#E86A6A] hover:bg-[#E86A6A]/10 transition-colors cursor-pointer"
            >
              <Trash2 className="h-4 w-4" />
              <span>Reset learning progress</span>
            </button>
          </div>
        </section>

        {/* Offline Capability Status */}
        <section className="rounded-2xl bg-[#17242D] p-5 sm:p-6 space-y-3">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-[#20D6C2]" />
            <h2 className="text-base font-semibold text-[#F5F8FA]">Offline functionality status</h2>
          </div>
          <ul className="divide-y divide-[#F5F8FA]/8 text-xs text-[#C4CDD3]">
            <li className="py-2.5 flex justify-between gap-2">
              <span>Local database persistence</span>
              <span className="text-[#45C996]">Active (on-device)</span>
            </li>
            <li className="py-2.5 flex justify-between gap-2">
              <span>External API / cloud calls</span>
              <span className="text-[#45C996]">None (0 required)</span>
            </li>
            <li className="py-2.5 flex justify-between gap-2">
              <span>Remote fonts / images</span>
              <span className="text-[#45C996]">None (bundled locally)</span>
            </li>
            <li className="py-2.5 flex justify-between gap-2">
              <span>Offline English TTS voice</span>
              <span className={voiceStatus.hasLocalEnglishVoice ? 'text-[#45C996]' : 'text-[#E5B45C]'}>
                {voiceStatus.hasLocalEnglishVoice ? 'Available' : 'Not installed here'}
              </span>
            </li>
            <li className="py-2.5 flex justify-between gap-2">
              <span>Microphone recording</span>
              <span className={micSupported ? 'text-[#45C996]' : 'text-[#E5B45C]'}>
                {micSupported ? 'Supported' : 'Unavailable'}
              </span>
            </li>
            <li className="py-2.5 flex justify-between gap-2">
              <span>Automatic offline speech scoring</span>
              <span className="text-[#E5B45C]">Manual self-assessment</span>
            </li>
          </ul>
        </section>

        {/* Native Android APK & Oilsky M303 Pro Info */}
        <section className="rounded-2xl bg-[#17242D] p-5 sm:p-6 space-y-3">
          <div className="flex items-center gap-2">
            <Smartphone className="h-5 w-5 text-[#20D6C2]" />
            <h2 className="text-base font-semibold text-[#F5F8FA]">Android 9 APK & Oilsky M303 Pro</h2>
          </div>
          <p className="text-xs leading-relaxed text-[#C4CDD3]">
            This repository includes a native Kotlin + Jetpack Compose + Room Android project in{' '}
            <code className="text-[#20D6C2]">android-app/</code> targeting Android 9 (API 28 minimum),
            plus an automated GitHub Actions workflow in{' '}
            <code className="text-[#20D6C2]">.github/workflows/build-android-apk.yml</code>.
          </p>
          <p className="text-xs leading-relaxed text-[#87949C]">
            After syncing this project to GitHub, open the repository’s Actions tab to run “Build LINGUA PRO Android APK” and download the installable <code className="text-[#C4CDD3]">lingua-pro-debug.apk</code> artifact directly onto your Oilsky M303 Pro player via USB or SD card — zero internet required after installation.
          </p>
          <div className="pt-2 text-xs text-[#87949C]">
            App: LINGUA PRO · Personal Offline Edition · No ads · No accounts
          </div>
        </section>
      </div>

      <ConfirmDialog
        open={resetOpen}
        title="Reset all learning progress"
        message="This deletes your vocabulary history, grammar error log, exam results, writing drafts, and saved voice recordings from this device. Export a backup JSON first if you want to keep a copy."
        confirmLabel="Reset everything"
        destructive
        onConfirm={handleReset}
        onCancel={() => setResetOpen(false)}
      />
    </div>
  );
}
