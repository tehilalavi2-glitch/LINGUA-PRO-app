import { INITIAL_VOCABULARY } from '../data/vocabularyData';
import type { LinguaDatabase, VocabularyItem } from '../types/lingua';

const DB_KEY = 'lingua_pro_db_v1';
const IDB_NAME = 'lingua_pro_audio_db';
const IDB_STORE = 'recordings';

export function createInitialDatabase(): LinguaDatabase {
  return {
    schemaVersion: 1,
    vocabulary: [...INITIAL_VOCABULARY],
    customCategories: [],
    vocabProgress: {},
    grammarProgress: {},
    exerciseAttempts: [],
    readingProgress: {},
    listeningProgress: {},
    writingDrafts: [],
    examResults: [],
    recordingsMeta: [],
    studySessions: [],
    settings: {
      learnerName: 'Learner',
      soundEnabled: true,
      speechRate: 0.95,
      textSize: 'normal',
      readingLineHeight: 'relaxed',
      compactMode: false,
      level: 'Beginner',
    },
    goals: {
      dailyVocabTarget: 10,
      dailyGrammarTarget: 5,
      dailyListeningTarget: 1,
      dailyReadingTarget: 1,
      dailyMinutesTarget: 20,
      reminderEnabled: true,
      reminderTime: '19:00',
    },
  };
}

export function loadDatabase(): LinguaDatabase {
  try {
    const raw = window.localStorage.getItem(DB_KEY);
    if (!raw) return createInitialDatabase();
    const parsed = JSON.parse(raw) as Partial<LinguaDatabase>;
    const base = createInitialDatabase();
    return {
      ...base,
      ...parsed,
      vocabulary: Array.isArray(parsed.vocabulary) && parsed.vocabulary.length > 0 ? parsed.vocabulary : base.vocabulary,
      customCategories: Array.isArray(parsed.customCategories) ? parsed.customCategories : [],
      vocabProgress: parsed.vocabProgress ?? {},
      grammarProgress: parsed.grammarProgress ?? {},
      exerciseAttempts: Array.isArray(parsed.exerciseAttempts) ? parsed.exerciseAttempts : [],
      readingProgress: parsed.readingProgress ?? {},
      listeningProgress: parsed.listeningProgress ?? {},
      writingDrafts: Array.isArray(parsed.writingDrafts) ? parsed.writingDrafts : [],
      examResults: Array.isArray(parsed.examResults) ? parsed.examResults : [],
      recordingsMeta: Array.isArray(parsed.recordingsMeta) ? parsed.recordingsMeta : [],
      studySessions: Array.isArray(parsed.studySessions) ? parsed.studySessions : [],
      settings: { ...base.settings, ...(parsed.settings ?? {}) },
      goals: { ...base.goals, ...(parsed.goals ?? {}) },
    };
  } catch {
    return createInitialDatabase();
  }
}

export function saveDatabase(db: LinguaDatabase): void {
  try {
    window.localStorage.setItem(DB_KEY, JSON.stringify(db));
  } catch {
    // Handle storage full gracefully without crashing
  }
}

export function exportBackupJson(db: LinguaDatabase): string {
  return JSON.stringify(
    {
      app: 'LINGUA PRO',
      exportedAt: new Date().toISOString(),
      data: db,
    },
    null,
    2
  );
}

export function parseBackupJson(raw: string): LinguaDatabase | null {
  try {
    const parsed = JSON.parse(raw);
    const candidate = parsed?.data ?? parsed;
    if (!candidate || typeof candidate !== 'object' || !Array.isArray(candidate.vocabulary)) {
      return null;
    }
    const base = createInitialDatabase();
    return {
      ...base,
      ...candidate,
      settings: { ...base.settings, ...(candidate.settings ?? {}) },
      goals: { ...base.goals, ...(candidate.goals ?? {}) },
    };
  } catch {
    return null;
  }
}

export function parseImportedVocabulary(raw: string): VocabularyItem[] {
  const trimmed = raw.trim();
  if (!trimmed) return [];

  // JSON array support
  if (trimmed.startsWith('[')) {
    try {
      const arr = JSON.parse(trimmed);
      if (!Array.isArray(arr)) return [];
      return arr
        .filter((x) => x && typeof x.word === 'string' && typeof x.definition === 'string')
        .map((x, idx) => ({
          id: `imp-${Date.now()}-${idx}`,
          word: x.word.trim(),
          definition: x.definition.trim(),
          example: typeof x.example === 'string' ? x.example.trim() : '',
          topic: typeof x.topic === 'string' && x.topic.trim() ? x.topic.trim() : 'Custom',
          difficulty:
            x.difficulty === 'Beginner' ||
            x.difficulty === 'Elementary' ||
            x.difficulty === 'Intermediate' ||
            x.difficulty === 'Advanced'
              ? x.difficulty
              : 'Elementary',
          dateAdded: Date.now(),
          isCustom: true,
        }));
    } catch {
      return [];
    }
  }

  // CSV lines: word,definition,example,topic,difficulty
  const lines = trimmed.split(/\r?\n/).filter((l) => l.trim().length > 0);
  const out: VocabularyItem[] = [];
  lines.forEach((line, idx) => {
    if (idx === 0 && /^word\s*,/i.test(line)) return;
    const cols = line.split(',').map((c) => c.trim().replace(/^"|"$/g, ''));
    if (cols.length >= 2 && cols[0] && cols[1]) {
      out.push({
        id: `imp-${Date.now()}-${idx}`,
        word: cols[0],
        definition: cols[1],
        example: cols[2] ?? '',
        topic: cols[3] || 'Custom',
        difficulty:
          cols[4] === 'Beginner' ||
          cols[4] === 'Elementary' ||
          cols[4] === 'Intermediate' ||
          cols[4] === 'Advanced'
            ? cols[4]
            : 'Elementary',
        dateAdded: Date.now(),
        isCustom: true,
      });
    }
  });
  return out;
}

export function getStorageStatsBytes(): { dbBytes: number; dbLabel: string } {
  try {
    const raw = window.localStorage.getItem(DB_KEY) ?? '';
    const bytes = new Blob([raw]).size;
    if (bytes < 1024) return { dbBytes: bytes, dbLabel: `${bytes} B` };
    if (bytes < 1024 * 1024) return { dbBytes: bytes, dbLabel: `${(bytes / 1024).toFixed(1)} KB` };
    return { dbBytes: bytes, dbLabel: `${(bytes / (1024 * 1024)).toFixed(2)} MB` };
  } catch {
    return { dbBytes: 0, dbLabel: '0 B' };
  }
}

export function downloadTextFile(filename: string, content: string, mime = 'application/json') {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// IndexedDB for local voice recordings (offline-safe)
function openAudioDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (!('indexedDB' in window)) {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(IDB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(IDB_STORE)) {
        db.createObjectStore(IDB_STORE);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function saveAudioBlob(id: string, blob: Blob): Promise<void> {
  const db = await openAudioDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(IDB_STORE, 'readwrite');
    tx.objectStore(IDB_STORE).put(blob, id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function getAudioBlob(id: string): Promise<Blob | null> {
  try {
    const db = await openAudioDb();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(IDB_STORE, 'readonly');
      const req = tx.objectStore(IDB_STORE).get(id);
      req.onsuccess = () => resolve((req.result as Blob) ?? null);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return null;
  }
}

export async function deleteAudioBlob(id: string): Promise<void> {
  try {
    const db = await openAudioDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      tx.objectStore(IDB_STORE).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // ignore if unavailable
  }
}

export async function clearAllAudioBlobs(): Promise<void> {
  try {
    const db = await openAudioDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      tx.objectStore(IDB_STORE).clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // ignore
  }
}
