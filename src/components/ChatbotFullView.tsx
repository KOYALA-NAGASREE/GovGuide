import React, { useState, useRef, useEffect } from 'react';
import {
  Sparkles,
  Send,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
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
  HelpCircle,
  Layers,
  ArrowRight,
  SlidersHorizontal,
  Bot,
  History,
  Search,
  MessageSquare,
  Headphones
} from 'lucide-react';
import { Scheme, Language, UserProfile } from '../types';
import { CATEGORIES } from '../data/categories';
import { CategoryIcon, getCategoryBadgeClasses } from './CategoryIcon';
import { ChatMessage, processChatQuery } from '../utils/aiAssistant';
import { playTextToSpeech, stopTextToSpeech } from '../utils/speechSynthesis';
import { evaluateSchemeEligibility } from '../utils/eligibilityEngine';
import { UI_STRINGS } from '../utils/translations';
import { getOfficialApplicationUrl } from '../utils/officialLinks';
import { VoiceAssistantMode } from './VoiceAssistantMode';

interface ChatbotFullViewProps {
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
  onNavigateTab: (tab: string) => void;
  initialMode?: 'text' | 'voice';
}

export const ChatbotFullView: React.FC<ChatbotFullViewProps> = ({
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
  onNavigateTab,
  initialMode = 'text'
}) => {
  const [assistantMode, setAssistantMode] = useState<'text' | 'voice'>(initialMode);

  useEffect(() => {
    setAssistantMode(initialMode);
  }, [initialMode]);
  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    {
      id: 'welcome-full-1',
      sender: 'assistant',
      text: language === 'te'
        ? `నమస్తే! నేను మీ గవ్‌గైడ్ ఏఐ సంక్షేమ సహాయకుడిని. మీరు నాతో ఏదైనా సంక్షేమ పథకం గురించి శోధించవచ్చు, మీ అర్హతలను సరిచూసుకోవచ్చు, పథకాలను పోల్చవచ్చు లేదా లభించే ప్రయోజనాలు తెలుసుకోవచ్చు.`
        : language === 'hi'
        ? `नमस्ते! मैं आपका गवगाइड एआई कल्याणकारी योजना सहायक हूं। आप मुझसे किसी भी सरकारी योजना के बारे में पूछ सकते हैं, अपनी पात्रता जांच सकते हैं, योजनाओं की तुलना कर सकते हैं या आवश्यक दस्तावेज जान सकते हैं।`
        : `Namaste! I am your GovGuide Citizen AI Assistant. You can ask me anything about 4,670+ Central and State welfare programs, check your eligibility, compare schemes side-by-side, or discover direct benefit transfer (DBT) subsidies. How can I help you today?`,
      timestamp: 'Just now',
      categories: CATEGORIES,
      quickActions: [
        { label: '🎯 Check My Eligibility', query: 'Evaluate all schemes for my active citizen profile' },
        { label: '🌾 Farmer Welfare Schemes', query: 'Show agricultural and crop assistance schemes' },
        { label: '🎓 Higher Education Scholarships', query: 'What scholarships and fee reimbursements are available?' },
        { label: '🏥 Free Healthcare Coverage', query: 'Show health insurance and cashless hospitalization schemes' },
        { label: '🏠 Affordable Housing Subsidies', query: 'Show housing schemes with interest subsidies' },
        { label: '👵 Pensions & Senior Citizens', query: 'What social security pensions are available?' }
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
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async (textToSend?: string): Promise<ChatMessage | null> => {
    const query = (textToSend || inputQuery).trim();
    if (!query || isLoading) return null;

    saveRecentSearch(query);

    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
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
        text: 'I encountered an issue retrieving scheme criteria. Please try asking about a specific welfare category or scheme name.',
        timestamp: 'Just now'
      };
      setMessages(prev => [...prev, fallbackMsg]);
      return fallbackMsg;
    } finally {
      setIsLoading(false);
    }
  };

  const handleVoiceInput = () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert('Voice recognition is not supported in your browser.');
      return;
    }

    if (isListening) {
      setIsListening(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = language === 'te' ? 'te-IN' : language === 'hi' ? 'hi-IN' : 'en-IN';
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

    recognition.onerror = () => setIsListening(false);
    recognition.onend = () => setIsListening(false);
  };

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

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6">
      {/* Top Banner Header */}
      <div className="bg-slate-900 rounded-2xl p-4 sm:p-6 text-white mb-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-sm border border-slate-800">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 mb-1.5">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white shrink-0">
              <Sparkles className="w-4 h-4" />
            </div>
            <h1 className="text-lg sm:text-2xl font-bold tracking-tight">GovGuide Citizen AI Assistant</h1>
            <span className="text-xs bg-emerald-950 text-emerald-300 border border-emerald-800 px-2.5 py-0.5 rounded-full font-semibold">
              Online • 4,670+ Reference Schemes
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-3xl">
            Conversational assistant for discovering Indian welfare programs, performing rule-based eligibility evaluation, comparing benefits, and finding direct government application portals.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          <div className="inline-flex bg-slate-950 p-1 rounded-xl border border-slate-800 flex-1 sm:flex-none">
            <button
              type="button"
              id="fullview-mode-text-btn"
              onClick={() => {
                stopTextToSpeech();
                setAssistantMode('text');
              }}
              className={`flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                assistantMode === 'text'
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>Text Chat</span>
            </button>
            <button
              type="button"
              id="fullview-mode-voice-btn"
              onClick={() => {
                stopTextToSpeech();
                setAssistantMode('voice');
              }}
              className={`flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                assistantMode === 'voice'
                  ? 'bg-emerald-600 text-white'
                  : 'text-emerald-300 hover:text-white'
              }`}
            >
              <Headphones className="w-3.5 h-3.5" />
              <span>Talk to GovGuide (Voice)</span>
            </button>
          </div>

          <button
            onClick={() => setMessages([])}
            className="text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 px-3 py-2 rounded-xl border border-slate-700 transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Chat</span>
          </button>
        </div>
      </div>

      {/* Main Grid: Sidebar + Chat Feed (Chat First on Mobile) */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-5 sm:gap-6">
        {/* Left Sidebar: Quick Sectors with Icons & Active Profile */}
        <div className="order-2 lg:order-1 lg:col-span-1 space-y-5 min-w-0">
          {/* Categories with Icons Card */}
          <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-2">
              <Layers className="w-4 h-4 text-indigo-600" />
              Welfare Categories
            </h2>
            <div className="space-y-1.5">
              {CATEGORIES.map((cat) => {
                const localizedName = cat.category_name[language] || cat.category_name.en;
                const count = schemes.filter(s => s.category_id === cat.category_id).length;

                return (
                  <button
                    key={cat.category_id}
                    onClick={() => handleSendMessage(`Show schemes under ${localizedName}`)}
                    className="w-full flex items-center justify-between p-2 rounded-xl text-xs font-medium text-slate-700 hover:text-indigo-700 hover:bg-indigo-50 border border-transparent hover:border-indigo-200 transition-all text-left group"
                  >
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-lg bg-slate-100 group-hover:bg-indigo-600 group-hover:text-white flex items-center justify-center text-indigo-600 transition-colors">
                        <CategoryIcon categoryId={cat.category_id} className="w-3.5 h-3.5" />
                      </div>
                      <span className="truncate max-w-[140px]">{localizedName}</span>
                    </div>
                    <span className="text-[10px] text-slate-400 font-semibold bg-slate-100 group-hover:bg-indigo-100 group-hover:text-indigo-800 px-1.5 py-0.2 rounded-full">
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Profile Snapshot Card */}
          <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-2">
                <User className="w-4 h-4 text-indigo-600" />
                Active Profile
              </h2>
              <button
                onClick={() => onNavigateTab('eligibility')}
                className="text-[10px] text-indigo-600 font-bold hover:underline"
              >
                Edit Profile
              </button>
            </div>

            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">State:</span>
                <span className="font-semibold text-slate-900">{userProfile.state}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">Age:</span>
                <span className="font-semibold text-slate-900">{userProfile.age} Yrs</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">Income:</span>
                <span className="font-semibold text-slate-900">₹{(userProfile.annual_income ?? 0).toLocaleString()}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">Social Category:</span>
                <span className="font-semibold text-slate-900">{userProfile.social_category}</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-slate-500">BPL Card:</span>
                <span className="font-semibold text-slate-900">{userProfile.is_bpl_card_holder ? 'Yes' : 'No'}</span>
              </div>
            </div>

            <button
              onClick={() => handleSendMessage('Check which schemes I am eligible for with my active profile')}
              className="w-full mt-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 text-xs font-bold py-2 rounded-xl transition-colors flex items-center justify-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Evaluate Eligibility</span>
            </button>
          </div>
        </div>

        {/* Right: Main Conversational Area */}
        <div className="order-1 lg:order-2 lg:col-span-3 bg-white rounded-2xl border border-slate-200 shadow-xs flex flex-col h-[calc(100dvh-12rem)] min-h-[520px] lg:h-[740px] overflow-hidden min-w-0">
          {assistantMode === 'voice' ? (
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
            />
          ) : (
            <>
          {/* Messages Feed */}
          <div className="flex-1 p-4 sm:p-5 overflow-y-auto space-y-4 bg-slate-50/50">
            {messages.map((message) => {
              const isAssistant = message.sender === 'assistant';

              return (
                <div
                  key={message.id}
                  className={`flex flex-col ${isAssistant ? 'items-start' : 'items-end'}`}
                >
                  <div
                    className={`max-w-[90%] rounded-2xl p-4 text-xs sm:text-sm leading-relaxed ${
                      isAssistant
                        ? 'bg-white border border-slate-200 text-slate-800 shadow-xs'
                        : 'bg-indigo-600 text-white shadow-xs rounded-tr-none'
                    }`}
                  >
                    {isAssistant && (
                      <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-100 text-[11px]">
                        <span className="font-bold text-indigo-600 flex items-center gap-1">
                          <Sparkles className="w-3.5 h-3.5" />
                          GovGuide AI Assistant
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

                    <div className="whitespace-pre-line text-xs sm:text-sm">
                      {message.text}
                    </div>

                    {/* Interactive Scheme Cards List inside Message */}
                    {message.schemes && message.schemes.length > 0 && (
                      <div className="mt-3 space-y-2.5 pt-3 border-t border-slate-100">
                        <span className="text-[11px] font-bold text-slate-700 uppercase tracking-wide block">
                          Matching Welfare Programs ({message.schemes.length}):
                        </span>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                          {message.schemes.map((scheme) => {
                            const localizedTitle = scheme.translations?.[language]?.scheme_name || scheme.scheme_name;
                            const localizedBenefits = scheme.translations?.[language]?.benefits || scheme.benefits;
                            const isSaved = savedSchemeIds.includes(scheme.scheme_id);
                            const isCompared = comparedSchemes.some(s => s.scheme_id === scheme.scheme_id);
                            const eligibility = evaluateSchemeEligibility(scheme, userProfile);

                            return (
                              <div
                                key={scheme.scheme_id}
                                className="bg-slate-50 border border-slate-200 rounded-xl p-3 hover:border-indigo-300 transition-all flex flex-col justify-between"
                              >
                                <div>
                                  <div className="flex items-start justify-between gap-2 mb-1.5">
                                    <div className="flex flex-wrap items-center gap-1">
                                      {/* Category with Icon */}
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

                                      <span className={`text-[10px] font-semibold px-1.5 py-0.2 rounded-full ${
                                        scheme.level === 'Central' || scheme.government_level === 'Central'
                                          ? 'bg-amber-100 text-amber-900 border border-amber-300'
                                          : 'bg-emerald-100 text-emerald-900 border border-emerald-300'
                                      }`}>
                                        {scheme.level === 'Central' || scheme.government_level === 'Central' ? 'Central' : scheme.state}
                                      </span>
                                    </div>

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

                                  <h4 
                                    onClick={() => onSelectScheme(scheme)}
                                    className="font-bold text-slate-900 hover:text-indigo-600 cursor-pointer text-xs sm:text-sm line-clamp-1"
                                  >
                                    {localizedTitle}
                                  </h4>

                                  <p className="text-slate-600 text-[11px] mt-1 line-clamp-2 leading-relaxed">
                                    {localizedBenefits}
                                  </p>
                                </div>

                                <div className="mt-2.5 pt-2 border-t border-slate-200/80 flex items-center justify-between gap-2">
                                  <button
                                    onClick={() => onSelectScheme(scheme)}
                                    className="text-[11px] font-bold text-indigo-700 hover:text-indigo-900 flex items-center gap-1"
                                  >
                                    <span>View Details</span>
                                    <ChevronRight className="w-3 h-3" />
                                  </button>

                                  <button
                                    onClick={() => onToggleCompare(scheme)}
                                    className={`text-[10px] font-semibold px-2 py-0.5 rounded border transition-colors flex items-center gap-1 ${
                                      isCompared
                                        ? 'bg-indigo-600 text-white border-indigo-600'
                                        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                                    }`}
                                  >
                                    <Scale className="w-3 h-3" />
                                    <span>{isCompared ? 'Compared' : 'Compare'}</span>
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Inline Quick Action Suggestions */}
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

            {isLoading && (
              <div className="flex items-center gap-2 p-3 bg-white rounded-2xl border border-slate-200 w-fit text-xs text-slate-600 shadow-xs">
                <Sparkles className="w-4 h-4 text-indigo-600 animate-spin" />
                <span>GovGuide AI is evaluating schemes and generating recommendations...</span>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Bottom Chat Input Form */}
          <div className="p-4 bg-white border-t border-slate-200">
            {/* Recent Searches (last 5 user queries) */}
            {recentSearches.length > 0 && (
              <div className="mb-3 pb-2.5 border-b border-slate-100">
                <div className="flex items-center justify-between mb-1.5 px-0.5">
                  <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                    <History className="w-3.5 h-3.5 text-indigo-600" />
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
                <div className="flex flex-wrap gap-2">
                  {recentSearches.map((query, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        setInputQuery(query);
                        handleSendMessage(query);
                      }}
                      className="text-xs bg-slate-100 hover:bg-indigo-50 text-slate-700 hover:text-indigo-700 border border-slate-200 hover:border-indigo-300 px-3 py-1 rounded-full flex items-center gap-1.5 transition-all cursor-pointer truncate max-w-[260px] shadow-2xs"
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
              <button
                type="button"
                onClick={handleVoiceInput}
                className={`p-3 rounded-xl border transition-all ${
                  isListening
                    ? 'bg-rose-600 text-white border-rose-600 animate-pulse'
                    : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-indigo-50 hover:text-indigo-600'
                }`}
                title="Speak your question"
                aria-label="Voice input"
              >
                {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              </button>

              <input
                ref={inputRef}
                type="text"
                value={inputQuery}
                onChange={(e) => setInputQuery(e.target.value)}
                placeholder={
                  isListening
                    ? 'Listening... Please speak your question...'
                    : language === 'te'
                    ? 'పథకాలు, అర్హతలు లేదా సబ్సిడీల గురించి అడగండి...'
                    : language === 'hi'
                    ? 'सरकारी योजनाएं, पात्रता, छात्रवृत्ति या लाभ के बारे में पूछें...'
                    : 'Ask about any scheme, eligibility, benefits, or subsidies...'
                }
                disabled={isLoading}
                className="flex-1 min-w-0 bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-xl px-3 sm:px-4 py-3 text-xs sm:text-sm text-slate-900 placeholder-slate-400 outline-none transition-colors"
              />

              <button
                type="submit"
                disabled={!inputQuery.trim() || isLoading}
                className="p-3 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white rounded-xl shadow-xs transition-colors flex items-center gap-1.5 text-xs font-bold px-3 sm:px-4 shrink-0"
                aria-label="Send message"
              >
                <span className="hidden sm:inline">Send</span>
                <Send className="w-4 h-4" />
              </button>
            </form>

            <div className="flex flex-wrap items-center justify-between gap-1 text-[11px] text-slate-400 mt-2 px-1">
              <span>Referenced from MyScheme India catalog (4,670+ schemes)</span>
              <span>Voice &amp; Text: English, Hindi, Telugu &amp; more</span>
            </div>
          </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
