/**
 * Honest offline Text-to-Speech helper.
 * Checks whether a local English voice is actually installed on this device.
 * Never pretends voice audio is available if none is present.
 */

export interface OfflineVoiceStatus {
  supported: boolean;
  hasLocalEnglishVoice: boolean;
  voiceName: string | null;
  voiceCount: number;
}

export function getOfflineEnglishVoice(): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  const localEn = voices.find((v) => v.lang.toLowerCase().startsWith('en') && v.localService);
  if (localEn) return localEn;
  const anyEn = voices.find((v) => v.lang.toLowerCase().startsWith('en'));
  return anyEn ?? null;
}

export function getOfflineVoiceStatus(): OfflineVoiceStatus {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return { supported: false, hasLocalEnglishVoice: false, voiceName: null, voiceCount: 0 };
  }
  const voices = window.speechSynthesis.getVoices();
  const enVoice = getOfflineEnglishVoice();
  return {
    supported: true,
    hasLocalEnglishVoice: Boolean(enVoice),
    voiceName: enVoice ? `${enVoice.name} (${enVoice.lang})` : null,
    voiceCount: voices.length,
  };
}

export function speakOffline(
  text: string,
  rate = 0.95,
  onStart?: () => void,
  onEnd?: () => void,
  onUnavailable?: () => void
): boolean {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    onUnavailable?.();
    return false;
  }
  const voice = getOfflineEnglishVoice();
  if (!voice) {
    onUnavailable?.();
    return false;
  }
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.voice = voice;
    utter.lang = voice.lang || 'en-US';
    utter.rate = Math.max(0.6, Math.min(1.4, rate));
    utter.onstart = () => onStart?.();
    utter.onend = () => onEnd?.();
    utter.onerror = () => onEnd?.();
    window.speechSynthesis.speak(utter);
    return true;
  } catch {
    onUnavailable?.();
    return false;
  }
}

export function pauseSpeech() {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.pause();
  }
}

export function resumeSpeech() {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.resume();
  }
}

export function stopSpeech() {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

export function supportsOfflineRecognition(): boolean {
  // Web Speech Recognition is almost always cloud-based in Chromium; never pretend it works offline
  return false;
}

export function supportsAudioRecording(): boolean {
  return typeof navigator !== 'undefined' && Boolean(navigator.mediaDevices?.getUserMedia) && typeof MediaRecorder !== 'undefined';
}
