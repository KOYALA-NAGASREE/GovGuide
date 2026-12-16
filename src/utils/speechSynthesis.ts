import { Language } from '../types';
import { INDIAN_LANGUAGES } from './translations';

let currentUtterance: SpeechSynthesisUtterance | null = null;

const LANG_CODE_MAP: Record<Language, string> = {
  en: 'en-IN',
  hi: 'hi-IN',
  te: 'te-IN',
  ta: 'ta-IN',
  bn: 'bn-IN',
  mr: 'mr-IN',
  gu: 'gu-IN',
  kn: 'kn-IN',
  ml: 'ml-IN',
  or: 'or-IN',
  pa: 'pa-IN',
  as: 'as-IN',
  ur: 'ur-IN',
  sa: 'sa-IN',
  mai: 'mai-IN',
  sat: 'sat-IN',
  ks: 'ks-IN',
  ne: 'ne-NP',
  kok: 'kok-IN',
  sd: 'sd-IN',
  doi: 'doi-IN',
  mni: 'mni-IN',
  brx: 'brx-IN'
};

/**
 * Reads aloud text in the chosen Indian language using the browser's native Web Speech API.
 */
export function playTextToSpeech(
  text: string, 
  language: Language, 
  onEnd?: () => void, 
  onError?: () => void
): boolean {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    console.warn('Speech synthesis not supported in this browser.');
    return false;
  }

  // Cancel any ongoing speech cleanly
  window.speechSynthesis.cancel();

  const targetLangTag = LANG_CODE_MAP[language] || 'en-IN';
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = targetLangTag;
  utterance.rate = 0.95; // Slightly measured rate for citizen accessibility
  utterance.pitch = 1.0;

  // Attempt to select an exact or regional voice
  const voices = window.speechSynthesis.getVoices();
  const exactVoice = voices.find(v => v.lang === targetLangTag);
  const langPrefix = targetLangTag.split('-')[0];
  const prefixVoice = voices.find(v => v.lang.startsWith(langPrefix));
  const fallbackIndianVoice = voices.find(v => v.lang.includes('IN'));

  if (exactVoice) {
    utterance.voice = exactVoice;
  } else if (prefixVoice) {
    utterance.voice = prefixVoice;
  } else if (fallbackIndianVoice) {
    utterance.voice = fallbackIndianVoice;
  }

  utterance.onend = () => {
    currentUtterance = null;
    if (onEnd) onEnd();
  };

  utterance.onerror = (e) => {
    // Only log if not canceled by user
    if (e.error !== 'canceled' && e.error !== 'interrupted') {
      console.error('Speech synthesis error', e);
    }
    currentUtterance = null;
    if (onError) onError();
  };

  currentUtterance = utterance;
  window.speechSynthesis.speak(utterance);
  return true;
}

/**
 * Stops ongoing speech playback.
 */
export function stopTextToSpeech(): void {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
    currentUtterance = null;
  }
}

/**
 * Checks if browser speech synthesis is actively speaking.
 */
export function isSpeechPlaying(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window && window.speechSynthesis.speaking;
}

/**
 * Returns the human-readable language name for audio playback indicators.
 */
export function getLanguageDisplayName(language: Language): string {
  const meta = INDIAN_LANGUAGES.find(l => l.code === language);
  return meta ? `${meta.nativeName} (${meta.name})` : language;
}
