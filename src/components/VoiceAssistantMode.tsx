import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Mic,
  MicOff,
  Square,
  Volume2,
  VolumeX,
  Pause,
  Play,
  RotateCcw,
  MessageSquare,
  HelpCircle,
  Sparkles,
  AlertTriangle,
  ChevronRight,
  ExternalLink,
  CheckCircle2,
  Loader2,
  Globe,
  Headphones
} from 'lucide-react';
import { Language, Scheme, UserProfile } from '../types';
import { ChatMessage } from '../utils/aiAssistant';
import {
  LANG_CODE_MAP,
  playTextToSpeech,
  pauseTextToSpeech,
  resumeTextToSpeech,
  stopTextToSpeech,
  getSpeechCapabilities,
  getVoiceWelcomePrompt,
  playAudioCue,
  SpeechCapabilities
} from '../utils/speechSynthesis';
import { INDIAN_LANGUAGES } from '../utils/translations';
import { evaluateSchemeEligibility } from '../utils/eligibilityEngine';
import { getOfficialApplicationUrl } from '../utils/officialLinks';

export type VoiceState = 'idle' | 'listening' | 'processing' | 'speaking' | 'paused' | 'error';

interface VoiceAssistantModeProps {
  messages: ChatMessage[];
  onSendQuery: (queryText: string) => Promise<ChatMessage | null>;
  isLoading: boolean;
  language: Language;
  onChangeLanguage?: (lang: Language) => void;
  userProfile: UserProfile;
  onSelectScheme: (scheme: Scheme) => void;
  onSwitchToText: () => void;
  onNavigateTab?: (tab: string) => void;
  compact?: boolean;
}

const VOICE_UI_COPY: Record<'en' | 'hi' | 'te', {
  title: string;
  subtitle: string;
  startBtn: string;
  tapToSpeak: string;
  listeningLabel: string;
  processingLabel: string;
  speakingLabel: string;
  pausedLabel: string;
  readyLabel: string;
  stopConv: string;
  pauseAudio: string;
  resumeAudio: string;
  replayAudio: string;
  muteVoice: string;
  unmuteVoice: string;
  backToText: string;
  hearHelp: string;
  continuousOn: string;
  youSaid: string;
  govguideSaid: string;
  viewDetails: string;
  applyPortal: string;
  tryAsking: string;
  noMicTitle: string;
  noMicDesc: string;
}> = {
  en: {
    title: 'Talk to GovGuide',
    subtitle: 'Speak in English, Hindi, Telugu, or other Indian languages. Answers are read aloud automatically.',
    startBtn: 'Start Conversation',
    tapToSpeak: 'Tap Microphone to Speak',
    listeningLabel: 'Listening... Speak now',
    processingLabel: 'Finding matching schemes...',
    speakingLabel: 'Speaking answer aloud...',
    pausedLabel: 'Audio paused',
    readyLabel: 'Ready to listen',
    stopConv: 'Stop',
    pauseAudio: 'Pause Audio',
    resumeAudio: 'Resume Audio',
    replayAudio: 'Replay',
    muteVoice: 'Mute Voice',
    unmuteVoice: 'Unmute Voice',
    backToText: 'Text Chat',
    hearHelp: 'Hear Instructions',
    continuousOn: 'Auto-listen next question',
    youSaid: 'You said',
    govguideSaid: 'GovGuide Answer',
    viewDetails: 'View Details',
    applyPortal: 'Official Portal',
    tryAsking: 'Or tap an example question:',
    noMicTitle: 'Voice input is unavailable in this browser',
    noMicDesc: 'Speech recognition works best in Google Chrome, Microsoft Edge, or Android Chrome. You can still listen to audio responses or switch to Text Chat.'
  },
  hi: {
    title: 'गवगाइड से बात करें (वॉयस)',
    subtitle: 'हिंदी, अंग्रेजी या तेलुगु में बोलें। जवाब अपने आप पढ़कर सुनाया जाएगा।',
    startBtn: 'बातचीत शुरू करें',
    tapToSpeak: 'बोलने के लिए माइक दबाएं',
    listeningLabel: 'सुन रहे हैं... अब बोलें',
    processingLabel: 'योजनाएं खोजी जा रही हैं...',
    speakingLabel: 'जवाब सुनाया जा रहा है...',
    pausedLabel: 'आवाज़ रोकी गई',
    readyLabel: 'सुनने के लिए तैयार',
    stopConv: 'रोकें',
    pauseAudio: 'आवाज़ रोकें',
    resumeAudio: 'फिर चलाएं',
    replayAudio: 'दोबारा सुनें',
    muteVoice: 'म्यूट करें',
    unmuteVoice: 'आवाज़ चालू करें',
    backToText: 'टेक्स्ट चैट',
    hearHelp: 'निर्देश सुनें',
    continuousOn: 'जवाब के बाद अपने आप सुनें',
    youSaid: 'आपने कहा',
    govguideSaid: 'गवगाइड का जवाब',
    viewDetails: 'विवरण देखें',
    applyPortal: 'सरकारी पोर्टल',
    tryAsking: 'या उदाहरण प्रश्न दबाएं:',
    noMicTitle: 'इस ब्राउज़र में वॉयस इनपुट उपलब्ध नहीं है',
    noMicDesc: 'वॉयस इनपुट Google Chrome, Microsoft Edge या Android पर सबसे अच्छा काम करता है। आप टेक्स्ट चैट का उपयोग कर सकते हैं।'
  },
  te: {
    title: 'గవ్‌గైడ్‌తో మాట్లాడండి (వాయిస్)',
    subtitle: 'తెలుగు, హిందీ లేదా ఇంగ్లీషులో మాట్లాడండి. సమాధానం ఆటోమేటిక్‌గా చదివి వినిపించబడుతుంది.',
    startBtn: 'సంభాషణ ప్రారంభించండి',
    tapToSpeak: 'మాట్లాడటానికి మైక్ నొక్కండి',
    listeningLabel: 'వింటున్నాము... ఇప్పుడే మాట్లాడండి',
    processingLabel: 'పథకాలు వెతుకుతున్నాము...',
    speakingLabel: 'సమాధానం వినిపిస్తున్నాము...',
    pausedLabel: 'ఆడియో ఆగింది',
    readyLabel: 'వినడానికి సిద్ధంగా ఉంది',
    stopConv: 'ఆపండి',
    pauseAudio: 'ఆడియో ఆపు',
    resumeAudio: 'కొనసాగించు',
    replayAudio: 'మళ్ళీ వినండి',
    muteVoice: 'మ్యూట్',
    unmuteVoice: 'వాయిస్ ఆన్',
    backToText: 'టెక్స్ట్ చాట్',
    hearHelp: 'సూచనలు వినండి',
    continuousOn: 'తర్వాత ప్రశ్న ఆటోమేటిక్‌గా వినండి',
    youSaid: 'మీరు చెప్పింది',
    govguideSaid: 'గవ్‌గైడ్ సమాధానం',
    viewDetails: 'వివరాలు చూడండి',
    applyPortal: 'ప్రభుత్వ పోర్టల్',
    tryAsking: 'లేదా ఉదాహరణ ప్రశ్నను నొక్కండి:',
    noMicTitle: 'ఈ బ్రౌజర్‌లో వాయిస్ ఇన్‌పుట్ అందుబాటులో లేదు',
    noMicDesc: 'వాయిస్ అసిస్టెంట్ Google Chrome, Microsoft Edge లేదా Android Chrome లో బాగా పనిచేస్తుంది. మీరు టెక్స్ట్ చాట్‌కు మారవచ్చు.'
  }
};

export const VoiceAssistantMode: React.FC<VoiceAssistantModeProps> = ({
  messages,
  onSendQuery,
  isLoading,
  language,
  onChangeLanguage,
  userProfile,
  onSelectScheme,
  onSwitchToText,
  onNavigateTab,
  compact = false
}) => {
  const copy = language === 'hi' ? VOICE_UI_COPY.hi : language === 'te' ? VOICE_UI_COPY.te : VOICE_UI_COPY.en;

  const [voiceState, setVoiceState] = useState<VoiceState>('idle');
  const [liveTranscript, setLiveTranscript] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [continuousMode, setContinuousMode] = useState<boolean>(true);
  const [capabilities, setCapabilities] = useState<SpeechCapabilities>(() => getSpeechCapabilities(language));

  // Refs to prevent stale closures, duplicate recognition, or overlapping speech/requests
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const recognitionRef = useRef<any>(null);
  const isSessionActiveRef = useRef<boolean>(false);
  const isProcessingRef = useRef<boolean>(false);
  const isMutedRef = useRef<boolean>(isMuted);
  const continuousModeRef = useRef<boolean>(continuousMode);
  const languageRef = useRef<Language>(language);
  const restartTimerRef = useRef<number | null>(null);
  const silenceRetriesRef = useRef<number>(0);

  useEffect(() => {
    isMutedRef.current = isMuted;
  }, [isMuted]);

  useEffect(() => {
    continuousModeRef.current = continuousMode;
  }, [continuousMode]);

  useEffect(() => {
    languageRef.current = language;
    setCapabilities(getSpeechCapabilities(language));
  }, [language]);

  // Listen for browser async voice loading
  useEffect(() => {
    const updateCaps = () => setCapabilities(getSpeechCapabilities(languageRef.current));
    updateCaps();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.addEventListener?.('voiceschanged', updateCaps);
      return () => {
        window.speechSynthesis.removeEventListener?.('voiceschanged', updateCaps);
      };
    }
  }, []);

  // Cleanup everything on unmount
  useEffect(() => {
    return () => {
      isSessionActiveRef.current = false;
      if (restartTimerRef.current) {
        window.clearTimeout(restartTimerRef.current);
      }
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {
          // ignore
        }
        recognitionRef.current = null;
      }
      stopTextToSpeech();
    };
  }, []);

  const lastUserMessage = [...messages].reverse().find(m => m.sender === 'user');
  const lastAssistantMessage = [...messages].reverse().find(m => m.sender === 'assistant');

  const clearRestartTimer = () => {
    if (restartTimerRef.current) {
      window.clearTimeout(restartTimerRef.current);
      restartTimerRef.current = null;
    }
  };

  const stopRecognitionInstance = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.onresult = null;
        recognitionRef.current.onerror = null;
        recognitionRef.current.onend = null;
        recognitionRef.current.abort();
      } catch {
        // ignore
      }
      recognitionRef.current = null;
    }
  };

  const speakResponse = useCallback((textToSpeak: string, autoContinueAfter = true) => {
    if (isMutedRef.current || !textToSpeak.trim()) {
      if (autoContinueAfter && isSessionActiveRef.current && continuousModeRef.current) {
        clearRestartTimer();
        restartTimerRef.current = window.setTimeout(() => {
          if (isSessionActiveRef.current && !isProcessingRef.current) {
            startListeningInternal();
          }
        }, 400);
      } else {
        setVoiceState('idle');
      }
      return;
    }

    stopRecognitionInstance();
    setVoiceState('speaking');

    const started = playTextToSpeech(
      textToSpeak,
      languageRef.current,
      () => {
        if (autoContinueAfter && isSessionActiveRef.current && continuousModeRef.current && !isMutedRef.current) {
          clearRestartTimer();
          setVoiceState('idle');
          restartTimerRef.current = window.setTimeout(() => {
            if (isSessionActiveRef.current && !isProcessingRef.current) {
              startListeningInternal();
            }
          }, 500);
        } else {
          setVoiceState('idle');
        }
      },
      () => {
        setVoiceState('idle');
      }
    );

    if (!started) {
      setVoiceState('idle');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleStopConversation = useCallback(() => {
    isSessionActiveRef.current = false;
    isProcessingRef.current = false;
    silenceRetriesRef.current = 0;
    clearRestartTimer();
    stopRecognitionInstance();
    stopTextToSpeech();
    playAudioCue('stop');
    setLiveTranscript('');
    setVoiceState('idle');
  }, []);

  const handleRecognizedTranscript = useCallback(async (transcript: string) => {
    const clean = transcript.trim();
    if (!clean || isProcessingRef.current) return;

    const lower = clean.toLowerCase();

    // Built-in safe voice commands
    if (
      lower === 'stop' ||
      lower === 'stop listening' ||
      lower === 'stop conversation' ||
      lower === 'exit voice' ||
      lower === 'बंद करो' ||
      lower === 'बातचीत बंद करो' ||
      lower === 'ఆపు' ||
      lower === 'మాట్లాడటం ఆపు'
    ) {
      handleStopConversation();
      return;
    }

    if (
      lower === 'repeat' ||
      lower === 'say again' ||
      lower === 'repeat answer' ||
      lower === 'फिर से बोलो' ||
      lower === 'दोहराएं' ||
      lower === 'మళ్ళీ చెప్పు'
    ) {
      if (lastAssistantMessage?.text) {
        speakResponse(lastAssistantMessage.text, true);
      }
      return;
    }

    if (onNavigateTab) {
      if (lower.includes('open eligibility page') || lower.includes('go to eligibility')) {
        handleStopConversation();
        onNavigateTab('eligibility');
        return;
      }
      if (lower.includes('open deadlines') || lower.includes('go to deadlines')) {
        handleStopConversation();
        onNavigateTab('deadlines');
        return;
      }
      if (lower.includes('open saved') || lower.includes('go to saved')) {
        handleStopConversation();
        onNavigateTab('saved');
        return;
      }
      if (lower.includes('go to home') || lower.includes('open home')) {
        handleStopConversation();
        onNavigateTab('home');
        return;
      }
    }

    isProcessingRef.current = true;
    setVoiceState('processing');
    setErrorMessage(null);
    playAudioCue('done');

    try {
      const assistantReply = await onSendQuery(clean);
      isProcessingRef.current = false;

      if (!isSessionActiveRef.current && !assistantReply) {
        setVoiceState('idle');
        return;
      }

      if (assistantReply?.text) {
        speakResponse(assistantReply.text, true);
      } else {
        setVoiceState('idle');
      }
    } catch {
      isProcessingRef.current = false;
      setErrorMessage(
        languageRef.current === 'hi'
          ? 'उत्तर प्राप्त करने में समस्या हुई। कृपया पुनः प्रयास करें।'
          : languageRef.current === 'te'
          ? 'సమాధానం పొందడంలో సమస్య వచ్చింది. దయచేసి మళ్ళీ ప్రయత్నించండి.'
          : 'Could not reach the assistant right now. Please try speaking again.'
      );
      setVoiceState('error');
    }
  }, [handleStopConversation, lastAssistantMessage, onNavigateTab, onSendQuery, speakResponse]);

  const startListeningInternal = useCallback(() => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const SpeechRec = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRec) {
      setErrorMessage(copy.noMicDesc);
      setVoiceState('error');
      isSessionActiveRef.current = false;
      return;
    }

    if (isProcessingRef.current) return;

    clearRestartTimer();
    stopRecognitionInstance();
    stopTextToSpeech();

    try {
      const recognition = new SpeechRec();
      recognition.lang = LANG_CODE_MAP[languageRef.current] || 'en-IN';
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.maxAlternatives = 1;

      let finalCaptured = '';

      recognition.onstart = () => {
        setErrorMessage(null);
        setLiveTranscript('');
        setVoiceState('listening');
      };

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      recognition.onresult = (event: any) => {
        let interim = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const chunk = event.results[i][0]?.transcript || '';
          if (event.results[i].isFinal) {
            finalCaptured += (finalCaptured ? ' ' : '') + chunk;
          } else {
            interim += chunk;
          }
        }
        setLiveTranscript((finalCaptured || interim).trim());

        if (finalCaptured.trim()) {
          silenceRetriesRef.current = 0;
          const captured = finalCaptured.trim();
          stopRecognitionInstance();
          handleRecognizedTranscript(captured);
        }
      };

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      recognition.onerror = (event: any) => {
        const err = event?.error || 'unknown';
        stopRecognitionInstance();

        if (err === 'aborted') {
          return;
        }

        if (err === 'not-allowed' || err === 'service-not-allowed') {
          isSessionActiveRef.current = false;
          setErrorMessage(
            languageRef.current === 'hi'
              ? 'माइक्रोफ़ोन की अनुमति नहीं दी गई है। कृपया ब्राउज़र सेटिंग्स से माइक की अनुमति दें या टेक्स्ट चैट का उपयोग करें।'
              : languageRef.current === 'te'
              ? 'మైక్రోఫోన్ అనుమతి నిరాకరించబడింది. బ్రౌజర్ సెట్టింగ్స్‌లో మైక్ అనుమతి ఇవ్వండి లేదా టెక్స్ట్ చాట్ ఉపయోగించండి.'
              : 'Microphone permission was blocked. Please allow microphone access in browser settings or switch to Text Chat.'
          );
          setVoiceState('error');
          return;
        }

        if (err === 'no-speech') {
          if (isSessionActiveRef.current && silenceRetriesRef.current < 1) {
            silenceRetriesRef.current += 1;
            setErrorMessage(
              languageRef.current === 'hi'
                ? 'कोई आवाज़ नहीं सुनाई दी। कृपया फिर से बोलें।'
                : languageRef.current === 'te'
                ? 'మాటలు వినిపించలేదు. దయచేసి మళ్ళీ మాట్లాడండి.'
                : 'No speech detected. Please speak clearly after tapping the microphone.'
            );
            setVoiceState('idle');
            isSessionActiveRef.current = false;
          } else {
            isSessionActiveRef.current = false;
            setVoiceState('idle');
          }
          return;
        }

        isSessionActiveRef.current = false;
        setErrorMessage(
          languageRef.current === 'hi'
            ? `वॉयस त्रुटि (${err})। कृपया माइक दोबारा दबाएं।`
            : languageRef.current === 'te'
            ? `వాయిస్ లోపం (${err}). దయచేసి మైక్ మళ్ళీ నొక్కండి.`
            : `Voice recognition issue (${err}). Tap microphone to try again.`
        );
        setVoiceState('error');
      };

      recognition.onend = () => {
        recognitionRef.current = null;
        if (!isProcessingRef.current && !finalCaptured.trim()) {
          // Ended without final transcript
          setVoiceState(prev => (prev === 'listening' ? 'idle' : prev));
        }
      };

      recognitionRef.current = recognition;
      playAudioCue('start');
      recognition.start();
    } catch {
      isSessionActiveRef.current = false;
      setVoiceState('error');
      setErrorMessage('Unable to start microphone. Please check permissions.');
    }
  }, [copy.noMicDesc, handleRecognizedTranscript]);

  const handleMicButtonPress = () => {
    if (isLoading || voiceState === 'processing') return;

    if (voiceState === 'listening') {
      // Stop current listening cleanly
      handleStopConversation();
      return;
    }

    // User gesture starts active voice conversation
    isSessionActiveRef.current = true;
    silenceRetriesRef.current = 0;
    startListeningInternal();
  };

  const handlePauseResume = () => {
    if (voiceState === 'speaking') {
      if (pauseTextToSpeech()) {
        setVoiceState('paused');
      }
    } else if (voiceState === 'paused') {
      if (resumeTextToSpeech()) {
        setVoiceState('speaking');
      }
    }
  };

  const handleReplayLast = () => {
    if (!lastAssistantMessage?.text) return;
    setIsMuted(false);
    isMutedRef.current = false;
    speakResponse(lastAssistantMessage.text, false);
  };

  const handleToggleMute = () => {
    const next = !isMuted;
    setIsMuted(next);
    isMutedRef.current = next;
    if (next) {
      stopTextToSpeech();
      if (voiceState === 'speaking' || voiceState === 'paused') {
        setVoiceState('idle');
      }
    }
  };

  const handleHearInstructions = () => {
    setIsMuted(false);
    isMutedRef.current = false;
    const guideText = getVoiceWelcomePrompt(language);
    speakResponse(guideText, false);
  };

  const handleTapExample = async (query: string) => {
    if (isProcessingRef.current || isLoading) return;
    isSessionActiveRef.current = true;
    await handleRecognizedTranscript(query);
  };

  const activeLangMeta = INDIAN_LANGUAGES.find(l => l.code === language) || INDIAN_LANGUAGES[0];

  const exampleQuestions = language === 'hi'
    ? [
        { label: '🌾 किसान योजनाएं दिखाएं', query: 'किसानों के लिए सरकारी योजनाएं दिखाएं' },
        { label: '🎯 मेरी पात्रता जांचें', query: 'मेरी पात्रता जांचें' },
        { label: '🎓 छात्रवृत्ति योजनाएं', query: 'छात्रों के लिए छात्रवृत्ति बताएं' },
        { label: '🏥 स्वास्थ्य बीमा', query: 'मुफ्त इलाज और स्वास्थ्य बीमा योजना बताएं' }
      ]
    : language === 'te'
    ? [
        { label: '🌾 రైతు పథకాలు చూపించు', query: 'రైతుల కోసం ప్రభుత్వ సంక్షేమ పథకాలు చూపించండి' },
        { label: '🎯 నా అర్హత పరిశీలించు', query: 'నా అర్హతలను పరిశీలించండి' },
        { label: '🎓 విద్యార్థి స్కాలర్‌షిప్‌లు', query: 'విద్యార్థులకు స్కాలర్‌షిప్ పథకాలు చెప్పండి' },
        { label: '🏥 ఆరోగ్య బీమా పథకాలు', query: 'ఉచిత వైద్యం మరియు ఆరోగ్య పథకాలు చూపించు' }
      ]
    : [
        { label: '🎯 Check my eligibility', query: 'Check my eligibility for government schemes' },
        { label: '🌾 Farmer schemes', query: 'Show welfare schemes for farmers' },
        { label: '🎓 Student scholarships', query: 'What scholarships are available for students?' },
        { label: '🏥 Health & Ayushman', query: 'Show health insurance and medical schemes' }
      ];

  const statusConfig = {
    idle: {
      bg: 'bg-slate-100 border-slate-200 text-slate-800',
      dot: 'bg-slate-400',
      text: copy.readyLabel
    },
    listening: {
      bg: 'bg-rose-50 border-rose-300 text-rose-900',
      dot: 'bg-rose-600 animate-ping',
      text: copy.listeningLabel
    },
    processing: {
      bg: 'bg-indigo-50 border-indigo-300 text-indigo-900',
      dot: 'bg-indigo-600 animate-pulse',
      text: copy.processingLabel
    },
    speaking: {
      bg: 'bg-emerald-50 border-emerald-300 text-emerald-900',
      dot: 'bg-emerald-600 animate-pulse',
      text: copy.speakingLabel
    },
    paused: {
      bg: 'bg-amber-50 border-amber-300 text-amber-900',
      dot: 'bg-amber-500',
      text: copy.pausedLabel
    },
    error: {
      bg: 'bg-rose-50 border-rose-300 text-rose-900',
      dot: 'bg-rose-600',
      text: 'Action Needed'
    }
  }[voiceState];

  return (
    <div className="flex flex-col h-full bg-slate-50 overflow-y-auto">
      {/* Voice Assistant Top Control Strip */}
      <div className="bg-white border-b border-slate-200 px-3 sm:px-5 py-3 flex flex-wrap items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-8 h-8 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
            <Headphones className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <h3 className="text-xs sm:text-sm font-bold text-slate-900 truncate">{copy.title}</h3>
            <p className="text-[11px] text-slate-500 truncate">
              {activeLangMeta.nativeName} ({activeLangMeta.bcp47})
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {/* Quick Voice Language Toggle */}
          {onChangeLanguage && (
            <div className="inline-flex items-center bg-slate-100 rounded-xl p-0.5 border border-slate-200">
              {(['en', 'hi', 'te'] as Language[]).map(code => (
                <button
                  key={code}
                  type="button"
                  onClick={() => onChangeLanguage(code)}
                  className={`px-2 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                    language === code
                      ? 'bg-indigo-600 text-white shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {code === 'en' ? 'EN' : code === 'hi' ? 'हिन्दी' : 'తెలుగు'}
                </button>
              ))}
            </div>
          )}

          <button
            type="button"
            onClick={handleHearInstructions}
            className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 px-2.5 py-1.5 rounded-xl transition-colors cursor-pointer"
            title="Hear spoken instructions"
          >
            <HelpCircle className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{copy.hearHelp}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              handleStopConversation();
              onSwitchToText();
            }}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-300 px-3 py-1.5 rounded-xl transition-colors cursor-pointer"
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>{copy.backToText}</span>
          </button>
        </div>
      </div>

      {/* Main Accessible Voice Stage */}
      <div className={`flex-1 flex flex-col items-center p-4 sm:p-6 space-y-5 ${compact ? 'justify-start' : 'justify-start max-w-3xl mx-auto w-full'}`}>
        {/* Browser Compatibility Warning if SpeechRecognition unsupported */}
        {!capabilities.hasSpeechRecognition && (
          <div className="w-full bg-amber-50 border border-amber-300 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div className="text-xs text-amber-950">
                <p className="font-bold">{copy.noMicTitle}</p>
                <p className="mt-0.5 text-amber-800">{copy.noMicDesc}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={onSwitchToText}
              className="shrink-0 px-3.5 py-2 bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs rounded-xl cursor-pointer"
            >
              {copy.backToText}
            </button>
          </div>
        )}

        {/* Clear Status Pill */}
        <div className={`inline-flex items-center gap-2.5 px-4 py-2 rounded-full border text-xs sm:text-sm font-bold shadow-2xs ${statusConfig.bg}`}>
          <span className={`w-2.5 h-2.5 rounded-full ${statusConfig.dot}`} />
          <span>{statusConfig.text}</span>
        </div>

        {/* Central Giant Accessible Microphone Control */}
        <div className="flex flex-col items-center text-center space-y-3 py-2">
          <div className="relative flex items-center justify-center">
            {voiceState === 'listening' && (
              <>
                <span className="absolute w-32 h-32 rounded-full bg-rose-400/25 animate-ping" />
                <span className="absolute w-28 h-28 rounded-full bg-rose-500/20 animate-pulse" />
              </>
            )}
            {voiceState === 'speaking' && (
              <span className="absolute w-30 h-30 rounded-full bg-emerald-400/25 animate-pulse" />
            )}

            <button
              type="button"
              id="voice-assistant-main-mic-btn"
              onClick={handleMicButtonPress}
              disabled={!capabilities.hasSpeechRecognition || voiceState === 'processing' || isLoading}
              aria-label={voiceState === 'listening' ? copy.stopConv : copy.tapToSpeak}
              className={`relative z-10 w-24 h-24 sm:w-28 sm:h-28 rounded-full flex flex-col items-center justify-center shadow-xl transition-all transform active:scale-95 cursor-pointer border-4 ${
                voiceState === 'listening'
                  ? 'bg-rose-600 hover:bg-rose-700 text-white border-rose-200'
                  : voiceState === 'processing' || isLoading
                  ? 'bg-indigo-600 text-white border-indigo-200 opacity-85 cursor-wait'
                  : voiceState === 'speaking'
                  ? 'bg-emerald-600 hover:bg-emerald-700 text-white border-emerald-200'
                  : 'bg-indigo-600 hover:bg-indigo-700 text-white border-indigo-200 hover:scale-105'
              } disabled:opacity-45 disabled:cursor-not-allowed`}
            >
              {voiceState === 'processing' || isLoading ? (
                <Loader2 className="w-10 h-10 animate-spin" />
              ) : voiceState === 'listening' ? (
                <MicOff className="w-10 h-10" />
              ) : (
                <Mic className="w-10 h-10" />
              )}
            </button>
          </div>

          <p className="text-sm sm:text-base font-bold text-slate-900">
            {voiceState === 'listening'
              ? copy.listeningLabel
              : voiceState === 'processing' || isLoading
              ? copy.processingLabel
              : isSessionActiveRef.current
              ? copy.tapToSpeak
              : copy.startBtn}
          </p>
          <p className="text-xs text-slate-600 max-w-md">{copy.subtitle}</p>
        </div>

        {/* Accessible Playback & Session Control Buttons (Large Tap Targets) */}
        <div className="w-full max-w-xl grid grid-cols-2 sm:grid-cols-4 gap-2">
          {/* Stop Conversation */}
          <button
            type="button"
            onClick={handleStopConversation}
            className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-800 text-xs font-bold transition-colors cursor-pointer min-h-[44px]"
          >
            <Square className="w-3.5 h-3.5 fill-current" />
            <span>{copy.stopConv}</span>
          </button>

          {/* Pause / Resume Audio */}
          <button
            type="button"
            onClick={handlePauseResume}
            disabled={voiceState !== 'speaking' && voiceState !== 'paused'}
            className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 disabled:opacity-40 text-slate-800 text-xs font-bold transition-colors cursor-pointer min-h-[44px]"
          >
            {voiceState === 'paused' ? (
              <>
                <Play className="w-3.5 h-3.5 text-emerald-600" />
                <span>{copy.resumeAudio}</span>
              </>
            ) : (
              <>
                <Pause className="w-3.5 h-3.5 text-amber-600" />
                <span>{copy.pauseAudio}</span>
              </>
            )}
          </button>

          {/* Replay Last Answer */}
          <button
            type="button"
            onClick={handleReplayLast}
            disabled={!lastAssistantMessage?.text}
            className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 disabled:opacity-40 text-slate-800 text-xs font-bold transition-colors cursor-pointer min-h-[44px]"
          >
            <RotateCcw className="w-3.5 h-3.5 text-indigo-600" />
            <span>{copy.replayAudio}</span>
          </button>

          {/* Mute / Unmute */}
          <button
            type="button"
            onClick={handleToggleMute}
            className={`flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl border text-xs font-bold transition-colors cursor-pointer min-h-[44px] ${
              isMuted
                ? 'bg-amber-100 border-amber-300 text-amber-900'
                : 'bg-white border-slate-300 hover:bg-slate-100 text-slate-800'
            }`}
          >
            {isMuted ? (
              <>
                <VolumeX className="w-3.5 h-3.5 text-amber-700" />
                <span>{copy.unmuteVoice}</span>
              </>
            ) : (
              <>
                <Volume2 className="w-3.5 h-3.5 text-emerald-600" />
                <span>{copy.muteVoice}</span>
              </>
            )}
          </button>
        </div>

        {/* Continuous Conversation Toggle */}
        <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 px-3.5 py-2 rounded-xl cursor-pointer select-none shadow-2xs">
          <input
            type="checkbox"
            checked={continuousMode}
            onChange={(e) => setContinuousMode(e.target.checked)}
            className="rounded text-indigo-600 focus:ring-indigo-500"
          />
          <span>{copy.continuousOn}</span>
        </label>

        {/* Regional Voice Availability Advisory (Informational only) */}
        {capabilities.hasSpeechSynthesis && !capabilities.hasExactLanguageVoice && language !== 'en' && (
          <div className="w-full max-w-xl bg-slate-100 border border-slate-200 rounded-xl px-3.5 py-2.5 text-[11px] text-slate-600 flex items-center gap-2">
            <Globe className="w-4 h-4 text-indigo-500 shrink-0" />
            <span>
              Browser TTS voice for <strong>{activeLangMeta.name}</strong> depends on device voice packs. Written answers and schemes always appear clearly below.
            </span>
          </div>
        )}

        {/* Error Display */}
        {errorMessage && (
          <div className="w-full max-w-xl bg-rose-50 border border-rose-200 text-rose-900 rounded-xl p-3.5 text-xs font-medium flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Live Recognized Speech / Last User Transcript */}
        {(liveTranscript || lastUserMessage) && (
          <div className="w-full max-w-xl bg-indigo-600 text-white rounded-2xl p-4 shadow-sm">
            <span className="text-[10px] uppercase tracking-wider font-bold text-indigo-200 block mb-1">
              {copy.youSaid}:
            </span>
            <p className="text-sm sm:text-base font-semibold leading-snug break-words">
              &ldquo;{liveTranscript || lastUserMessage?.text}&rdquo;
            </p>
          </div>
        )}

        {/* Latest AI Answer Card (Synchronized with Spoken Text) */}
        {lastAssistantMessage && (
          <div className="w-full max-w-xl bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-sm space-y-3">
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-100">
              <span className="text-xs font-bold text-indigo-700 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4" />
                <span>{copy.govguideSaid}</span>
              </span>
              <button
                type="button"
                onClick={handleReplayLast}
                className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 px-2.5 py-1 rounded-lg cursor-pointer"
              >
                <Volume2 className="w-3.5 h-3.5" />
                <span>{copy.replayAudio}</span>
              </button>
            </div>

            <div className="text-sm text-slate-800 leading-relaxed whitespace-pre-line break-words">
              {lastAssistantMessage.text}
            </div>

            {/* Tappable Matched Schemes from Voice Query */}
            {lastAssistantMessage.schemes && lastAssistantMessage.schemes.length > 0 && (
              <div className="pt-3 border-t border-slate-100 space-y-2">
                <span className="text-[11px] font-bold uppercase tracking-wide text-slate-500 block">
                  Matching Schemes ({lastAssistantMessage.schemes.length})
                </span>
                <div className="space-y-2">
                  {lastAssistantMessage.schemes.slice(0, 4).map(scheme => {
                    const localizedTitle = scheme.translations?.[language]?.scheme_name || scheme.scheme_name;
                    const elig = evaluateSchemeEligibility(scheme, userProfile);
                    return (
                      <div
                        key={scheme.scheme_id}
                        className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-1.5 mb-1">
                            <span className="text-[10px] font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full inline-flex items-center gap-1">
                              <CheckCircle2 className="w-3 h-3" />
                              {elig.matching_score}% Match
                            </span>
                            <span className="text-[10px] font-semibold bg-slate-200 text-slate-700 px-2 py-0.5 rounded-full">
                              {scheme.government_level === 'Central' ? 'Central' : scheme.state}
                            </span>
                          </div>
                          <h4 className="text-xs sm:text-sm font-bold text-slate-900 line-clamp-2">
                            {localizedTitle}
                          </h4>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              stopTextToSpeech();
                              onSelectScheme(scheme);
                            }}
                            className="px-3 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl inline-flex items-center gap-1 cursor-pointer"
                          >
                            <span>{copy.viewDetails}</span>
                            <ChevronRight className="w-3.5 h-3.5" />
                          </button>
                          <a
                            href={getOfficialApplicationUrl(scheme)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-3 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 text-xs font-bold rounded-xl inline-flex items-center gap-1"
                          >
                            <span>{copy.applyPortal}</span>
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Quick Tappable Example Voice Prompts */}
        <div className="w-full max-w-xl space-y-2 pb-4">
          <span className="text-xs font-bold text-slate-600 block">{copy.tryAsking}</span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {exampleQuestions.map((item, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleTapExample(item.query)}
                disabled={isProcessingRef.current || isLoading}
                className="text-left px-3.5 py-2.5 rounded-xl bg-white hover:bg-indigo-50 border border-slate-200 hover:border-indigo-300 text-xs font-semibold text-slate-800 transition-colors shadow-2xs cursor-pointer"
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
