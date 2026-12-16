import React, { useState, useRef, useEffect } from 'react';
import {
  Sparkles,
  Send,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  X,
  Maximize2,
  Minimize2,
  RotateCcw,
  Bookmark,
  BookmarkCheck,
  Scale,
  ExternalLink,
  ChevronRight,
  ShieldCheck,
  User,
  Building2,
  Coins,
  CheckCircle2,
  MessageSquare,
  HelpCircle,
  Calendar,
  Layers,
  History,
  Search,
  Headphones
} from 'lucide-react';
import { Scheme, Language, UserProfile } from '../types';
import { CATEGORIES } from '../data/categories';
import { CategoryIcon, getCategoryBadgeClasses } from './CategoryIcon';
import { ChatMessage, processChatQuery } from '../utils/aiAssistant';
import { playTextToSpeech, stopTextToSpeech } from '../utils/speechSynthesis';
import { UI_STRINGS } from '../utils/translations';
import { evaluateSchemeEligibility } from '../utils/eligibilityEngine';
import { getOfficialApplicationUrl } from '../utils/officialLinks';
import { VoiceAssistantMode } from './VoiceAssistantMode';

interface ChatbotDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  schemes: Scheme[];
  language: Language;
  onChangeLanguage?: (lang: Language) => void;
  userProfile: UserProfile;
  setUserProfile: React.Dispatch<React.SetStateAction<UserProfile>>;
  onSelectScheme: (scheme: Scheme) => void;
  savedSchemeIds: string[];
  onToggleSave: (id: string) => void;
  comparedSchemes: Scheme[];
  onToggleCompare: (scheme: Scheme) => void;
  isFullScreenMode?: boolean;
  onToggleFullScreen?: () => void;
  initialMode?: 'text' | 'voice';
  onNavigateTab?: (tab: string) => void;
}

export const ChatbotDrawer: React.FC<ChatbotDrawerProps> = ({
  isOpen,
  onClose,
  schemes,
  language,
  onChangeLanguage,
  userProfile,
  setUserProfile,
  onSelectScheme,
  savedSchemeIds,
  onToggleSave,
  comparedSchemes,
  onToggleCompare,
  isFullScreenMode = false,
  onToggleFullScreen,
  initialMode = 'text',
  onNavigateTab
}) => {
  const [assistantMode, setAssistantMode] = useState<'text' | 'voice'>(initialMode);

  useEffect(() => {
    if (isOpen) {
      setAssistantMode(initialMode);
    } else {
      stopTextToSpeech();
    }
  }, [isOpen, initialMode]);
  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    {
      id: 'welcome-1',
      sender: 'assistant',
      text: language === 'te'
        ? `నమస్తే! నేను మీ గవ్‌గైడ్ ఏఐ సంక్షేమ సహాయకుడిని. 4,670+ కేంద్ర, రాష్ట్ర ప్రభుత్వ పథకాల్లో మీ అర్హతలను సరిచూడటం, ప్రయోజనాలను లెక్కించడం మరియు అధికారిక దరఖాస్తు లింకులు పొందడంలో నేను మీకు సహాయపడగలను. మీకు ఏమి కావాలో అడగండి లేదా క్రింది విభాగాలను ఎంచుకోండి.`
        : language === 'hi'
        ? `नमस्ते! मैं आपका गवगाइड एआई कल्याणकारी योजना सहायक हूं। मैं 4,670+ केंद्रीय एवं राज्य योजनाओं में आपकी पात्रता जांचने, लाभों की तुलना करने और आवेदन लिंक्स खोजने में सहायता कर सकता हूं। आप क्या जानना चाहते हैं?`
        : `Namaste! I am your GovGuide Citizen AI Assistant. I can help you find government schemes across 4,670+ Central and State programs, evaluate your exact eligibility in real time, compare benefits, and guide your application. How can I assist you today?`,
      timestamp: 'Just now',
      categories: CATEGORIES,
      quickActions: [
        { label: '🎯 Check My Eligibility', query: 'Check my eligibility for government schemes' },
        { label: '🌾 Farmer & PM-Kisan', query: 'Show welfare schemes for farmers' },
        { label: '🎓 Scholarships', query: 'What scholarships are available for students?' },
        { label: '🏥 Health & Ayushman', query: 'Tell me about health insurance and treatment schemes' },
        { label: '👵 Old Age & Widow Pensions', query: 'Show pension schemes for senior citizens' }
      ]
    }
  ]);

  const [inputQuery, setInputQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [speakingMessageId, setSpeakingMessageId] = useState<string | null>(null);

  // Recent Searches (last 5 user queries persisted to localStorage)
  const [recentSearches, setRecentSearches] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('govguide_chatbot_recent_searches');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const saveRecentSearch = (queryText: string) => {
    const trimmed = queryText.trim();
    if (!trimmed || trimmed.length < 2) return;
    setRecentSearches(prev => {
      // Deduplicate case-insensitively, put latest first, cap at 5
      const filtered = prev.filter(q => q.toLowerCase() !== trimmed.toLowerCase());
      const updated = [trimmed, ...filtered].slice(0, 5);
      try {
        localStorage.setItem('govguide_chatbot_recent_searches', JSON.stringify(updated));
      } catch (err) {
        console.warn('Failed to save recent search to localStorage', err);
      }
      return updated;
    });
  };

  const handleClearRecentSearches = () => {
    setRecentSearches([]);
    try {
      localStorage.removeItem('govguide_chatbot_recent_searches');
    } catch (err) {
      console.warn(err);
    }
  };

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const t = UI_STRINGS[language];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
      setTimeout(() => inputRef.current?.focus(), 150);
    }
  }, [isOpen, messages]);

  const handleSendMessage = async (textToSend?: string): Promise<ChatMessage | null> => {
    const query = (textToSend || inputQuery).trim();
    if (!query || isLoading) return null;

    saveRecentSearch(query);

    const userMessageId = `user-${Date.now()}`;
    const userMessage: ChatMessage = {
      id: userMessageId,
      sender: 'user',
      text: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMessage]);
    setInputQuery('');
    setIsLoading(true);

    try {
      const response = await processChatQuery({
        query,
        conversationHistory: messages,
        schemes,
        userProfile,
        language
      });

      const assistantMessage: ChatMessage = {
        id: `assistant-${Date.now()}`,
        sender: 'assistant',
        text: response.text,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        schemes: response.matchedSchemes,
        categories: response.categories,
        showProfileWidget: response.showProfileWidget,
        comparisonSchemes: response.comparisonSchemes,
        quickActions: response.quickActions
      };

      setMessages(prev => [...prev, assistantMessage]);
      return assistantMessage;
    } catch (err) {
      console.error('Chat error:', err);
      const fallbackMsg: ChatMessage = {
        id: `error-${Date.now()}`,
        sender: 'assistant',
        text: 'I apologize, but I encountered an error searching the scheme reference database. Please try again with a specific keyword like "farmers", "scholarship", or "health".',
        timestamp: 'Just now'
      };
      setMessages(prev => [...prev, fallbackMsg]);
      return fallbackMsg;
    } finally {
      setIsLoading(false);
    }
  };

  // Voice Speech Recognition
  const handleVoiceInput = () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert('Voice recognition is not supported in this browser. Please type your query.');
      return;
    }

    if (isListening) {
      setIsListening(false);
      return;
    }

    const recognition = new SpeechRecognition();
    const speechLangMap: Record<string, string> = {
      te: 'te-IN', hi: 'hi-IN', ta: 'ta-IN', kn: 'kn-IN', ml: 'ml-IN',
      mr: 'mr-IN', gu: 'gu-IN', bn: 'bn-IN', pa: 'pa-IN', or: 'or-IN',
      as: 'as-IN', ur: 'ur-IN', sa: 'sa-IN', ne: 'ne-NP', sd: 'sd-IN',
      ks: 'ks-IN', kok: 'kok-IN', mai: 'mai-IN', mni: 'mni-IN', en: 'en-IN'
    };
    recognition.lang = speechLangMap[language] || 'en-IN';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    setIsListening(true);
    recognition.start();

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    recognition.onresult = (event: any) => {
      const spokenText = event.results[0][0].transcript;
      setIsListening(false);
      setInputQuery(spokenText);
      handleSendMessage(spokenText);
    };

    recognition.onerror = () => {
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };
  };

  // Text-To-Speech Narration for a message
  const handleNarrate = (messageId: string, text: string) => {
    if (speakingMessageId === messageId) {
      stopTextToSpeech();
      setSpeakingMessageId(null);
      return;
    }

    stopTextToSpeech();
    setSpeakingMessageId(messageId);
    playTextToSpeech(
      text,
      language,
      () => setSpeakingMessageId(null),
      () => setSpeakingMessageId(null)
    );
  };

  const handleClearChat = () => {
    setMessages([
      {
        id: `welcome-${Date.now()}`,
        sender: 'assistant',
        text: language === 'te'
          ? 'చరిత్ర రీసెట్ చేయబడింది. మీకు ఏ ప్రభుత్వ పథకం లేదా అర్హత గురించి తెలుసుకోవాలనుకుంటున్నారో తెలియజేయండి.'
          : language === 'hi'
          ? 'चैट इतिहास रीसेट हो गया है। आप किस योजना या पात्रता के बारे में जानकारी चाहते हैं?'
          : 'Chat history cleared. What government scheme or eligibility criteria would you like to explore?',
        timestamp: 'Just now',
        categories: CATEGORIES,
        quickActions: [
          { label: '🎯 Check My Eligibility', query: 'Check my eligibility for government schemes' },
          { label: '🌾 Farmer Schemes', query: 'Show agricultural schemes for farmers' },
          { label: '🎓 Student Scholarships', query: 'What scholarships are available for students?' },
          { label: '🏥 Healthcare Coverage', query: 'Show health schemes and hospital treatment subsidies' }
        ]
      }
    ]);
  };

  if (!isOpen) return null;

  return (
    <div 
      className={`fixed z-50 transition-all duration-300 flex flex-col bg-white shadow-2xl border border-slate-200 overflow-hidden ${
        isFullScreenMode
          ? 'inset-0 w-full h-[100dvh] rounded-none'
          : 'inset-0 w-full h-[100dvh] rounded-none sm:inset-auto sm:bottom-4 sm:right-4 sm:w-[480px] md:w-[540px] sm:h-[680px] sm:max-h-[90dvh] sm:rounded-2xl'
      }`}
    >
      {/* Top Assistant Header */}
      <div className="bg-slate-900 text-white px-4 sm:px-5 py-3 flex items-center justify-between border-b border-slate-800 flex-shrink-0 gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="relative shrink-0">
            <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center text-white shadow-md">
              <Sparkles className="w-5 h-5" />
            </div>
            <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-500 border-2 border-slate-900"></span>
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-sm font-bold tracking-tight text-white truncate">GovGuide Assistant</h2>
              <span className="text-[10px] font-semibold bg-emerald-950 text-emerald-300 border border-emerald-800 px-1.5 py-0.2 rounded-full whitespace-nowrap">
                4,670+ Schemes
              </span>
            </div>
            <p className="text-[11px] text-slate-400 truncate">
              Instant eligibility • Text &amp; Voice • Direct portal links
            </p>
          </div>
        </div>

        {/* Header Controls */}
        <div className="flex items-center gap-1 text-slate-400 shrink-0">
          <button
            onClick={handleClearChat}
            className="p-2 rounded-lg hover:bg-slate-800 hover:text-white transition-colors cursor-pointer"
            title="Clear Chat History"
            aria-label="Clear chat history"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          {onToggleFullScreen && (
            <button
              onClick={onToggleFullScreen}
              className="p-2 rounded-lg hover:bg-slate-800 hover:text-white transition-colors hidden sm:inline-flex cursor-pointer"
              title={isFullScreenMode ? 'Collapse to popup' : 'Expand full screen'}
            >
              {isFullScreenMode ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>
          )}

          <button
            onClick={() => {
              stopTextToSpeech();
              onClose();
            }}
            className="p-2 rounded-lg hover:bg-slate-800 hover:text-white transition-colors cursor-pointer"
            title="Close Assistant"
            aria-label="Close assistant"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Mode Switcher: Text Chat vs Talk to GovGuide (Voice Assistant) */}
      <div className="bg-slate-950 px-3 py-2 border-b border-slate-800 grid grid-cols-2 gap-2 flex-shrink-0">
        <button
          type="button"
          id="drawer-mode-text-btn"
          onClick={() => {
            stopTextToSpeech();
            setAssistantMode('text');
          }}
          className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            assistantMode === 'text'
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800 hover:text-white'
          }`}
        >
          <MessageSquare className="w-3.5 h-3.5" />
          <span>Text Chat</span>
        </button>

        <button
          type="button"
          id="drawer-mode-voice-btn"
          onClick={() => {
            stopTextToSpeech();
            setAssistantMode('voice');
          }}
          className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            assistantMode === 'voice'
              ? 'bg-emerald-600 text-white shadow-sm'
              : 'bg-slate-800/80 text-emerald-300 hover:bg-slate-800 hover:text-white border border-emerald-700/40'
          }`}
        >
          <Headphones className="w-3.5 h-3.5" />
          <span>Talk to GovGuide (Voice)</span>
        </button>
      </div>

      {assistantMode === 'voice' ? (
        <div className="flex-1 min-h-0 overflow-hidden">
          <VoiceAssistantMode
            messages={messages}
            onSendQuery={handleSendMessage}
            isLoading={isLoading}
            language={language}
            onChangeLanguage={onChangeLanguage}
            userProfile={userProfile}
            onSelectScheme={onSelectScheme}
            onSwitchToText={() => setAssistantMode('text')}
            onNavigateTab={onNavigateTab}
            compact={true}
          />
        </div>
      ) : (
        <>
      {/* Category Shortcuts Strip with Icons */}
      <div className="bg-slate-50 border-b border-slate-200 px-3 py-2 overflow-x-auto scrollbar-none flex items-center gap-1.5 flex-shrink-0">
        <span className="text-[11px] font-semibold text-slate-500 whitespace-nowrap mr-1 flex items-center gap-1">
          <Layers className="w-3 h-3 text-indigo-600" />
          Sectors:
        </span>

        {CATEGORIES.map(cat => {
          const localizedName = cat.category_name[language] || cat.category_name.en;
          return (
            <button
              key={cat.category_id}
              onClick={() => handleSendMessage(`Show me government welfare schemes in ${localizedName}`)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold bg-white hover:bg-indigo-50 border border-slate-200 hover:border-indigo-300 text-slate-700 hover:text-indigo-700 whitespace-nowrap transition-all shadow-xs"
            >
              <CategoryIcon categoryId={cat.category_id} className="w-3.5 h-3.5 text-indigo-600" />
              <span>{localizedName}</span>
            </button>
          );
        })}
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 p-4 overflow-y-auto space-y-4 bg-slate-100/60">
        {messages.map((message) => {
          const isAssistant = message.sender === 'assistant';

          return (
            <div
              key={message.id}
              className={`flex flex-col ${isAssistant ? 'items-start' : 'items-end'}`}
            >
              {/* Message Bubble Container */}
              <div
                className={`max-w-[92%] sm:max-w-[85%] rounded-2xl p-4 text-xs sm:text-sm leading-relaxed ${
                  isAssistant
                    ? 'bg-white border border-slate-200/90 text-slate-800 shadow-xs'
                    : 'bg-indigo-600 text-white shadow-xs rounded-tr-none'
                }`}
              >
                {/* Assistant Name & Voice Bar */}
                {isAssistant && (
                  <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-100 text-[11px]">
                    <span className="font-bold text-indigo-600 flex items-center gap-1">
                      <Sparkles className="w-3 h-3" />
                      GovGuide AI
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="text-slate-400">{message.timestamp}</span>
                      <button
                        onClick={() => handleNarrate(message.id, message.text)}
                        className={`p-1 rounded hover:bg-slate-100 transition-colors ${
                          speakingMessageId === message.id ? 'text-indigo-600 bg-indigo-50 animate-pulse' : 'text-slate-400'
                        }`}
                        title="Listen to response"
                      >
                        {speakingMessageId === message.id ? (
                          <VolumeX className="w-3.5 h-3.5" />
                        ) : (
                          <Volume2 className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>
                  </div>
                )}

                {/* Body Text */}
                <div className="whitespace-pre-line text-xs sm:text-sm">
                  {message.text}
                </div>

                {/* Interactive Scheme Cards List inside Message */}
                {message.schemes && message.schemes.length > 0 && (
                  <div className="mt-3 space-y-2.5 pt-3 border-t border-slate-100">
                    <span className="text-[11px] font-bold text-slate-700 uppercase tracking-wide block">
                      Recommended Schemes ({message.schemes.length}):
                    </span>

                    {message.schemes.map((scheme) => {
                      const localizedTitle = scheme.translations?.[language]?.scheme_name || scheme.scheme_name;
                      const localizedBenefits = scheme.translations?.[language]?.benefits || scheme.benefits;
                      const isSaved = savedSchemeIds.includes(scheme.scheme_id);
                      const isCompared = comparedSchemes.some(s => s.scheme_id === scheme.scheme_id);
                      const eligibility = evaluateSchemeEligibility(scheme, userProfile);

                      return (
                        <div
                          key={scheme.scheme_id}
                          className="bg-slate-50 border border-slate-200 rounded-xl p-3 hover:border-indigo-300 transition-all text-xs"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
                              {/* Category Badge with Icon */}
                              {scheme.category_id && (
                                <span className={getCategoryBadgeClasses(scheme.category_id)}>
                                  <CategoryIcon categoryId={scheme.category_id} className="w-3 h-3" />
                                  <span>
                                    {CATEGORIES.find(c => c.category_id === scheme.category_id)?.category_name[language] ||
                                     CATEGORIES.find(c => c.category_id === scheme.category_id)?.category_name.en ||
                                     scheme.category_id}
                                  </span>
                                </span>
                              )}

                              {/* Level Badge */}
                              <span className={`text-[10px] font-semibold px-1.5 py-0.2 rounded-full ${
                                scheme.level === 'Central' || scheme.government_level === 'Central'
                                  ? 'bg-amber-100 text-amber-900 border border-amber-300'
                                  : 'bg-emerald-100 text-emerald-900 border border-emerald-300'
                              }`}>
                                {scheme.level === 'Central' || scheme.government_level === 'Central' ? 'Central' : scheme.state}
                              </span>

                              {/* Match Score */}
                              <span className={`text-[10px] font-bold px-1.5 py-0.2 rounded-full ${
                                eligibility.is_eligible ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                              }`}>
                                {eligibility.matching_score}% Match
                              </span>
                            </div>

                            {/* Save Button */}
                            <button
                              onClick={() => onToggleSave(scheme.scheme_id)}
                              className={`p-1 rounded border transition-colors ${
                                isSaved
                                  ? 'bg-amber-50 text-amber-600 border-amber-300'
                                  : 'bg-white text-slate-400 border-slate-200 hover:text-slate-600'
                              }`}
                              title={isSaved ? 'Remove from Saved' : 'Save Scheme'}
                            >
                              {isSaved ? <BookmarkCheck className="w-3.5 h-3.5" /> : <Bookmark className="w-3.5 h-3.5" />}
                            </button>
                          </div>

                          {/* Title */}
                          <h4 
                            onClick={() => onSelectScheme(scheme)}
                            className="font-bold text-slate-900 hover:text-indigo-600 cursor-pointer text-xs sm:text-sm line-clamp-1"
                          >
                            {localizedTitle}
                          </h4>

                          {/* Benefits Snippet */}
                          <p className="text-slate-600 text-[11px] mt-1 line-clamp-2 leading-relaxed">
                            {localizedBenefits}
                          </p>

                          {/* Action Buttons Row */}
                          <div className="mt-2.5 pt-2 border-t border-slate-200/80 flex flex-wrap items-center justify-between gap-2">
                            <button
                              onClick={() => onSelectScheme(scheme)}
                              className="inline-flex items-center gap-1 text-[11px] font-bold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 px-2.5 py-1 rounded-lg transition-colors"
                            >
                              <span>View Details & Rules</span>
                              <ChevronRight className="w-3 h-3" />
                            </button>

                            <div className="flex items-center gap-1.5">
                              <button
                                onClick={() => onToggleCompare(scheme)}
                                className={`text-[11px] font-semibold px-2 py-1 rounded-lg border transition-colors flex items-center gap-1 ${
                                  isCompared
                                    ? 'bg-indigo-600 text-white border-indigo-600'
                                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                                }`}
                              >
                                <Scale className="w-3 h-3" />
                                <span>{isCompared ? 'Compared' : 'Compare'}</span>
                              </button>

                              <a
                                href={getOfficialApplicationUrl(scheme)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-[11px] text-emerald-700 hover:text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 px-2 py-1 rounded-lg flex items-center gap-1 transition-colors font-semibold"
                                title="Apply on Official Government Portal"
                              >
                                <span>Official Portal</span>
                                <ExternalLink className="w-3 h-3" />
                              </a>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Inline Comparison Table if applicable */}
                {message.comparisonSchemes && message.comparisonSchemes.length >= 2 && (
                  <div className="mt-3 pt-3 border-t border-slate-100">
                    <span className="text-[11px] font-bold text-slate-700 uppercase tracking-wide block mb-2">
                      Side-by-Side Comparison:
                    </span>
                    <div className="overflow-x-auto border border-slate-200 rounded-xl bg-white">
                      <table className="w-full text-[11px] text-left">
                        <thead>
                          <tr className="bg-slate-100 border-b border-slate-200">
                            <th className="p-2 font-bold text-slate-700">Scheme</th>
                            <th className="p-2 font-bold text-slate-700">Govt Level</th>
                            <th className="p-2 font-bold text-slate-700">DBT</th>
                            <th className="p-2 font-bold text-slate-700">Mode</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {message.comparisonSchemes.map(s => (
                            <tr key={s.scheme_id} className="hover:bg-slate-50">
                              <td className="p-2 font-medium text-slate-900 max-w-[150px] truncate">{s.scheme_name}</td>
                              <td className="p-2 text-slate-600">{s.government_level || s.level}</td>
                              <td className="p-2">{s.dbt_scheme ? '✅ Yes' : '❌ No'}</td>
                              <td className="p-2 text-slate-600">{s.application_mode}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* Profile Adjuster Widget if applicable */}
                {message.showProfileWidget && (
                  <div className="mt-3 p-3 bg-indigo-50/70 border border-indigo-200 rounded-xl">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[11px] font-bold text-indigo-950 uppercase flex items-center gap-1">
                        <User className="w-3 h-3 text-indigo-600" />
                        Active Citizen Profile
                      </span>
                      <span className="text-[10px] text-indigo-700 font-semibold bg-indigo-100 px-1.5 py-0.2 rounded">
                        Evaluated Live
                      </span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-[11px]">
                      <div className="bg-white p-1.5 rounded border border-indigo-100">
                        <span className="text-slate-500 block text-[10px]">Age</span>
                        <strong className="text-slate-900">{userProfile.age} Years</strong>
                      </div>
                      <div className="bg-white p-1.5 rounded border border-indigo-100">
                        <span className="text-slate-500 block text-[10px]">State</span>
                        <strong className="text-slate-900">{userProfile.state}</strong>
                      </div>
                      <div className="bg-white p-1.5 rounded border border-indigo-100">
                        <span className="text-slate-500 block text-[10px]">Social Category</span>
                        <strong className="text-slate-900">{userProfile.social_category}</strong>
                      </div>
                      <div className="bg-white p-1.5 rounded border border-indigo-100">
                        <span className="text-slate-500 block text-[10px]">Income</span>
                        <strong className="text-slate-900">₹{(userProfile.annual_income ?? 0).toLocaleString()}</strong>
                      </div>
                      <div className="bg-white p-1.5 rounded border border-indigo-100">
                        <span className="text-slate-500 block text-[10px]">Farmer</span>
                        <strong className="text-slate-900">{userProfile.is_farmer ? 'Yes' : 'No'}</strong>
                      </div>
                      <div className="bg-white p-1.5 rounded border border-indigo-100">
                        <span className="text-slate-500 block text-[10px]">BPL Card</span>
                        <strong className="text-slate-900">{userProfile.is_bpl_card_holder ? 'Yes' : 'No'}</strong>
                      </div>
                    </div>

                    <div className="mt-2.5 flex items-center justify-between gap-2">
                      <span className="text-[10px] text-slate-500">
                        Want to tweak your profile for different results?
                      </span>
                      <button
                        onClick={() => handleSendMessage('Check my eligibility after changing profile details')}
                        className="text-[10px] font-bold text-indigo-700 hover:text-indigo-900 bg-white border border-indigo-200 px-2 py-0.5 rounded shadow-xs"
                      >
                        Re-check
                      </button>
                    </div>
                  </div>
                )}

                {/* Quick Action Suggestion Chips */}
                {message.quickActions && message.quickActions.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-slate-100 flex flex-wrap gap-1.5">
                    {message.quickActions.map((action, idx) => (
                      <button
                        key={idx}
                        onClick={() => handleSendMessage(action.query)}
                        className="text-xs bg-slate-50 hover:bg-indigo-50 border border-slate-200 hover:border-indigo-300 text-slate-700 hover:text-indigo-700 px-2.5 py-1 rounded-lg transition-all font-medium flex items-center gap-1 shadow-xs"
                      >
                        <span>{action.label}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {/* Loading Spinner */}
        {isLoading && (
          <div className="flex items-center gap-2 p-3 bg-white rounded-2xl border border-slate-200 w-fit text-xs text-slate-600 shadow-xs">
            <Sparkles className="w-4 h-4 text-indigo-600 animate-spin" />
            <span>Analyzing 4,670+ schemes and checking eligibility...</span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Form Bar */}
      <div className="p-3 bg-white border-t border-slate-200 flex-shrink-0">
        {/* Recent Searches (last 5 user queries) */}
        {recentSearches.length > 0 && (
          <div className="mb-2.5 pb-2 border-b border-slate-100">
            <div className="flex items-center justify-between mb-1.5 px-0.5">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                <History className="w-3 h-3 text-indigo-600" />
                <span>{t.recent_searches || 'Recent Searches'}</span>
              </span>
              <button
                type="button"
                onClick={handleClearRecentSearches}
                className="text-[10px] font-medium text-slate-400 hover:text-rose-600 transition-colors cursor-pointer"
                title="Clear saved search history"
              >
                {t.clear_history || 'Clear'}
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {recentSearches.map((query, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setInputQuery(query);
                    handleSendMessage(query);
                  }}
                  className="text-xs bg-slate-100 hover:bg-indigo-50 text-slate-700 hover:text-indigo-700 border border-slate-200 hover:border-indigo-300 px-2.5 py-1 rounded-full flex items-center gap-1.5 transition-all cursor-pointer truncate max-w-[220px] shadow-2xs"
                  title={query}
                >
                  <Search className="w-3 h-3 text-slate-400 shrink-0" />
                  <span className="truncate">{query}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage();
          }}
          className="flex items-center gap-2"
        >
          {/* Voice Input Button */}
          <button
            type="button"
            onClick={handleVoiceInput}
            className={`p-2.5 rounded-xl border transition-all ${
              isListening
                ? 'bg-rose-600 text-white border-rose-600 animate-pulse'
                : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-indigo-50 hover:text-indigo-600'
            }`}
            title="Speak your question"
            aria-label="Voice input"
          >
            {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
          </button>

          {/* Text Input */}
          <input
            ref={inputRef}
            type="text"
            value={inputQuery}
            onChange={(e) => setInputQuery(e.target.value)}
            placeholder={
              isListening 
                ? 'Listening... Speak now...' 
                : language === 'te' 
                ? 'పథకాలు, అర్హతలు లేదా సబ్సిడీల గురించి అడగండి...'
                : language === 'hi'
                ? 'योजनाएं, पात्रता, छात्रवृत्ति या लाभ के बारे में पूछें...'
                : 'Ask about any scheme, eligibility, benefits, or documents...'
            }
            disabled={isLoading}
            className="flex-1 min-w-0 bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-slate-900 placeholder-slate-400 outline-none transition-colors"
          />

          {/* Send Button */}
          <button
            type="submit"
            disabled={!inputQuery.trim() || isLoading}
            className="p-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white rounded-xl shadow-xs transition-colors shrink-0"
            aria-label="Send message"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>

        <div className="flex flex-wrap items-center justify-between gap-1 text-[10px] text-slate-400 mt-2 px-1">
          <span>MyScheme-Referenced AI • Reference Data</span>
          <span>Press Enter to send</span>
        </div>
      </div>
        </>
      )}
    </div>
  );
};
