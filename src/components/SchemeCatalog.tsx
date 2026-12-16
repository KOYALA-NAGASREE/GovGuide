import React, { useState, useMemo, useEffect } from 'react';
import { 
  Search, 
  Mic, 
  MicOff, 
  Filter, 
  RotateCcw, 
  Building2, 
  Sparkles,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  ShieldCheck,
  CheckCircle2,
  Coins,
  MapPin,
  Landmark,
  Clock,
  Headphones
} from 'lucide-react';
import { Scheme, Language } from '../types';
import { CATEGORIES } from '../data/categories';
import { SchemeCard } from './SchemeCard';
import { CategoryIcon } from './CategoryIcon';
import { UI_STRINGS } from '../utils/translations';
import { searchAndFilterSchemes } from '../utils/searchEngine';

interface SchemeCatalogProps {
  schemes: Scheme[];
  language: Language;
  onSelectScheme: (scheme: Scheme) => void;
  savedSchemeIds: string[];
  onToggleSave: (id: string) => void;
  comparedSchemes: Scheme[];
  onToggleCompare: (scheme: Scheme) => void;
  onOpenEligibility: () => void;
  onOpenDeadlines?: () => void;
  onOpenVoiceAssistant?: () => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  selectedCategory: string;
  setSelectedCategory: (cat: string) => void;
  isLoading?: boolean;
}

export const SchemeCatalog: React.FC<SchemeCatalogProps> = ({
  schemes,
  language,
  onSelectScheme,
  savedSchemeIds,
  onToggleSave,
  comparedSchemes,
  onToggleCompare,
  onOpenEligibility,
  onOpenDeadlines,
  onOpenVoiceAssistant,
  searchQuery,
  setSearchQuery,
  selectedCategory,
  setSelectedCategory,
  isLoading = false
}) => {
  const [isListening, setIsListening] = useState(false);
  const [selectedGovLevel, setSelectedGovLevel] = useState<'All' | 'Central' | 'State'>('All');
  const [selectedState, setSelectedState] = useState<string>('All');
  const [selectedMode, setSelectedMode] = useState<string>('All');
  const [dbtOnly, setDbtOnly] = useState<boolean>(false);
  
  // Pagination State
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(24);

  const t = UI_STRINGS[language];

  // Derive unique states with counts from the full schemes dataset
  const stateOptions = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const s of schemes) {
      const st = s.state;
      if (st && st !== 'None' && st !== 'null') {
        counts[st] = (counts[st] || 0) + 1;
      }
    }
    // Sort states alphabetically, placing 'All India' right after 'All'
    return Object.keys(counts)
      .filter(st => st !== 'All India')
      .sort((a, b) => a.localeCompare(b))
      .map(st => ({ name: st, count: counts[st] }));
  }, [schemes]);

  // Total level statistics
  const centralCount = useMemo(() => schemes.filter(s => s.level === 'Central' || s.government_level === 'Central').length, [schemes]);
  const stateCount = useMemo(() => schemes.filter(s => s.level !== 'Central' && s.government_level !== 'Central').length, [schemes]);
  const dbtCount = useMemo(() => schemes.filter(s => s.dbt_scheme).length, [schemes]);

  // Filter schemes based on all active parameters
  const filteredSchemes = useMemo(() => {
    return searchAndFilterSchemes(schemes, {
      query: searchQuery,
      categoryId: selectedCategory,
      governmentLevel: selectedGovLevel,
      state: selectedState,
      applicationMode: selectedMode,
      dbtOnly
    });
  }, [schemes, searchQuery, selectedCategory, selectedGovLevel, selectedState, selectedMode, dbtOnly]);

  // Reset to page 1 whenever filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, selectedCategory, selectedGovLevel, selectedState, selectedMode, dbtOnly, pageSize]);

  // Slice schemes for current page
  const totalItems = filteredSchemes.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const validCurrentPage = Math.min(currentPage, totalPages);
  const startIndex = (validCurrentPage - 1) * pageSize;
  const endIndex = Math.min(startIndex + pageSize, totalItems);
  const paginatedSchemes = filteredSchemes.slice(startIndex, endIndex);

  // Speech Recognition setup (Voice Search)
  const handleVoiceSearch = () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert('Voice recognition is not supported in this browser. Please use the text search bar.');
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = language === 'te' ? 'te-IN' : language === 'hi' ? 'hi-IN' : 'en-IN';
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onstart = () => {
      setIsListening(true);
    };

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setSearchQuery(transcript);
      setIsListening(false);
    };

    recognition.onerror = () => {
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.start();
  };

  const handleClearFilters = () => {
    setSearchQuery('');
    setSelectedCategory('all');
    setSelectedGovLevel('All');
    setSelectedState('All');
    setSelectedMode('All');
    setDbtOnly(false);
  };

  const goToPage = (p: number) => {
    const pageNum = Math.max(1, Math.min(p, totalPages));
    setCurrentPage(pageNum);
    // Smooth scroll to catalog grid top
    const gridElem = document.getElementById('schemes-catalog-grid');
    if (gridElem) {
      gridElem.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-5 sm:py-8 space-y-6 sm:space-y-8 overflow-x-clip">
      {/* Hero Banner with Quick Actions */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 border border-slate-800 p-5 sm:p-10 text-white shadow-xl">
        <div className="relative z-10 max-w-3xl">
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white leading-tight">
            GovGuide
          </h1>

          <p className="text-slate-200 text-sm sm:text-base mt-3 leading-relaxed">
            {t.tagline}
          </p>

          <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 mt-6">
            <button
              onClick={onOpenEligibility}
              className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold px-5 py-3 rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <Sparkles className="w-4 h-4 shrink-0" />
              <span>{t.find_for_me}</span>
            </button>

            {onOpenVoiceAssistant && (
              <button
                id="hero-talk-to-govguide-btn"
                onClick={onOpenVoiceAssistant}
                className="bg-indigo-600/90 hover:bg-indigo-500 text-white border border-indigo-400/40 text-xs sm:text-sm font-bold px-5 py-3 rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <Headphones className="w-4 h-4 shrink-0" />
                <span>Talk to GovGuide (Voice)</span>
              </button>
            )}

            <span className="text-xs text-slate-400 sm:ml-1">
              No account required. Instant rule-based eligibility evaluation.
            </span>
          </div>
        </div>

        {/* Decorative Grid Background Accent */}
        <div className="absolute right-0 bottom-0 opacity-10 pointer-events-none transform translate-x-12 translate-y-12 hidden sm:block">
          <Building2 className="w-80 h-80 lg:w-96 lg:h-96 text-white" />
        </div>
      </div>

      {/* Reference Database Statistics Banner */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3.5 text-xs">
          <div className="flex items-center gap-2 font-bold text-slate-900">
            <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0" />
            <span className="text-sm">MyScheme Reference Database</span>
          </div>

          <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 sm:gap-3 text-slate-600 font-medium">
            <div className="flex items-center justify-between sm:justify-start gap-1.5 bg-slate-50 px-3 py-2 rounded-lg border border-slate-200">
              <span className="text-slate-500 truncate">Total:</span>
              <strong className="text-slate-900 font-bold">{schemes.length.toLocaleString()}</strong>
            </div>
            <div className="flex items-center justify-between sm:justify-start gap-1.5 bg-amber-50 px-3 py-2 rounded-lg border border-amber-200 text-amber-900">
              <span className="flex items-center gap-1 truncate">
                <Landmark className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                <span>Central:</span>
              </span>
              <strong className="font-bold">{centralCount.toLocaleString()}</strong>
            </div>
            <div className="flex items-center justify-between sm:justify-start gap-1.5 bg-emerald-50 px-3 py-2 rounded-lg border border-emerald-200 text-emerald-900">
              <span className="flex items-center gap-1 truncate">
                <MapPin className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                <span>State &amp; UTs:</span>
              </span>
              <strong className="font-bold">{stateCount.toLocaleString()}</strong>
            </div>
            <div className="flex items-center justify-between sm:justify-start gap-1.5 bg-indigo-50 px-3 py-2 rounded-lg border border-indigo-200 text-indigo-900">
              <span className="flex items-center gap-1 truncate">
                <Coins className="w-3.5 h-3.5 text-indigo-700 shrink-0" />
                <span>DBT:</span>
              </span>
              <strong className="font-bold">{dbtCount.toLocaleString()}</strong>
            </div>

            {onOpenDeadlines && (
              <button
                onClick={onOpenDeadlines}
                className="col-span-2 sm:col-span-1 flex items-center justify-center gap-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-300 px-3 py-2 rounded-lg font-bold transition-colors cursor-pointer"
                title="View active application deadlines"
              >
                <Clock className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                <span>Upcoming Deadlines</span>
                <span className="bg-rose-600 text-white text-[10px] px-1.5 py-0.2 rounded-full font-extrabold">
                  Cutoffs
                </span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Interactive Search & Voice Bar */}
      <div className="bg-white rounded-2xl p-4 sm:p-5 shadow-sm border border-slate-200 space-y-4">
        <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
          {/* Text Input with Icon */}
          <div className="relative flex-1 w-full min-w-0">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={`${t.search_schemes} (e.g. 'farmer', 'scholarship', 'pension', 'ayushman', 'pm-kisan')...`}
              className="w-full pl-11 pr-4 py-3 text-sm text-slate-800 placeholder-slate-400 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-colors"
            />
          </div>

          {/* Voice Search Button */}
          <button
            onClick={handleVoiceSearch}
            className={`w-full md:w-auto flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer shrink-0 ${
              isListening
                ? 'bg-rose-600 text-white animate-pulse'
                : 'bg-indigo-50 text-indigo-700 hover:bg-indigo-100 border border-indigo-200'
            }`}
            title="Click to speak your scheme query"
          >
            {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            <span>{isListening ? t.voice_listening : t.voice_search}</span>
          </button>
        </div>

        {/* Faceted Filter Controls Bar */}
        <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center justify-between gap-3 text-xs">
          <div className="grid grid-cols-1 sm:flex sm:flex-wrap items-center gap-2.5 w-full sm:w-auto">
            <span className="font-semibold text-slate-600 flex items-center gap-1">
              <Filter className="w-3.5 h-3.5 text-indigo-600" />
              Filter by:
            </span>

            {/* Level Select */}
            <select
              value={selectedGovLevel}
              onChange={(e) => setSelectedGovLevel(e.target.value as 'All' | 'Central' | 'State')}
              className="w-full sm:w-auto bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-2 sm:py-1.5 text-slate-700 font-medium outline-none focus:ring-1 focus:ring-indigo-500"
            >
              <option value="All">All Levels ({schemes.length})</option>
              <option value="Central">Central Government ({centralCount})</option>
              <option value="State">State & UT Governments ({stateCount})</option>
            </select>

            {/* Dynamic State Select containing ALL states & UTs */}
            <select
              value={selectedState}
              onChange={(e) => setSelectedState(e.target.value)}
              className="w-full sm:w-auto sm:max-w-[200px] bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-2 sm:py-1.5 text-slate-700 font-medium outline-none focus:ring-1 focus:ring-indigo-500"
            >
              <option value="All">All States & UTs (All India)</option>
              <option value="Central">Central / All India ({centralCount})</option>
              {stateOptions.map(st => (
                <option key={st.name} value={st.name}>
                  {st.name} ({st.count})
                </option>
              ))}
            </select>

            {/* Application Mode Select */}
            <select
              value={selectedMode}
              onChange={(e) => setSelectedMode(e.target.value)}
              className="w-full sm:w-auto bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-2 sm:py-1.5 text-slate-700 font-medium outline-none focus:ring-1 focus:ring-indigo-500"
            >
              <option value="All">All Application Modes</option>
              <option value="Online">Online Portal</option>
              <option value="Offline">Offline / Counter</option>
              <option value="CSC">CSC / MeeSeva</option>
            </select>

            {/* DBT Filter Toggle Checkbox */}
            <label className="w-full sm:w-auto flex items-center gap-1.5 bg-slate-50 border border-slate-200 hover:bg-slate-100 rounded-lg px-2.5 py-2 sm:py-1.5 text-slate-700 font-medium cursor-pointer transition-colors select-none">
              <input 
                type="checkbox" 
                checked={dbtOnly} 
                onChange={(e) => setDbtOnly(e.target.checked)}
                className="rounded text-indigo-600 focus:ring-indigo-500"
              />
              <span>DBT Direct Transfer Only</span>
            </label>
          </div>

          {(searchQuery || selectedCategory !== 'all' || selectedGovLevel !== 'All' || selectedState !== 'All' || selectedMode !== 'All' || dbtOnly) && (
            <button
              onClick={handleClearFilters}
              className="text-xs text-rose-600 hover:text-rose-700 font-medium flex items-center justify-center gap-1 bg-rose-50 px-2.5 py-2 sm:py-1.5 rounded-lg transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{t.clear_filters}</span>
            </button>
          )}
        </div>
      </div>

      {/* Horizontal Category Pill Carousel */}
      <div className="w-full min-w-0">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-700">
            Browse by Welfare Sector
          </h2>
          <span className="text-xs text-slate-500">
            {schemes.length.toLocaleString()} total schemes cataloged
          </span>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
          <button
            onClick={() => setSelectedCategory('all')}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all border flex items-center gap-2 ${
              selectedCategory === 'all'
                ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100 hover:border-slate-300'
            }`}
          >
            <CategoryIcon categoryId="all" className="w-4 h-4 text-amber-400" />
            <span>All Categories ({schemes.length})</span>
          </button>

          {CATEGORIES.map((cat) => {
            const isSelected = selectedCategory === cat.category_id;
            const localizedCatName = cat.category_name[language] || cat.category_name.en;

            return (
              <button
                key={cat.category_id}
                onClick={() => setSelectedCategory(cat.category_id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all border flex items-center gap-2 ${
                  isSelected
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs ring-2 ring-indigo-300/40'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100 hover:border-slate-300'
                }`}
              >
                <CategoryIcon 
                  categoryId={cat.category_id} 
                  className={`w-4 h-4 ${isSelected ? 'text-white' : 'text-indigo-600'}`} 
                />
                <span>{localizedCatName}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Results Grid & Pagination Header */}
      <div id="schemes-catalog-grid" className="scroll-mt-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-4 border-b border-slate-200 gap-3">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Showing {totalItems === 0 ? 0 : `${startIndex + 1}–${endIndex}`} of {totalItems.toLocaleString()} Schemes
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {searchQuery && <span>Search for &quot;{searchQuery}&quot; • </span>}
              {selectedGovLevel !== 'All' && <span>{selectedGovLevel} Level • </span>}
              {selectedState !== 'All' && <span>State: {selectedState} • </span>}
              {dbtOnly && <span>DBT Only • </span>}
              Page {validCurrentPage} of {totalPages}
            </p>
          </div>

          <div className="flex items-center gap-3">
            {comparedSchemes.length > 0 && (
              <span className="text-xs font-semibold text-indigo-600 bg-indigo-50 px-2.5 py-1.5 rounded-full border border-indigo-200">
                {comparedSchemes.length} queued for comparison
              </span>
            )}

            {/* Page Size Selector */}
            <div className="flex items-center gap-1.5 text-xs text-slate-600">
              <span>Show:</span>
              <select
                value={pageSize}
                onChange={(e) => setPageSize(Number(e.target.value))}
                className="bg-white border border-slate-200 rounded-lg px-2 py-1 text-slate-700 font-medium outline-none"
              >
                <option value={12}>12</option>
                <option value={24}>24</option>
                <option value={48}>48</option>
                <option value={96}>96</option>
              </select>
            </div>
          </div>
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="py-16 text-center">
            <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
            <p className="text-sm font-semibold text-slate-700">Loading 4,670 government welfare schemes...</p>
            <p className="text-xs text-slate-500 mt-1">Indexing Central and State reference datasets</p>
          </div>
        )}

        {/* Empty Search Results */}
        {!isLoading && totalItems === 0 && (
          <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-12 text-center my-6">
            <Building2 className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h4 className="text-base font-bold text-slate-800">No matching schemes found</h4>
            <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
              No welfare schemes match the selected search query or combination of filters. Try clearing some filters or searching for broader terms.
            </p>
            <button
              onClick={handleClearFilters}
              className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 bg-indigo-50 px-4 py-2 rounded-lg hover:bg-indigo-100 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset All Filters</span>
            </button>
          </div>
        )}

        {/* Schemes Card Grid */}
        {!isLoading && totalItems > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 my-6">
            {paginatedSchemes.map((scheme) => (
              <SchemeCard
                key={scheme.slug || scheme.scheme_id}
                scheme={scheme}
                language={language}
                onSelect={onSelectScheme}
                isSaved={savedSchemeIds.includes(scheme.scheme_id || scheme.slug)}
                onToggleSave={onToggleSave}
                isCompared={comparedSchemes.some(s => (s.slug || s.scheme_id) === (scheme.slug || scheme.scheme_id))}
                onToggleCompare={onToggleCompare}
              />
            ))}
          </div>
        )}

        {/* Pagination Navigation Controls */}
        {!isLoading && totalPages > 1 && (
          <div className="bg-white border border-slate-200 rounded-2xl p-3 sm:p-4 mt-8 flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4">
            <div className="text-xs text-slate-600 font-medium text-center sm:text-left">
              Showing <span className="font-bold text-slate-900">{startIndex + 1}</span> to <span className="font-bold text-slate-900">{endIndex}</span> of <span className="font-bold text-slate-900">{totalItems.toLocaleString()}</span> schemes
            </div>

            <div className="flex flex-wrap items-center justify-center gap-1 sm:gap-1.5">
              {/* First Page */}
              <button
                onClick={() => goToPage(1)}
                disabled={validCurrentPage === 1}
                className="p-1.5 sm:p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
                title="First Page"
              >
                <ChevronsLeft className="w-4 h-4" />
              </button>

              {/* Prev Page */}
              <button
                onClick={() => goToPage(validCurrentPage - 1)}
                disabled={validCurrentPage === 1}
                className="p-1.5 sm:p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
                title="Previous Page"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              {/* Numbered Page Buttons */}
              <div className="flex items-center gap-1 px-0.5 sm:px-1">
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  let pageNumber: number;
                  if (totalPages <= 5) {
                    pageNumber = i + 1;
                  } else if (validCurrentPage <= 3) {
                    pageNumber = i + 1;
                  } else if (validCurrentPage >= totalPages - 2) {
                    pageNumber = totalPages - 4 + i;
                  } else {
                    pageNumber = validCurrentPage - 2 + i;
                  }

                  return (
                    <button
                      key={pageNumber}
                      onClick={() => goToPage(pageNumber)}
                      className={`min-w-7 sm:min-w-8 h-7 sm:h-8 px-1.5 sm:px-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                        i >= 3 ? 'hidden sm:inline-flex items-center justify-center' : 'inline-flex items-center justify-center'
                      } ${
                        validCurrentPage === pageNumber
                          ? 'bg-indigo-600 text-white shadow-xs'
                          : 'border border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {pageNumber}
                    </button>
                  );
                })}
              </div>

              {/* Next Page */}
              <button
                onClick={() => goToPage(validCurrentPage + 1)}
                disabled={validCurrentPage === totalPages}
                className="p-1.5 sm:p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
                title="Next Page"
              >
                <ChevronRight className="w-4 h-4" />
              </button>

              {/* Last Page */}
              <button
                onClick={() => goToPage(totalPages)}
                disabled={validCurrentPage === totalPages}
                className="p-1.5 sm:p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
                title="Last Page"
              >
                <ChevronsRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
