import { Language } from '../types';
import { INDIAN_LANGUAGES } from './translations';

export const LANG_CODE_MAP: Record<Language, string> = {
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

export interface SpeechCapabilities {
  hasSpeechRecognition: boolean;
  hasSpeechSynthesis: boolean;
  availableVoicesCount: number;
  hasExactLanguageVoice: boolean;
  matchedVoiceName: string | null;
  matchedVoiceLang: string | null;
}

let activeQueueId = 0;
let currentUtterance: SpeechSynthesisUtterance | null = null;
let isPausedState = false;
let isSpeakingQueueState = false;

/**
 * Removes markdown symbols, URLs, and formatting noise so speech sounds natural.
 */
export function stripMarkdownForSpeech(rawText: string): string {
  if (!rawText) return '';
  return rawText
    .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '$1') // Markdown links -> label
    .replace(/https?:\/\/\S+/g, '') // Bare URLs
    .replace(/[*_`~#>]/g, ' ') // Markdown formatting characters
    .replace(/\u2022/g, ', ') // Bullet dots
    .replace(/\s{2,}/g, ' ')
    .replace(/\n+/g, '. ')
    .trim();
}

/**
 * Splits long text into natural sentence chunks (~180 chars) to prevent Chrome's
 * known long-utterance Web Speech cutoff issue while keeping playback smooth.
 */
function chunkTextForSpeech(text: string, maxLen = 190): string[] {
  const clean = stripMarkdownForSpeech(text);
  if (!clean) return [];
  if (clean.length <= maxLen) return [clean];

  const sentences = clean
    .split(/(?<=[.!?।?!])\s+/)
    .map(s => s.trim())
    .filter(Boolean);

  const chunks: string[] = [];
  let buffer = '';

  for (const sentence of sentences) {
    if (sentence.length > maxLen) {
      if (buffer) {
        chunks.push(buffer);
        buffer = '';
      }
      // Split oversized sentence on commas/spaces
      const subParts = sentence.split(/,\s+/);
      let subBuf = '';
      for (const part of subParts) {
        if ((subBuf + ', ' + part).length > maxLen && subBuf) {
          chunks.push(subBuf);
          subBuf = part;
        } else {
          subBuf = subBuf ? `${subBuf}, ${part}` : part;
        }
      }
      if (subBuf) chunks.push(subBuf);
    } else if ((buffer + ' ' + sentence).length > maxLen && buffer) {
      chunks.push(buffer);
      buffer = sentence;
    } else {
      buffer = buffer ? `${buffer} ${sentence}` : sentence;
    }
  }

  if (buffer) chunks.push(buffer);
  return chunks;
}

/**
 * Resolves the best available SpeechSynthesisVoice for the target language.
 */
export function resolveVoiceForLanguage(language: Language): {
  voice: SpeechSynthesisVoice | null;
  isExactOrPrefixMatch: boolean;
} {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return { voice: null, isExactOrPrefixMatch: false };
  }

  const voices = window.speechSynthesis.getVoices();
  if (!voices || voices.length === 0) {
    return { voice: null, isExactOrPrefixMatch: false };
  }

  const targetLangTag = LANG_CODE_MAP[language] || 'en-IN';
  const langPrefix = targetLangTag.split('-')[0].toLowerCase();

  const exactVoice = voices.find(v => v.lang.toLowerCase() === targetLangTag.toLowerCase());
  if (exactVoice) return { voice: exactVoice, isExactOrPrefixMatch: true };

  const prefixVoice = voices.find(v => v.lang.toLowerCase().startsWith(langPrefix));
  if (prefixVoice) return { voice: prefixVoice, isExactOrPrefixMatch: true };

  // Do not force an English voice onto Hindi/Telugu if none exists — let browser attempt lang tag or fallback
  if (language === 'en') {
    const indianEnglish = voices.find(v => v.lang.toLowerCase().includes('in') && v.lang.toLowerCase().startsWith('en'));
    if (indianEnglish) return { voice: indianEnglish, isExactOrPrefixMatch: true };
    const anyEnglish = voices.find(v => v.lang.toLowerCase().startsWith('en'));
    if (anyEnglish) return { voice: anyEnglish, isExactOrPrefixMatch: true };
  }

  return { voice: null, isExactOrPrefixMatch: false };
}

/**
 * Inspects browser support for Voice Input (SpeechRecognition) and Voice Output (SpeechSynthesis).
 */
export function getSpeechCapabilities(language: Language): SpeechCapabilities {
  const hasWindow = typeof window !== 'undefined';
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const SpeechRec = hasWindow ? ((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition) : null;
  const hasSpeechSynthesis = hasWindow && 'speechSynthesis' in window;
  const voices = hasSpeechSynthesis ? window.speechSynthesis.getVoices() : [];
  const { voice, isExactOrPrefixMatch } = resolveVoiceForLanguage(language);

  return {
    hasSpeechRecognition: Boolean(SpeechRec),
    hasSpeechSynthesis,
    availableVoicesCount: voices.length,
    hasExactLanguageVoice: isExactOrPrefixMatch,
    matchedVoiceName: voice?.name || null,
    matchedVoiceLang: voice?.lang || null
  };
}

/**
 * Plays a gentle audio tone via Web Audio API for listening/stop feedback.
 * Fails silently if AudioContext is blocked or unavailable.
 */
export function playAudioCue(type: 'start' | 'stop' | 'done'): void {
  if (typeof window === 'undefined') return;
  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    const now = ctx.currentTime;
    if (type === 'start') {
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(760, now + 0.12);
    } else if (type === 'done') {
      osc.frequency.setValueAtTime(660, now);
      osc.frequency.exponentialRampToValueAtTime(880, now + 0.1);
    } else {
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(360, now + 0.12);
    }

    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);

    osc.start(now);
    osc.stop(now + 0.16);
    setTimeout(() => {
      ctx.close().catch(() => {});
    }, 220);
  } catch {
    // Ignore audio cue failures
  }
}

/**
 * Reads aloud text in the chosen Indian language using Web Speech API with chunking
 * so long responses don't cut off prematurely and pause/resume/stop stay reliable.
 */
export function playTextToSpeech(
  text: string,
  language: Language,
  onEnd?: () => void,
  onError?: () => void,
  rate = 0.95
): boolean {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    console.warn('Speech synthesis not supported in this browser.');
    return false;
  }

  // Cancel any ongoing speech cleanly
  activeQueueId += 1;
  const myQueueId = activeQueueId;
  window.speechSynthesis.cancel();
  isPausedState = false;
  isSpeakingQueueState = false;
  currentUtterance = null;

  const chunks = chunkTextForSpeech(text);
  if (chunks.length === 0) {
    if (onEnd) onEnd();
    return true;
  }

  const targetLangTag = LANG_CODE_MAP[language] || 'en-IN';
  const { voice } = resolveVoiceForLanguage(language);

  isSpeakingQueueState = true;
  let chunkIndex = 0;

  const speakNextChunk = () => {
    if (myQueueId !== activeQueueId) return;

    if (chunkIndex >= chunks.length) {
      currentUtterance = null;
      isSpeakingQueueState = false;
      isPausedState = false;
      if (onEnd) onEnd();
      return;
    }

    const utterance = new SpeechSynthesisUtterance(chunks[chunkIndex]);
    utterance.lang = targetLangTag;
    utterance.rate = rate;
    utterance.pitch = 1.0;

    if (voice) {
      utterance.voice = voice;
    }

    utterance.onend = () => {
      if (myQueueId !== activeQueueId) return;
      chunkIndex += 1;
      speakNextChunk();
    };

    utterance.onerror = (e) => {
      if (myQueueId !== activeQueueId) return;
      if (e.error === 'canceled' || e.error === 'interrupted') {
        currentUtterance = null;
        isSpeakingQueueState = false;
        isPausedState = false;
        return;
      }
      console.error('Speech synthesis error:', e.error);
      currentUtterance = null;
      isSpeakingQueueState = false;
      isPausedState = false;
      if (onError) onError();
    };

    currentUtterance = utterance;
    window.speechSynthesis.speak(utterance);
  };

  speakNextChunk();
  return true;
}

/**
 * Pauses ongoing speech playback.
 */
export function pauseTextToSpeech(): boolean {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window && window.speechSynthesis.speaking) {
    window.speechSynthesis.pause();
    isPausedState = true;
    return true;
  }
  return false;
}

/**
 * Resumes paused speech playback.
 */
export function resumeTextToSpeech(): boolean {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.resume();
    isPausedState = false;
    return true;
  }
  return false;
}

/**
 * Stops ongoing speech playback completely.
 */
export function stopTextToSpeech(): void {
  activeQueueId += 1;
  isPausedState = false;
  isSpeakingQueueState = false;
  currentUtterance = null;
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

/**
 * Checks if browser speech synthesis is actively speaking.
 */
export function isSpeechPlaying(): boolean {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return false;
  return (window.speechSynthesis.speaking || isSpeakingQueueState) && !isPausedState;
}

/**
 * Checks if speech synthesis is currently paused.
 */
export function isSpeechPaused(): boolean {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return false;
  return window.speechSynthesis.paused || isPausedState;
}

/**
 * Returns the human-readable language name for audio playback indicators.
 */
export function getLanguageDisplayName(language: Language): string {
  const meta = INDIAN_LANGUAGES.find(l => l.code === language);
  return meta ? `${meta.nativeName} (${meta.name})` : language;
}

/**
 * Returns localized welcome & usage guidance spoken in Voice Assistant mode.
 */
export function getVoiceWelcomePrompt(language: Language): string {
  if (language === 'hi') {
    return 'नमस्ते! गवगाइड वॉयस असिस्टेंट में आपका स्वागत है। नीचे दिए गए बड़े माइक बटन को दबाएं और अपनी भाषा में पूछें। जैसे कि किसानों की योजनाएं, छात्रवृत्ति, या मेरी पात्रता जांचें।';
  }
  if (language === 'te') {
    return 'నమస్తే! గవ్‌గైడ్ వాయిస్ అసిస్టెంట్‌కు స్వాగతం. క్రింద ఉన్న పెద్ద మైక్ బటన్‌ను నొక్కి మీ భాషలో అడగండి. ఉదాహరణకు రైతు పథకాలు, స్కాలర్‌షిప్‌లు లేదా నా అర్హతలను పరిశీలించండి అని చెప్పండి.';
  }
  return 'Namaste! Welcome to GovGuide Voice Assistant. Tap the large microphone button and speak your question naturally. For example, ask about farmer schemes, scholarships, health insurance, or say Check my eligibility.';
}
