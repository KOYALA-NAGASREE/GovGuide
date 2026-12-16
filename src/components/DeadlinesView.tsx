import React, { useState, useMemo } from 'react';
import {
  Calendar,
  AlertTriangle,
  Clock,
  ExternalLink,
  ChevronRight,
  Bookmark,
  BookmarkCheck,
  Scale,
  CheckCircle2,
  Filter,
  ShieldCheck,
  Building2,
  Coins,
  ArrowUpRight,
  Info
} from 'lucide-react';
import { Scheme, Language } from '../types';
import { CATEGORIES } from '../data/categories';
import { CategoryIcon, getCategoryBadgeClasses } from './CategoryIcon';
import { getAllSchemesWithDeadlines, SchemeDeadlineInfo } from '../utils/deadlines';
import { getOfficialApplicationUrl, getOfficialSourceUrl } from '../utils/officialLinks';
import { UI_STRINGS } from '../utils/translations';

interface DeadlinesViewProps {
  schemes: Scheme[];
  language: Language;
  onSelectScheme: (scheme: Scheme) => void;
  savedSchemeIds: string[];
  onToggleSave: (id: string) => void;
  comparedSchemes: Scheme[];
  onToggleCompare: (scheme: Scheme) => void;
}

type FilterOption = 'all' | '30days' | '7days' | 'central' | 'state';

export const DeadlinesView: React.FC<DeadlinesViewProps> = ({
  schemes,
  language,
  onSelectScheme,
  savedSchemeIds,
  onToggleSave,
  comparedSchemes,
  onToggleCompare
}) => {
  const [activeFilter, setActiveFilter] = useState<FilterOption>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const t = UI_STRINGS[language] || UI_STRINGS.en;

  // Parse all scheme deadlines
  const allDeadlines = useMemo(() => {
    return getAllSchemesWithDeadlines(schemes);
  }, [schemes]);

  // Schemes expiring within next 30 days
  const expiringWithin30Days = useMemo(() => {
    return allDeadlines.filter(item => item.isExpiringSoon && !item.isExpired);
  }, [allDeadlines]);

  // Filtered list based on selected tab and category
  const filteredDeadlines = useMemo(() => {
    return allDeadlines.filter(item => {
      // Category filter
      if (selectedCategory !== 'all' && item.scheme.category_id !== selectedCategory) {
        return false;
      }

      // Quick filter tabs
      if (activeFilter === '30days') {
        return item.isExpiringSoon && !item.isExpired;
      }
      if (activeFilter === '7days') {
        return item.daysRemaining >= 0 && item.daysRemaining <= 7;
      }
      if (activeFilter === 'central') {
        return item.scheme.level === 'Central' || item.scheme.government_level === 'Central';
      }
      if (activeFilter === 'state') {
        return item.scheme.level === 'State' || item.scheme.government_level === 'State';
      }

      return true;
    });
  }, [allDeadlines, activeFilter, selectedCategory]);

  return (
    <div className="w-full max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-5 sm:py-6 space-y-5 sm:space-y-6">
      {/* Header section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div className="min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="p-2 bg-rose-100 text-rose-700 rounded-xl shrink-0">
              <Clock className="w-5 h-5" />
            </span>
            <h1 className="text-xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              {t.deadlines || 'Scheme Deadlines & Cycles'}
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-600 max-w-2xl">
            Track government scheme application submission windows, quarterly crop registration tranches, and scholarship cutoffs referenced from department portals.
          </p>
        </div>

        {/* Stats pill counter */}
        <div className="grid grid-cols-2 sm:flex items-center gap-2 w-full md:w-auto">
          <div className="px-3 py-2 bg-rose-50 border border-rose-200 rounded-xl text-center">
            <span className="block text-xl font-extrabold text-rose-700 leading-tight">
              {expiringWithin30Days.length}
            </span>
            <span className="text-[11px] font-semibold text-rose-600">
              Closing in ≤ 30 Days
            </span>
          </div>

          <div className="px-3 py-2 bg-slate-100 border border-slate-200 rounded-xl text-center">
            <span className="block text-xl font-extrabold text-slate-800 leading-tight">
              {allDeadlines.length}
            </span>
            <span className="text-[11px] font-semibold text-slate-600">
              Active Deadlines
            </span>
          </div>
        </div>
      </div>

      {/* ⚠️ URGENT WARNING BANNER (For any scheme expiring within the next 30 days) */}
      {expiringWithin30Days.length > 0 && (
        <div
          id="urgent-deadlines-warning-banner"
          className="relative overflow-hidden bg-gradient-to-r from-rose-50 via-amber-50 to-orange-50 border-2 border-rose-300 rounded-2xl p-4 sm:p-5 shadow-sm"
        >
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="p-2.5 bg-rose-600 text-white rounded-xl shadow-xs shrink-0 animate-bounce">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider bg-rose-600 text-white rounded-full">
                    Urgent Warning
                  </span>
                  <span className="text-xs font-semibold text-rose-800">
                    Application Cutoff Approaching
                  </span>
                </div>
                <h2 className="text-base sm:text-lg font-bold text-slate-900 mt-1">
                  {expiringWithin30Days.length} government schemes have registration deadlines closing within 30 days!
                </h2>
                <p className="text-xs sm:text-sm text-slate-700 mt-0.5">
                  Complete online registration, upload caste/income certificates, and submit e-KYC on official ministerial portals before the designated cutoffs to prevent forfeiture of welfare benefits.
                </p>
              </div>
            </div>

            <button
              onClick={() => setActiveFilter('30days')}
              className={`shrink-0 px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm transition-all shadow-xs flex items-center gap-1.5 cursor-pointer ${
                activeFilter === '30days'
                  ? 'bg-rose-600 text-white shadow-rose-200'
                  : 'bg-white hover:bg-rose-600 text-rose-700 hover:text-white border border-rose-300'
              }`}
            >
              <span>View Expiring Schemes ({expiringWithin30Days.length})</span>
              <ArrowUpRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Filter and Controls Toolbar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white p-3 rounded-2xl border border-slate-200">
        {/* Quick filter pills */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            onClick={() => setActiveFilter('all')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeFilter === 'all'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            All Deadlines ({allDeadlines.length})
          </button>

          <button
            onClick={() => setActiveFilter('30days')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
              activeFilter === '30days'
                ? 'bg-rose-600 text-white shadow-xs'
                : 'bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>≤ 30 Days Left ({expiringWithin30Days.length})</span>
          </button>

          <button
            onClick={() => setActiveFilter('7days')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
              activeFilter === '7days'
                ? 'bg-amber-600 text-white shadow-xs'
                : 'bg-amber-50 text-amber-800 hover:bg-amber-100 border border-amber-200'
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>≤ 7 Days (Critical)</span>
          </button>

          <button
            onClick={() => setActiveFilter('central')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeFilter === 'central'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            Central Schemes
          </button>

          <button
            onClick={() => setActiveFilter('state')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeFilter === 'state'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            State Schemes
          </button>
        </div>

        {/* Category selector */}
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Filter className="w-4 h-4 text-slate-400 shrink-0" />
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="w-full sm:w-auto text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 sm:py-1.5 text-slate-700 focus:outline-none focus:border-indigo-500 cursor-pointer"
            aria-label="Filter deadlines by category"
          >
            <option value="all">All Categories</option>
            {CATEGORIES.map(cat => (
              <option key={cat.category_id} value={cat.category_id}>
                {cat.category_name[language] || cat.category_name.en}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Deadlines Grid */}
      {filteredDeadlines.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-2xl border border-slate-200 p-6">
          <Calendar className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-800">No matching deadlines found</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            There are no schemes with upcoming deadlines under the selected filter combination.
          </p>
          <button
            onClick={() => {
              setActiveFilter('all');
              setSelectedCategory('all');
            }}
            className="mt-4 px-4 py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold rounded-xl transition-colors cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredDeadlines.map(({ scheme, deadlineString, daysRemaining, isExpiringSoon, isUrgent, isExpired }) => {
            const isSaved = savedSchemeIds.includes(scheme.scheme_id);
            const isCompared = comparedSchemes.some(s => s.scheme_id === scheme.scheme_id);
            const localizedTitle = scheme.translations?.[language]?.scheme_name || scheme.scheme_name;
            const localizedBenefits = scheme.translations?.[language]?.benefits || scheme.benefits;
            const officialUrl = getOfficialApplicationUrl(scheme);
            const officialSource = getOfficialSourceUrl(scheme);

            // Progress percentage relative to 60 days
            const progressPercent = Math.max(0, Math.min(100, Math.round((daysRemaining / 60) * 100)));

            return (
              <div
                key={scheme.scheme_id}
                className={`bg-white rounded-2xl border transition-all flex flex-col justify-between overflow-hidden shadow-xs hover:shadow-md ${
                  isUrgent
                    ? 'border-rose-300 ring-2 ring-rose-200'
                    : isExpiringSoon
                    ? 'border-amber-300 ring-1 ring-amber-200'
                    : 'border-slate-200 hover:border-indigo-300'
                }`}
              >
                <div>
                  {/* Urgency Ribbon Header */}
                  <div
                    className={`px-3.5 sm:px-4 py-2.5 flex flex-wrap items-center justify-between gap-1.5 border-b ${
                      isUrgent
                        ? 'bg-gradient-to-r from-rose-600 to-red-600 text-white border-rose-700'
                        : isExpiringSoon
                        ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white border-amber-600'
                        : 'bg-slate-100 text-slate-700 border-slate-200'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 font-extrabold text-xs tracking-wide uppercase">
                      <Clock className="w-3.5 h-3.5" />
                      {isExpired ? (
                        <span>Deadline Passed</span>
                      ) : daysRemaining === 0 ? (
                        <span>Last Day Today!</span>
                      ) : daysRemaining === 1 ? (
                        <span>1 Day Left (Tomorrow)</span>
                      ) : (
                        <span>{daysRemaining} Days Remaining</span>
                      )}
                    </div>

                    <span className="text-[11px] font-semibold opacity-90">
                      Closes: {deadlineString}
                    </span>
                  </div>

                  {/* Scheme Card Body */}
                  <div className="p-4 sm:p-5">
                    {/* Badges row */}
                    <div className="flex items-center justify-between gap-2 mb-2.5">
                      <div className="flex flex-wrap items-center gap-1.5">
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

                        <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                          scheme.level === 'Central' || scheme.government_level === 'Central'
                            ? 'bg-amber-100 text-amber-900 border border-amber-300'
                            : 'bg-emerald-100 text-emerald-900 border border-emerald-300'
                        }`}>
                          {scheme.level === 'Central' || scheme.government_level === 'Central' ? 'Central' : scheme.state}
                        </span>

                        {scheme.dbt_scheme && (
                          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-blue-100 text-blue-800 border border-blue-200 flex items-center gap-1">
                            <Coins className="w-2.5 h-2.5" />
                            <span>DBT</span>
                          </span>
                        )}
                      </div>

                      {/* Bookmark Button */}
                      <button
                        onClick={() => onToggleSave(scheme.scheme_id)}
                        className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
                          isSaved
                            ? 'bg-amber-50 text-amber-600 border-amber-300'
                            : 'bg-slate-50 text-slate-400 border-slate-200 hover:text-slate-600 hover:bg-slate-100'
                        }`}
                        title={isSaved ? 'Remove from Saved' : 'Save Scheme'}
                        aria-label="Save scheme"
                      >
                        {isSaved ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
                      </button>
                    </div>

                    {/* Title */}
                    <h3
                      onClick={() => onSelectScheme(scheme)}
                      className="text-base font-bold text-slate-900 hover:text-indigo-600 transition-colors cursor-pointer line-clamp-2 leading-snug"
                    >
                      {localizedTitle}
                    </h3>

                    {/* Ministry / Department */}
                    <div className="flex items-center gap-1 text-[11px] text-slate-500 mt-1 mb-2.5">
                      <Building2 className="w-3 h-3 text-slate-400 shrink-0" />
                      <span className="truncate">{scheme.ministry}</span>
                    </div>

                    {/* Financial Benefit Highlight */}
                    {scheme.financial_benefit_amount && scheme.financial_benefit_amount > 0 && (
                      <div className="mb-3 p-2.5 bg-emerald-50/80 border border-emerald-200 rounded-xl flex items-center justify-between">
                        <span className="text-[11px] font-medium text-emerald-800">
                          Direct Benefit:
                        </span>
                        <span className="text-xs sm:text-sm font-extrabold text-emerald-700">
                          ₹{scheme.financial_benefit_amount.toLocaleString('en-IN')}
                        </span>
                      </div>
                    )}

                    {/* Benefits text */}
                    <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed mb-3">
                      {localizedBenefits}
                    </p>

                    {/* Timeline bar */}
                    {!isExpired && (
                      <div className="mb-3 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                        <div className="flex items-center justify-between text-[10px] text-slate-500 mb-1 font-medium">
                          <span>Window Status</span>
                          <span className={isUrgent ? 'text-rose-600 font-bold' : isExpiringSoon ? 'text-amber-600 font-bold' : 'text-slate-600'}>
                            {daysRemaining} of 60 days active
                          </span>
                        </div>
                        <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all ${
                              isUrgent ? 'bg-rose-500' : isExpiringSoon ? 'bg-amber-500' : 'bg-indigo-500'
                            }`}
                            style={{ width: `${Math.max(5, progressPercent)}%` }}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Card Actions Footer */}
                <div className="p-4 bg-slate-50 border-t border-slate-100 flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-2">
                    {/* View Rules Details Button */}
                    <button
                      onClick={() => onSelectScheme(scheme)}
                      className="flex-1 inline-flex items-center justify-center gap-1 px-3 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-colors shadow-xs cursor-pointer"
                    >
                      <span>View Eligibility & Rules</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>

                    {/* Compare Button */}
                    <button
                      onClick={() => onToggleCompare(scheme)}
                      className={`px-3 py-2 rounded-xl text-xs font-semibold border transition-colors flex items-center gap-1 cursor-pointer ${
                        isCompared
                          ? 'bg-indigo-600 text-white border-indigo-600'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                      title={isCompared ? 'Remove from Comparison' : 'Add to Comparison'}
                    >
                      <Scale className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">{isCompared ? 'Compared' : 'Compare'}</span>
                    </button>
                  </div>

                  {/* Official Application Portal Link (NOT myscheme) */}
                  <a
                    href={officialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 rounded-xl text-xs font-bold transition-colors cursor-pointer"
                    title={`Apply directly on official portal: ${officialUrl}`}
                  >
                    <span>Apply on Official Portal</span>
                    <ExternalLink className="w-3.5 h-3.5 text-emerald-700" />
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
