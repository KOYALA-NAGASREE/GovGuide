import React, { useState, useRef, useEffect } from 'react';
import { Globe, ChevronDown, Check, Search, Sparkles } from 'lucide-react';
import { Language } from '../types';
import { INDIAN_LANGUAGES } from '../utils/translations';

interface LanguageSelectorProps {
  currentLanguage: Language;
  onSelectLanguage: (lang: Language) => void;
  variant?: 'header' | 'compact' | 'mobile';
}

// 3 primary requested languages for rapid 1-click toggling
const PRIMARY_LANGUAGES: { code: Language; label: string; native: string }[] = [
  { code: 'en', label: 'English', native: 'English' },
  { code: 'hi', label: 'Hindi', native: 'हिन्दी' },
  { code: 'te', label: 'Telugu', native: 'తెలుగు' }
];

export const LanguageSelector: React.FC<LanguageSelectorProps> = ({
  currentLanguage,
  onSelectLanguage,
  variant = 'header'
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchFilter, setSearchFilter] = useState('');
  const dropdownRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Close when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleKeyDown);
      // Focus search input on open
      setTimeout(() => {
        searchInputRef.current?.focus();
      }, 50);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const currentLangMeta = INDIAN_LANGUAGES.find(l => l.code === currentLanguage) || INDIAN_LANGUAGES[0];

  // Filter languages based on user input (by English name, native script, or script name)
  const filteredLanguages = INDIAN_LANGUAGES.filter(lang => {
    if (!searchFilter.trim()) return true;
    const q = searchFilter.toLowerCase().trim();
    return (
      lang.name.toLowerCase().includes(q) ||
      lang.nativeName.toLowerCase().includes(q) ||
      lang.script.toLowerCase().includes(q) ||
      lang.code.toLowerCase().includes(q)
    );
  });

  const handleSelect = (code: Language) => {
    onSelectLanguage(code);
    setIsOpen(false);
    setSearchFilter('');
  };

  if (variant === 'mobile') {
    return (
      <div className="w-full space-y-2 py-2" id="mobile-language-selector">
        <div className="flex items-center justify-between text-xs font-semibold text-slate-300">
          <span className="flex items-center gap-1.5">
            <Globe className="w-3.5 h-3.5 text-indigo-400" />
            <span>Select Language / భాష / भाषा</span>
          </span>
          <span className="text-[10px] text-emerald-400 bg-emerald-950/60 border border-emerald-800/60 px-1.5 py-0.5 rounded">
            22 Indian Languages
          </span>
        </div>

        {/* 3 Quick Toggle Buttons for English, Hindi, Telugu */}
        <div className="grid grid-cols-3 gap-1.5">
          {PRIMARY_LANGUAGES.map(item => {
            const isSelected = currentLanguage === item.code;
            return (
              <button
                key={item.code}
                onClick={() => handleSelect(item.code)}
                className={`py-2 px-2 rounded-lg text-xs font-bold transition-all text-center flex flex-col items-center justify-center cursor-pointer ${
                  isSelected
                    ? 'bg-indigo-600 text-white shadow-md ring-1 ring-indigo-400'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white border border-slate-700'
                }`}
              >
                <span className="text-[13px]">{item.native}</span>
                <span className="text-[10px] font-normal opacity-80">{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Full Language Select for All 22 Indian Languages */}
        <div className="relative">
          <select
            value={currentLanguage}
            onChange={(e) => handleSelect(e.target.value as Language)}
            className="w-full bg-slate-800 text-white text-xs font-medium py-2.5 px-3 rounded-lg border border-slate-700 appearance-none pr-8 cursor-pointer focus:outline-none focus:border-indigo-500"
            aria-label="Select from all 22 official Indian languages"
          >
            <optgroup label="Primary Languages / ముఖ్య భాషలు">
              {PRIMARY_LANGUAGES.map(lang => (
                <option key={lang.code} value={lang.code} className="bg-slate-900 text-white py-1">
                  {lang.native} ({lang.label})
                </option>
              ))}
            </optgroup>
            <optgroup label="All 22 Official Languages of India">
              {INDIAN_LANGUAGES.filter(l => !['en', 'hi', 'te'].includes(l.code)).map(lang => (
                <option key={lang.code} value={lang.code} className="bg-slate-900 text-white py-1">
                  {lang.nativeName} ({lang.name}) - {lang.script}
                </option>
              ))}
            </optgroup>
          </select>
          <ChevronDown className="w-4 h-4 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        </div>
      </div>
    );
  }

  return (
    <div
      ref={dropdownRef}
      id="main-navigation-language-selector"
      className="relative inline-flex items-center"
    >
      <div className="flex items-center bg-slate-800/90 border border-slate-700 rounded-xl p-0.5 shadow-sm">
        {/* Quick 1-Click Toggles for English, Hindi, Telugu */}
        {variant !== 'compact' && (
          <div className="hidden sm:flex items-center space-x-0.5 pr-1 border-r border-slate-700 mr-1">
            {PRIMARY_LANGUAGES.map(item => {
              const isSelected = currentLanguage === item.code;
              return (
                <button
                  key={item.code}
                  id={`lang-quick-toggle-${item.code}`}
                  onClick={() => handleSelect(item.code)}
                  title={`Switch language to ${item.label} (${item.native})`}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'text-slate-300 hover:text-white hover:bg-slate-700/60'
                  }`}
                >
                  <span>{item.native}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* Dropdown Button for All 22 Indian Languages */}
        <button
          id="main-language-dropdown-btn"
          onClick={() => setIsOpen(!isOpen)}
          aria-expanded={isOpen}
          aria-haspopup="true"
          title="Choose from all 22 official Indian languages"
          className={`flex items-center space-x-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
            isOpen
              ? 'bg-indigo-600/30 text-indigo-300 ring-1 ring-indigo-500/50'
              : 'text-slate-200 hover:text-white hover:bg-slate-700/80'
          }`}
        >
          <Globe className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
          <span className="font-bold text-slate-100 max-w-[110px] truncate">
            {currentLangMeta.nativeName}
          </span>
          <span className="text-[10px] text-slate-400 font-normal hidden md:inline">
            ({currentLangMeta.name})
          </span>
          <ChevronDown
            className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 shrink-0 ${
              isOpen ? 'rotate-180 text-indigo-400' : ''
            }`}
          />
        </button>
      </div>

      {/* Floating Dropdown Menu */}
      {isOpen && (
        <div
          id="all-indian-languages-dropdown"
          className="fixed inset-x-3 top-24 sm:inset-auto sm:absolute sm:right-0 sm:top-full sm:mt-2 sm:w-96 max-w-full bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl z-50 overflow-hidden text-slate-200 animate-in fade-in slide-in-from-top-2 duration-150"
        >
          {/* Header */}
          <div className="p-3.5 bg-slate-950/80 border-b border-slate-800">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-1.5">
                <Globe className="w-4 h-4 text-indigo-400" />
                <span className="text-xs font-bold text-white tracking-wide">
                  Select Language / భాష / भाषा
                </span>
              </div>
              <span className="text-[10px] font-semibold bg-emerald-950 text-emerald-300 border border-emerald-800 px-2 py-0.5 rounded-full flex items-center gap-1">
                <Sparkles className="w-2.5 h-2.5" />
                <span>22 Official Indian Languages</span>
              </span>
            </div>

            {/* Quick 3-Pill Switcher inside dropdown header */}
            <div className="grid grid-cols-3 gap-1.5 pt-1">
              {PRIMARY_LANGUAGES.map(item => {
                const isSelected = currentLanguage === item.code;
                return (
                  <button
                    key={item.code}
                    onClick={() => handleSelect(item.code)}
                    className={`py-1.5 px-2 rounded-xl text-center text-xs font-bold transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-indigo-600 text-white shadow-xs'
                        : 'bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white border border-slate-700/80'
                    }`}
                  >
                    <div className="text-xs font-extrabold">{item.native}</div>
                    <div className="text-[10px] opacity-75 font-normal">{item.label}</div>
                  </button>
                );
              })}
            </div>

            {/* Search Input for finding any Indian language */}
            <div className="relative mt-2.5">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchFilter}
                onChange={(e) => setSearchFilter(e.target.value)}
                placeholder="Search language (e.g., Telugu, Tamil, தமிழ், বাংলা)..."
                className="w-full bg-slate-900 border border-slate-700 rounded-xl pl-8 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
              />
              {searchFilter && (
                <button
                  onClick={() => setSearchFilter('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white text-xs font-bold"
                >
                  ✕
                </button>
              )}
            </div>
          </div>

          {/* Language List */}
          <div className="max-h-72 overflow-y-auto p-2 space-y-1 divide-y divide-slate-800/40">
            {filteredLanguages.length === 0 ? (
              <div className="py-6 text-center text-xs text-slate-400">
                <p>No Indian language matching &quot;{searchFilter}&quot;</p>
                <button
                  onClick={() => setSearchFilter('')}
                  className="mt-2 text-indigo-400 hover:underline font-semibold"
                >
                  Show all languages
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 pt-1">
                {filteredLanguages.map(lang => {
                  const isSelected = currentLanguage === lang.code;
                  return (
                    <button
                      key={lang.code}
                      onClick={() => handleSelect(lang.code)}
                      className={`w-full flex items-center justify-between px-2.5 py-2 rounded-xl text-left transition-all cursor-pointer group ${
                        isSelected
                          ? 'bg-indigo-600/20 text-white border border-indigo-500/40'
                          : 'hover:bg-slate-800/90 text-slate-300 hover:text-white'
                      }`}
                    >
                      <div className="flex flex-col min-w-0 pr-2">
                        <div className="flex items-center gap-1.5">
                          <span className={`text-xs font-bold tracking-wide ${isSelected ? 'text-indigo-300' : 'text-slate-100 group-hover:text-white'}`}>
                            {lang.nativeName}
                          </span>
                        </div>
                        <span className="text-[11px] text-slate-400 truncate">
                          {lang.name} • <span className="text-[10px] text-slate-500">{lang.script}</span>
                        </span>
                      </div>

                      {isSelected ? (
                        <span className="p-1 rounded-full bg-indigo-600 text-white shrink-0">
                          <Check className="w-3 h-3" />
                        </span>
                      ) : (
                        <span className="text-[10px] text-slate-500 font-mono shrink-0 uppercase opacity-60 group-hover:opacity-100">
                          {lang.code}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Footer with Constitutional info */}
          <div className="px-3.5 py-2 bg-slate-950 border-t border-slate-800 flex items-center justify-between text-[10px] text-slate-400">
            <span>Official 8th Schedule Languages of India</span>
            <span className="text-emerald-400 font-semibold">Active: {currentLangMeta.nativeName}</span>
          </div>
        </div>
      )}
    </div>
  );
};
