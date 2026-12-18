import React from 'react';
import { 
  Building2, 
  Search, 
  Sparkles, 
  Scale, 
  Bookmark, 
  ShieldCheck, 
  Globe, 
  User, 
  Menu, 
  X,
  Volume2,
  VolumeX,
  Database,
  Bot,
  Layers,
  Clock,
  Headphones
} from 'lucide-react';
import { Language, UserAccount } from '../types';
import { UI_STRINGS, INDIAN_LANGUAGES } from '../utils/translations';
import { isSpeechPlaying, stopTextToSpeech } from '../utils/speechSynthesis';
import { LanguageSelector } from './LanguageSelector';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  language: Language;
  setLanguage: (lang: Language) => void;
  savedCount: number;
  compareCount: number;
  user: UserAccount | null;
  onOpenAuth: () => void;
  onLogout: () => void;
  onOpenDataset?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  language,
  setLanguage,
  savedCount,
  compareCount,
  user,
  onOpenAuth,
  onLogout,
  onOpenDataset
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const [isPlayingAudio, setIsPlayingAudio] = React.useState(false);
  const t = UI_STRINGS[language];

  // Poll audio status
  React.useEffect(() => {
    const interval = setInterval(() => {
      setIsPlayingAudio(isSpeechPlaying());
    }, 500);
    return () => clearInterval(interval);
  }, []);

  const isAdmin = user?.role === 'admin';

  const navItems = [
    { id: 'home', label: t.search_schemes, icon: Search },
    { id: 'assistant', label: t.ai_assistant || 'AI Assistant', icon: Bot, badge: 'AI' },
    { id: 'voice', label: 'Talk to GovGuide', icon: Headphones, badge: 'Voice' },
    { id: 'deadlines', label: t.deadlines || 'Deadlines', icon: Clock, badge: 'Urgent' },
    { id: 'eligibility', label: t.find_for_me, icon: Sparkles, badge: 'Smart' },
    { id: 'categories', label: t.browse_categories, icon: Layers },
    { id: 'compare', label: t.scheme_comparison, icon: Scale, count: compareCount },
    { id: 'saved', label: t.saved_schemes, icon: Bookmark, count: savedCount },
    { id: 'admin', label: t.admin_portal, icon: ShieldCheck, badge: isAdmin ? 'Active' : undefined }
  ];

  return (
    <header id="govguide-header" className="sticky top-0 z-40 bg-slate-900 border-b border-slate-800 text-slate-100 shadow-md w-full">
      {/* Top Accessibility & Information Notification Bar */}
      <div className="bg-slate-950 text-xs px-3 sm:px-4 py-1.5 flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 text-slate-300">
        <div className="flex items-center space-x-2 min-w-0">
          <span className="inline-block w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0"></span>
          <span className="font-medium text-emerald-400 truncate">GovGuide Information Portal</span>
          <span className="text-slate-500 hidden lg:inline">|</span>
          <span className="hidden lg:inline text-slate-400 truncate max-w-2xl">{t.disclaimer_banner}</span>
        </div>

        <div className="flex items-center space-x-2 sm:space-x-4 shrink-0">
          {isPlayingAudio && (
            <button
              onClick={() => {
                stopTextToSpeech();
                setIsPlayingAudio(false);
              }}
              className="flex items-center space-x-1 text-amber-400 hover:text-amber-300 bg-amber-950/40 px-2 py-0.5 rounded border border-amber-800"
            >
              <VolumeX className="w-3.5 h-3.5" />
              <span>{t.audio_stop}</span>
            </button>
          )}

          {/* Top Bar Quick Language Select */}
          <div className="flex items-center space-x-1.5 bg-slate-900 px-2 py-0.5 rounded border border-slate-700 max-w-[165px] sm:max-w-none">
            <Globe className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value as Language)}
              className="bg-transparent text-xs text-slate-200 outline-none cursor-pointer pr-1 font-medium"
              aria-label="Select Language"
            >
              <optgroup label="Popular Languages">
                <option value="en" className="bg-slate-900 text-white">English</option>
                <option value="hi" className="bg-slate-900 text-white">हिन्दी (Hindi)</option>
                <option value="te" className="bg-slate-900 text-white">తెలుగు (Telugu)</option>
              </optgroup>
              <optgroup label="All 22 Official Languages of India">
                {INDIAN_LANGUAGES.filter(l => !['en', 'hi', 'te'].includes(l.code)).map(lang => (
                  <option key={lang.code} value={lang.code} className="bg-slate-900 text-white">
                    {lang.nativeName} ({lang.name})
                  </option>
                ))}
              </optgroup>
            </select>
          </div>
        </div>
      </div>

      {/* Main Navigation Bar */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-2">
          {/* Brand Logo & Title */}
          <div 
            onClick={() => setActiveTab('home')}
            className="flex items-center space-x-2.5 sm:space-x-3 cursor-pointer group min-w-0 flex-1 xl:flex-none"
          >
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-emerald-500 flex items-center justify-center shadow-md shadow-indigo-900/30 group-hover:scale-105 transition-transform shrink-0">
              <Building2 className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center space-x-1.5 sm:space-x-2">
                <span className="text-lg sm:text-xl font-bold tracking-tight text-white group-hover:text-emerald-400 transition-colors truncate">
                  {t.app_title}
                </span>
                <span className="hidden sm:inline-block text-[10px] uppercase tracking-wider bg-indigo-950 text-indigo-300 px-1.5 py-0.5 rounded border border-indigo-800 shrink-0">
                  Citizen Hub
                </span>
              </div>
              <p className="text-[11px] sm:text-xs text-slate-400 font-normal truncate max-w-[155px] sm:max-w-[260px] md:max-w-none">
                {t.app_subtitle}
              </p>
            </div>
          </div>

          {/* Desktop Nav Items */}
          <nav className="hidden xl:flex items-center space-x-1 shrink-0">
            {navItems.filter(item => item.id !== 'voice').map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  id={`nav-${item.id}`}
                  onClick={() => setActiveTab(item.id)}
                  className={`relative flex items-center space-x-1.5 px-2.5 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/30'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-indigo-400' : 'text-slate-400'}`} />
                  <span className="whitespace-nowrap">{item.label}</span>
                  {item.badge && (
                    <span className="ml-1 text-[10px] bg-emerald-500/20 text-emerald-300 px-1.5 py-0.2 rounded font-semibold border border-emerald-500/30">
                      {item.badge}
                    </span>
                  )}
                  {item.count !== undefined && item.count > 0 && (
                    <span className="ml-1 text-xs bg-indigo-600 text-white w-5 h-5 rounded-full flex items-center justify-center font-bold">
                      {item.count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right Header Section: Visible Language Selection Dropdown + Auth */}
          <div className="flex items-center space-x-2 sm:space-x-3 shrink-0">
            {/* Prominent Language Selection Dropdown in Main Navigation Header */}
            <div className="hidden sm:block">
              <LanguageSelector
                currentLanguage={language}
                onSelectLanguage={setLanguage}
                variant="header"
              />
            </div>

            {onOpenDataset && isAdmin && (
              <button
                onClick={onOpenDataset}
                className="hidden lg:flex items-center space-x-1.5 text-xs bg-slate-800 hover:bg-slate-700 text-emerald-300 font-medium px-2.5 py-1.5 rounded-lg border border-slate-700 transition-colors cursor-pointer"
                title="Manage MyScheme Dataset / Upload CSV (Admin Only)"
              >
                <Database className="w-3.5 h-3.5 text-emerald-400" />
                <span>MyScheme Data</span>
              </button>
            )}

            {user ? (
              <div className="hidden sm:flex items-center space-x-3 bg-slate-800/80 px-3 py-1.5 rounded-lg border border-slate-700">
                <div className="w-7 h-7 rounded-full bg-indigo-600 flex items-center justify-center text-xs font-bold text-white">
                  {user.name.charAt(0).toUpperCase()}
                </div>
                <div className="text-left">
                  <p className="text-xs font-semibold text-white leading-tight">{user.name}</p>
                  <p className="text-[10px] text-slate-400 capitalize">{user.role}</p>
                </div>
                <button
                  onClick={onLogout}
                  className="text-xs text-rose-400 hover:text-rose-300 ml-2 pl-2 border-l border-slate-700"
                >
                  {t.logout_btn}
                </button>
              </div>
            ) : (
              <div className="hidden sm:flex items-center space-x-2">
                <span className="text-xs text-slate-400 bg-slate-800/60 px-2.5 py-1 rounded-md border border-slate-700">
                  {t.guest_badge}
                </span>
                <button
                  onClick={onOpenAuth}
                  className="flex items-center space-x-1.5 text-xs bg-indigo-600 hover:bg-indigo-500 text-white font-medium px-3 py-1.5 rounded-lg shadow-sm transition-colors"
                >
                  <User className="w-3.5 h-3.5" />
                  <span>{t.login_btn}</span>
                </button>
              </div>
            )}

            {/* Mobile Language Button (direct in header bar for mobile users) */}
            <div className="sm:hidden shrink-0">
              <LanguageSelector
                currentLanguage={language}
                onSelectLanguage={setLanguage}
                variant="compact"
              />
            </div>

            {/* Mobile Menu Button */}
            <div className="xl:hidden flex items-center space-x-1">
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2 rounded-md text-slate-400 hover:text-white hover:bg-slate-800"
                aria-label="Toggle navigation menu"
              >
                {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="xl:hidden bg-slate-900 border-b border-slate-800 px-4 pt-2 pb-4 space-y-2">
          {/* Prominent Language Selection Section in Mobile Drawer */}
          <div className="pb-2 border-b border-slate-800">
            <LanguageSelector
              currentLanguage={language}
              onSelectLanguage={setLanguage}
              variant="mobile"
            />
          </div>

          <div className="space-y-1">
            {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-md text-sm font-medium ${
                  isActive
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <div className="flex items-center space-x-2 min-w-0">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                  {item.badge && (
                    <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-1.5 py-0.2 rounded font-semibold border border-emerald-500/30 shrink-0">
                      {item.badge}
                    </span>
                  )}
                </div>
                {item.count !== undefined && item.count > 0 && (
                  <span className="text-xs bg-slate-800 text-white px-2 py-0.5 rounded-full font-bold">
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
          </div>

          <div className="pt-3 border-t border-slate-800 flex items-center justify-between">
            {user ? (
              <div className="flex items-center justify-between w-full">
                <span className="text-xs text-slate-300">{user.name} ({user.role})</span>
                <button onClick={onLogout} className="text-xs text-rose-400 font-medium">
                  {t.logout_btn}
                </button>
              </div>
            ) : (
              <button
                onClick={() => {
                  onOpenAuth();
                  setMobileMenuOpen(false);
                }}
                className="w-full text-center bg-indigo-600 text-white text-xs font-semibold py-2 rounded-md"
              >
                {t.login_btn}
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
