import React from 'react';
import { 
  Building2, 
  ExternalLink, 
  ShieldCheck, 
  Volume2, 
  Scale, 
  Bookmark, 
  BookmarkCheck, 
  CheckCircle2, 
  AlertCircle,
  FileText,
  PhoneCall,
  Clock,
  ArrowRight
} from 'lucide-react';
import { Scheme, Language, SchemeEligibilityResult } from '../types';
import { CATEGORIES } from '../data/categories';
import { CategoryIcon, getCategoryBadgeClasses } from './CategoryIcon';
import { UI_STRINGS } from '../utils/translations';
import { playTextToSpeech } from '../utils/speechSynthesis';
import { KeyBenefitsList } from './KeyBenefitsList';

interface SchemeCardProps {
  scheme: Scheme;
  language: Language;
  onSelect: (scheme: Scheme) => void;
  isSaved?: boolean;
  onToggleSave?: (schemeId: string) => void;
  isCompared?: boolean;
  onToggleCompare?: (scheme: Scheme) => void;
  eligibilityResult?: SchemeEligibilityResult;
  onReport?: (scheme: Scheme) => void;
}

export const SchemeCard: React.FC<SchemeCardProps> = ({
  scheme,
  language,
  onSelect,
  isSaved = false,
  onToggleSave,
  isCompared = false,
  onToggleCompare,
  eligibilityResult,
  onReport
}) => {
  const [isPlaying, setIsPlaying] = React.useState(false);
  const t = UI_STRINGS[language];

  // Retrieve translated title/description if available
  const localizedTitle = language !== 'en' && scheme.translations?.[language]?.scheme_name
    ? scheme.translations[language]!.scheme_name
    : scheme.scheme_name;

  const localizedDesc = language !== 'en' && scheme.translations?.[language]?.description
    ? scheme.translations[language]!.description
    : scheme.description;

  const localizedBenefits = language !== 'en' && scheme.translations?.[language]?.benefits
    ? scheme.translations[language]!.benefits
    : scheme.benefits;

  // Calculate deadline days remaining if deadline exists
  let daysRemaining: number | null = null;
  const deadlineStr = scheme.application_deadline || (scheme.scheme_close_date && scheme.scheme_close_date !== 'Open Ended' ? scheme.scheme_close_date : null);
  if (deadlineStr) {
    const d = new Date(deadlineStr);
    if (!isNaN(d.getTime())) {
      daysRemaining = Math.ceil((d.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
    }
  }

  const handleAudioPlayback = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isPlaying) {
      window.speechSynthesis.cancel();
      setIsPlaying(false);
      return;
    }

    const narrationText = `${localizedTitle}. ${localizedDesc}. ${t.benefits}: ${localizedBenefits}.`;
    setIsPlaying(true);
    playTextToSpeech(
      narrationText,
      language,
      () => setIsPlaying(false),
      () => setIsPlaying(false)
    );
  };

  return (
    <article
      id={`scheme-card-${scheme.scheme_id}`}
      className="bg-white rounded-xl border border-slate-200/80 hover:border-indigo-300 shadow-sm hover:shadow-md transition-all duration-200 flex flex-col justify-between overflow-hidden group"
    >
      {/* Card Header & Badges */}
      <div className="p-4 sm:p-5 pb-3 min-w-0">
        <div className="flex items-start justify-between gap-2.5 sm:gap-3 mb-2.5">
          <div className="flex flex-wrap items-center gap-1.5 min-w-0">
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

            {/* Government Level Badge */}
            <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
              scheme.level === 'Central' || scheme.government_level === 'Central'
                ? 'bg-amber-100 text-amber-900 border border-amber-300'
                : 'bg-emerald-100 text-emerald-900 border border-emerald-300'
            }`}>
              {scheme.level === 'Central' || scheme.government_level === 'Central' ? 'Central' : scheme.state}
            </span>

            {/* DBT Badge if enabled */}
            {scheme.dbt_scheme && (
              <span className="text-[11px] font-bold bg-indigo-100 text-indigo-800 px-2 py-0.5 rounded-full border border-indigo-200">
                DBT
              </span>
            )}

            {/* Application Mode Badge */}
            <span className="text-[11px] font-medium bg-slate-100 text-slate-700 px-2 py-0.5 rounded-full border border-slate-200">
              {scheme.application_mode}
            </span>

            {/* Reference Data Status */}
            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
              <ShieldCheck className="w-3 h-3 text-emerald-600" />
              Indexed
            </span>

            {/* Deadline Urgency Badge if within 30 days */}
            {daysRemaining !== null && daysRemaining >= 0 && daysRemaining <= 30 && (
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-700 bg-rose-50 px-2 py-0.5 rounded-full border border-rose-200 animate-pulse">
                <Clock className="w-3 h-3 text-rose-600" />
                {daysRemaining}d left
              </span>
            )}
          </div>

          {/* Audio Playback Button */}
          <button
            onClick={handleAudioPlayback}
            className={`p-1.5 rounded-lg border transition-colors ${
              isPlaying
                ? 'bg-indigo-600 text-white border-indigo-600 animate-pulse'
                : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-indigo-50 hover:text-indigo-600'
            }`}
            title={isPlaying ? t.audio_stop : t.audio_listen}
            aria-label="Read scheme information aloud"
          >
            <Volume2 className="w-4 h-4" />
          </button>
        </div>

        {/* Title */}
        <h3 
          onClick={() => onSelect(scheme)}
          className="text-base font-bold text-slate-900 group-hover:text-indigo-600 cursor-pointer transition-colors leading-snug line-clamp-2"
        >
          {localizedTitle}
        </h3>

        {/* Ministry Subtext */}
        <p className="text-xs text-slate-500 mt-1 flex items-center gap-1">
          <Building2 className="w-3 h-3 flex-shrink-0 text-slate-400" />
          <span className="truncate">{scheme.ministry}</span>
        </p>

        {/* Short Description */}
        <p className="text-xs text-slate-600 mt-2.5 line-clamp-2 leading-relaxed">
          {localizedDesc}
        </p>

        {/* Eligibility Match Bar if evaluated */}
        {eligibilityResult && (
          <div className="mt-3 p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-xs">
            <div className="flex items-center justify-between font-semibold mb-1.5">
              <span className="text-slate-700">{t.matching_score}:</span>
              <span className={eligibilityResult.is_eligible ? 'text-emerald-700 font-bold' : 'text-amber-700 font-bold'}>
                {eligibilityResult.matching_score}% Match
              </span>
            </div>
            <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
              <div
                className={`h-full transition-all duration-300 ${
                  eligibilityResult.is_eligible ? 'bg-emerald-500' : 'bg-amber-500'
                }`}
                style={{ width: `${eligibilityResult.matching_score}%` }}
              ></div>
            </div>
            <p className="text-[11px] text-slate-600 mt-1.5 font-medium">
              {eligibilityResult.verdict_summary}
            </p>
          </div>
        )}

        {/* Key Benefits Highlight Points */}
        <div className="mt-3 p-2.5 rounded-lg bg-emerald-50/50 border border-emerald-100 text-xs">
          <div className="flex items-center justify-between mb-1.5">
            <span className="font-bold text-emerald-950 text-[11px] uppercase tracking-wide">
              {t.benefits}
            </span>
            {scheme.financial_benefit_amount ? (
              <span className="text-[10px] font-bold text-emerald-800 bg-emerald-100/90 px-1.5 py-0.2 rounded border border-emerald-200">
                ₹{scheme.financial_benefit_amount.toLocaleString('en-IN')}
              </span>
            ) : null}
          </div>
          <KeyBenefitsList
            benefitsText={localizedBenefits}
            variant="compact"
            maxItems={2}
          />
        </div>
      </div>

      {/* Card Footer Actions */}
      <div className="p-4 pt-2 bg-slate-50/50 border-t border-slate-100 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          {/* Compare Checkbox / Button */}
          {onToggleCompare && (
            <button
              onClick={() => onToggleCompare(scheme)}
              className={`p-1.5 rounded-lg border text-xs font-medium flex items-center gap-1 transition-colors ${
                isCompared
                  ? 'bg-indigo-600 text-white border-indigo-600'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
              title={isCompared ? 'Remove from compare' : 'Add to compare'}
            >
              <Scale className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{isCompared ? 'Comparing' : 'Compare'}</span>
            </button>
          )}

          {/* Bookmark / Save */}
          {onToggleSave && (
            <button
              onClick={() => onToggleSave(scheme.scheme_id)}
              className={`p-1.5 rounded-lg border transition-colors ${
                isSaved
                  ? 'bg-amber-50 text-amber-700 border-amber-300'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
              }`}
              title={isSaved ? 'Remove from saved' : 'Save for later'}
              aria-label="Save scheme"
            >
              {isSaved ? (
                <BookmarkCheck className="w-3.5 h-3.5 text-amber-600" />
              ) : (
                <Bookmark className="w-3.5 h-3.5" />
              )}
            </button>
          )}
        </div>

        {/* View Details Primary Action */}
        <button
          onClick={() => onSelect(scheme)}
          className="inline-flex items-center gap-1 text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-1.5 rounded-lg transition-colors shadow-sm"
        >
          <span>View Details</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </article>
  );
};
