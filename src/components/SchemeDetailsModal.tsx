import React from 'react';
import { 
  X, 
  ExternalLink, 
  Building2, 
  ShieldCheck, 
  CheckCircle2, 
  XCircle, 
  AlertTriangle,
  FileCheck2, 
  PhoneCall, 
  Volume2, 
  VolumeX,
  Scale, 
  Bookmark, 
  BookmarkCheck,
  Flag,
  Calendar,
  Share2,
  FileText,
  Clock
} from 'lucide-react';
import { Scheme, Language, UserProfile } from '../types';
import { CATEGORIES } from '../data/categories';
import { CategoryIcon } from './CategoryIcon';
import { UI_STRINGS, INDIAN_LANGUAGES } from '../utils/translations';
import { playTextToSpeech, stopTextToSpeech, getLanguageDisplayName } from '../utils/speechSynthesis';
import { evaluateSchemeEligibility } from '../utils/eligibilityEngine';
import { KeyBenefitsList } from './KeyBenefitsList';
import { EligibilityChecklist } from './EligibilityChecklist';
import { 
  getOfficialApplicationUrl, 
  getOfficialReferenceUrl, 
  getOfficialSourceUrl,
  isGenericOrThirdPartyUrl,
  isValidOfficialGovUrl
} from '../utils/officialLinks';

interface SchemeDetailsModalProps {
  scheme: Scheme | null;
  language: Language;
  onClose: () => void;
  userProfile?: UserProfile;
  isSaved?: boolean;
  onToggleSave?: (id: string) => void;
  isCompared?: boolean;
  onToggleCompare?: (scheme: Scheme) => void;
  onOpenReportModal?: (scheme: Scheme) => void;
}

export const SchemeDetailsModal: React.FC<SchemeDetailsModalProps> = ({
  scheme,
  language,
  onClose,
  userProfile,
  isSaved = false,
  onToggleSave,
  isCompared = false,
  onToggleCompare,
  onOpenReportModal
}) => {
  const [isPlaying, setIsPlaying] = React.useState(false);
  const [copiedLink, setCopiedLink] = React.useState(false);

  React.useEffect(() => {
    // Stop speech when modal unmounts or scheme changes
    return () => {
      stopTextToSpeech();
    };
  }, [scheme]);

  if (!scheme) return null;

  const t = UI_STRINGS[language];
  const langMeta = INDIAN_LANGUAGES.find(l => l.code === language) || INDIAN_LANGUAGES[0];

  const localizedTitle = scheme.translations?.[language]?.scheme_name || scheme.scheme_name;
  const localizedDesc = scheme.translations?.[language]?.description || 
    (scheme.detailed_description || scheme.description || scheme.brief_description);
  const localizedBenefits = scheme.translations?.[language]?.benefits || scheme.benefits;
  const localizedProcedure = scheme.translations?.[language]?.application_procedure || 
    (scheme.application_process || 'Apply directly through the official nodal government portal or visit the nearest MeeSeva / CSC / citizen facilitation center with original documents.');

  // Data rendering logic: Prioritize 'official_source_url' fields over any generic or third-party links,
  // ensuring that users are always directed to the official government portal for scheme applications.
  const hasDirectOfficialSource = Boolean(
    scheme.official_source_url &&
    !isGenericOrThirdPartyUrl(scheme.official_source_url) &&
    isValidOfficialGovUrl(scheme.official_source_url)
  );

  const officialApplyUrl = getOfficialApplicationUrl(scheme);
  const officialRefUrl = getOfficialReferenceUrl(scheme);
  const officialSrcUrl = getOfficialSourceUrl(scheme);

  // Parse domain for clean display badge
  let applyDomain = 'Official Portal';
  try {
    applyDomain = new URL(officialApplyUrl).hostname.replace('www.', '');
  } catch {
    applyDomain = 'Government Portal';
  }

  let srcDomain = 'Ministry Website';
  try {
    srcDomain = new URL(officialSrcUrl).hostname.replace('www.', '');
  } catch {
    srcDomain = 'Official Source';
  }

  // Calculate deadline days remaining if available
  let daysRemaining: number | null = null;
  let isExpiringSoon = false;
  const deadlineStr = scheme.application_deadline || (scheme.scheme_close_date && scheme.scheme_close_date !== 'Open Ended' ? scheme.scheme_close_date : null);
  if (deadlineStr) {
    const deadlineDate = new Date(deadlineStr);
    if (!isNaN(deadlineDate.getTime())) {
      const diffMs = deadlineDate.getTime() - Date.now();
      daysRemaining = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
      if (daysRemaining >= 0 && daysRemaining <= 30) {
        isExpiringSoon = true;
      }
    }
  }

  // Live profile eligibility evaluation
  const evalResult = userProfile ? evaluateSchemeEligibility(scheme, userProfile) : null;

  // Web Speech API integration: reads benefits and description aloud with language-specific synthesis
  const handleAudioPlayback = () => {
    if (isPlaying) {
      stopTextToSpeech();
      setIsPlaying(false);
      return;
    }

    const narration = `${localizedTitle}. Description: ${localizedDesc}. Key benefits: ${localizedBenefits}. Application process: ${localizedProcedure}.`;
    setIsPlaying(true);
    playTextToSpeech(
      narration,
      language,
      () => setIsPlaying(false),
      () => setIsPlaying(false)
    );
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start sm:items-center justify-center p-2 sm:p-4 bg-slate-900/70 backdrop-blur-xs overflow-y-auto animate-fadeIn">
      <div 
        className="relative bg-white w-full max-w-3xl rounded-2xl shadow-2xl border border-slate-200 overflow-hidden my-2 sm:my-8 max-h-[94dvh] flex flex-col"
        role="dialog"
        aria-modal="true"
      >
        {/* Modal Header */}
        <div className="p-4 sm:p-6 pb-4 bg-slate-900 text-white border-b border-slate-800 shrink-0">
          <div className="flex items-start justify-between gap-3 sm:gap-4">
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 mb-2">
                {scheme.category_id && (
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-400/30">
                    <CategoryIcon categoryId={scheme.category_id} className="w-3.5 h-3.5 text-indigo-300 shrink-0" />
                    <span>
                      {CATEGORIES.find(c => c.category_id === scheme.category_id)?.category_name[language] ||
                       CATEGORIES.find(c => c.category_id === scheme.category_id)?.category_name.en ||
                       scheme.category_id}
                    </span>
                  </span>
                )}
                <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                  scheme.government_level === 'Central'
                    ? 'bg-amber-400/20 text-amber-300 border border-amber-500/30'
                    : 'bg-emerald-400/20 text-emerald-300 border border-emerald-500/30'
                }`}>
                  {scheme.government_level === 'Central' ? 'Central Government' : scheme.state}
                </span>
                <span className="text-xs bg-slate-800 text-slate-300 px-2.5 py-0.5 rounded-full border border-slate-700">
                  Mode: {scheme.application_mode}
                </span>
                <span className="inline-flex items-center gap-1 text-xs text-emerald-300 bg-emerald-950/70 px-2.5 py-0.5 rounded-full border border-emerald-700/60 max-w-full truncate" title={`Direct Government Portal: ${officialApplyUrl}`}>
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span className="truncate">Portal: {applyDomain}</span>
                </span>
                {hasDirectOfficialSource && (
                  <span className="hidden sm:inline-flex items-center gap-1 text-[11px] text-indigo-300 bg-indigo-950/60 px-2.5 py-0.5 rounded-full border border-indigo-700/50" title="Prioritized official government source URL">
                    Direct Gov Source
                  </span>
                )}
              </div>
              <h2 className="text-lg sm:text-2xl font-bold tracking-tight text-white break-words">
                {localizedTitle}
              </h2>
              <p className="text-xs text-slate-400 mt-1 flex items-start sm:items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5 sm:mt-0" />
                <span className="break-words">{scheme.ministry} ({scheme.department})</span>
              </p>
            </div>

            {/* Top Action Buttons (Audio Web Speech API & Close) */}
            <div className="flex items-center space-x-1.5 sm:space-x-2 shrink-0">
              <button
                id="modal-audio-speak-btn"
                onClick={handleAudioPlayback}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-semibold transition-all cursor-pointer ${
                  isPlaying
                    ? 'bg-amber-500 text-white border-amber-400 shadow-md ring-2 ring-amber-300 animate-pulse'
                    : 'bg-slate-800 text-slate-200 border-slate-700 hover:bg-slate-700 hover:text-white'
                }`}
                title={`Listen in ${langMeta.nativeName} (${langMeta.name}) using Web Speech API`}
                aria-label="Read scheme description and benefits aloud"
              >
                {isPlaying ? (
                  <>
                    <VolumeX className="w-4 h-4 text-white" />
                    <span>Stop Audio</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="w-4 h-4 text-amber-400" />
                    <span className="hidden sm:inline">Audio ({langMeta.name})</span>
                    <span className="sm:hidden">Audio</span>
                  </>
                )}
              </button>

              <button
                onClick={onClose}
                className="p-2 rounded-lg bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700 border border-slate-700 cursor-pointer"
                aria-label="Close dialog"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>

        {/* Modal Scrollable Body */}
        <div className="p-4 sm:p-6 space-y-5 sm:space-y-6 overflow-y-auto flex-1 text-slate-800 text-sm">
          {/* Urgent Deadline Warning Banner if expiring within 30 days */}
          {daysRemaining !== null && isExpiringSoon && (
            <div className="bg-rose-50 border-l-4 border-rose-500 p-3.5 sm:p-4 rounded-r-xl shadow-xs">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-start sm:items-center gap-2.5 min-w-0">
                  <Clock className="w-5 h-5 text-rose-600 shrink-0 mt-0.5 sm:mt-0" />
                  <div className="min-w-0">
                    <h4 className="text-xs font-bold text-rose-950 uppercase tracking-wide">
                      Application Deadline Expiring Soon!
                    </h4>
                    <p className="text-xs text-rose-800 mt-0.5">
                      Only <strong className="font-bold underline">{daysRemaining} days remaining</strong> (Cutoff: {deadlineStr}). Complete your application promptly on the official government website.
                    </p>
                  </div>
                </div>
                <a
                  href={officialApplyUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="shrink-0 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs px-3.5 py-2 rounded-lg shadow-sm flex items-center justify-center gap-1 w-full sm:w-auto"
                >
                  <span>Apply Now</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          )}

          {/* Quick Stats Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 p-4 rounded-xl border border-slate-200">
            <div>
              <span className="text-[11px] text-slate-500 block uppercase font-medium">Beneficiary Target</span>
              <span className="text-xs font-semibold text-slate-800 flex items-center gap-1 mt-0.5">
                <Building2 className="w-3.5 h-3.5 text-indigo-500" />
                {scheme.beneficiary_type || 'Citizen / Family'}
              </span>
            </div>
            <div>
              <span className="text-[11px] text-slate-500 block uppercase font-medium">Direct Benefit Transfer</span>
              <span className="text-xs font-semibold text-indigo-700 flex items-center gap-1 mt-0.5">
                <span className={`w-2 h-2 rounded-full ${scheme.dbt_scheme ? 'bg-indigo-600' : 'bg-slate-400'}`}></span>
                {scheme.dbt_scheme ? 'DBT Enabled' : 'Institutional'}
              </span>
            </div>
            <div>
              <span className="text-[11px] text-slate-500 block uppercase font-medium">Govt Level & State</span>
              <span className="text-xs font-semibold text-slate-800 mt-0.5 block">
                {scheme.level || scheme.government_level} ({scheme.state})
              </span>
            </div>
            <div>
              <span className="text-[11px] text-slate-500 block uppercase font-medium">Helpline</span>
              <span className="text-xs font-semibold text-slate-800 flex items-center gap-1 mt-0.5">
                <PhoneCall className="w-3.5 h-3.5 text-emerald-500" />
                {scheme.helpline}
              </span>
            </div>
          </div>

          {/* Profile Match Evaluation (if checked via questionnaire) */}
          {evalResult && (
            <div className="bg-indigo-50/70 border border-indigo-200 p-4 rounded-xl">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-indigo-900 uppercase">Your Profile Match Evaluation</span>
                <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-indigo-200 text-indigo-950">
                  {evalResult.matching_score}% Compatibility
                </span>
              </div>
              <p className="text-xs text-indigo-900 font-medium mb-3">
                {evalResult.verdict_summary}
              </p>
              <div className="space-y-1.5">
                {evalResult.satisfied_rules.map((r, idx: number) => (
                  <div key={idx} className="flex items-center gap-2 text-xs text-emerald-800">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
                    <span>Satisfied: {r.rule.label?.[language] || r.rule.label?.en || r.rule.description?.[language] || r.rule.description?.en || 'Condition verified'}</span>
                  </div>
                ))}
                {evalResult.unsatisfied_rules.map((r, idx: number) => (
                  <div key={idx} className="flex items-center gap-2 text-xs text-rose-800">
                    <XCircle className="w-3.5 h-3.5 text-rose-600 flex-shrink-0" />
                    <span>Unsatisfied: {r.message}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Scheme Overview */}
          <div>
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wide mb-2 flex items-center gap-2">
              <Building2 className="w-4 h-4 text-indigo-600" />
              Scheme Overview & Description
            </h3>
            <p className="text-slate-700 leading-relaxed text-sm bg-white p-3.5 rounded-lg border border-slate-200">
              {localizedDesc}
            </p>
          </div>

          {/* Key Benefits - Highlight Points */}
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wide text-emerald-800 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{t.benefits} (Key Highlight Points)</span>
              </h3>
              {scheme.financial_benefit_amount ? (
                <span className="text-xs font-bold bg-emerald-100 text-emerald-900 border border-emerald-300 px-2.5 py-1 rounded-full flex items-center gap-1 shadow-2xs">
                  ₹{scheme.financial_benefit_amount.toLocaleString('en-IN')} Financial Entitlement
                </span>
              ) : null}
            </div>
            <KeyBenefitsList benefitsText={localizedBenefits} variant="full" />
          </div>

          {/* Eligibility Rules & Criteria Checklist */}
          <div>
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wide mb-2 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-indigo-600" />
              {t.eligibility_rules}
            </h3>
            <EligibilityChecklist
              scheme={scheme}
              userProfile={userProfile}
              language={language}
            />
          </div>

          {/* Required Documents */}
          <div>
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wide mb-2 flex items-center gap-2">
              <FileCheck2 className="w-4 h-4 text-indigo-600" />
              {t.documents_needed}
            </h3>
            {scheme.documents && scheme.documents.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {scheme.documents.map((doc) => (
                  <div key={doc.document_id} className="p-3 bg-slate-50 rounded-lg border border-slate-200">
                    <div className="flex items-start justify-between gap-1">
                      <h5 className="font-semibold text-slate-900 text-xs">
                        {doc.document_name?.[language] || doc.document_name?.en}
                      </h5>
                      {doc.is_mandatory && (
                        <span className="text-[9px] uppercase font-bold text-rose-600 bg-rose-50 px-1 py-0.5 rounded">
                          Required
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-500 mt-1">
                      {doc.description?.[language] || doc.description?.en}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-700 leading-relaxed">
                {Array.isArray(scheme.documents_required)
                  ? scheme.documents_required.join(', ')
                  : (scheme.documents_required || 'Standard Identity Proof (Aadhaar/Voter ID), Resident Certificate, and Bank Account details for Direct Benefit Transfer.')}
              </div>
            )}
          </div>

          {/* Step-by-Step Application Procedure */}
          <div>
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wide mb-2">
              Official Application Procedure
            </h3>
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 text-slate-700 leading-relaxed text-xs">
              {scheme.application_process || localizedProcedure}
            </div>

            {/* Direct Official Government Application Callout */}
            <div className="mt-3 p-3.5 bg-emerald-50/90 border border-emerald-300 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs">
              <div className="flex items-start gap-2.5">
                <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-xs font-bold text-emerald-950 uppercase tracking-wide">
                    Direct Official Government Application Portal
                  </h4>
                  <p className="text-xs text-emerald-800 mt-0.5">
                    Submit your application exclusively on the verified government portal (<strong className="font-semibold text-emerald-900">{applyDomain}</strong>). This official channel ensures zero mediator fees, official status tracking, and direct DBT transfer.
                  </p>
                </div>
              </div>
              <a
                href={officialApplyUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-lg shadow-sm transition-colors shrink-0 cursor-pointer"
              >
                <span>Apply on {applyDomain}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          {/* Exclusions Section */}
          {scheme.exclusions && (
            <div className="p-4 bg-rose-50/70 border border-rose-200 rounded-xl">
              <h4 className="text-xs font-bold text-rose-900 uppercase tracking-wide mb-1 flex items-center gap-1.5">
                <XCircle className="w-4 h-4 text-rose-600" />
                <span>Exclusions (Who Is Not Eligible)</span>
              </h4>
              <p className="text-xs text-rose-800 leading-relaxed">
                {scheme.exclusions}
              </p>
            </div>
          )}

          {/* Official Verification Sources & Direct Guidelines (Prioritizing official_source_url over generic/third-party links) */}
          <div className="p-4 bg-slate-100 rounded-xl border border-slate-200 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>Official Nodal Government Sources & References</span>
              </h4>
              <span className="text-[10px] text-emerald-800 font-semibold bg-emerald-100/90 border border-emerald-300 px-2 py-0.5 rounded-full">
                Priority: Direct Official Portals (.gov.in / .nic.in)
              </span>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              {/* Prioritized Official Source URL Card */}
              <div className="bg-white p-3.5 rounded-lg border border-slate-200 flex flex-col justify-between shadow-2xs">
                <div>
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-[10px] uppercase font-bold text-slate-500">Official Source Portal</span>
                    <span className="text-[9px] font-bold text-indigo-700 bg-indigo-50 border border-indigo-200 px-1.5 py-0.2 rounded">
                      Primary Source
                    </span>
                  </div>
                  <p className="font-semibold text-slate-900 truncate mt-1">
                    {srcDomain}
                  </p>
                  <p className="text-[11px] text-slate-500 line-clamp-1 mt-0.5">
                    {scheme.ministry || 'Nodal Ministry / Statutory Body'}
                  </p>
                </div>
                <a
                  href={officialSrcUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-flex items-center gap-1.5 text-xs text-indigo-700 hover:text-indigo-900 font-semibold cursor-pointer"
                >
                  <span>Visit Verified Source Portal</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>

              {/* Official Gazette / Guidelines Card */}
              <div className="bg-white p-3.5 rounded-lg border border-slate-200 flex flex-col justify-between shadow-2xs">
                <div>
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-[10px] uppercase font-bold text-slate-500">Official Gazette / Guidelines</span>
                    <span className="text-[9px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-1.5 py-0.2 rounded">
                      Official Doc
                    </span>
                  </div>
                  <p className="font-semibold text-slate-900 truncate mt-1">
                    Government Order & Guidelines
                  </p>
                  <p className="text-[11px] text-slate-500 line-clamp-1 mt-0.5">
                    Statutory guidelines and scheme notifications
                  </p>
                </div>
                <a
                  href={officialRefUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-flex items-center gap-1.5 text-xs text-emerald-700 hover:text-emerald-900 font-semibold cursor-pointer"
                >
                  <span>View Official Reference PDF</span>
                  <FileText className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>

            {/* Verified Sources from scheme.sources (filtering out generic/third-party aggregators) */}
            {scheme.sources && scheme.sources.length > 0 && (
              <div className="pt-2 border-t border-slate-200">
                <span className="text-[10px] uppercase font-bold text-slate-500 block mb-1.5">
                  Additional Verified Statutory Sources
                </span>
                <div className="space-y-1">
                  {scheme.sources
                    .filter(s => !isGenericOrThirdPartyUrl(s.source_url) && isValidOfficialGovUrl(s.source_url))
                    .map((src, idx) => (
                      <div key={idx} className="flex items-center justify-between gap-2 text-xs bg-white px-2.5 py-1.5 rounded border border-slate-200">
                        <span className="text-slate-700 font-medium truncate min-w-0 flex-1">
                          {src.source_type} ({src.verified_by})
                        </span>
                        <a
                          href={src.source_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-indigo-600 hover:text-indigo-800 font-semibold flex items-center gap-1 text-[11px] shrink-0"
                        >
                          <span>Open</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    ))}
                </div>
              </div>
            )}

            {/* Direct Government Portal Priority Notice */}
            <p className="text-[11px] text-slate-500 bg-white/70 p-2.5 rounded-lg border border-slate-200/80 leading-relaxed flex items-start sm:items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5 sm:mt-0" />
              <span>
                <strong>Direct Portal Priority:</strong> Application and source links prioritize direct government portal URLs (<span className="text-slate-700 font-semibold break-all">{applyDomain}</span>) over third-party intermediaries or generic aggregator links. Final eligibility and benefit approval are determined by the concerned government authorities.
              </span>
            </p>
          </div>
        </div>

        {/* Modal Sticky Footer Actions */}
        <div className="p-3 sm:p-4 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center justify-between gap-2.5 sm:gap-3 shrink-0">
          <div className="flex flex-wrap items-center gap-2">
            {onToggleCompare && (
              <button
                onClick={() => onToggleCompare(scheme)}
                className={`px-3 py-2 text-xs font-medium rounded-lg border flex items-center gap-1.5 transition-colors cursor-pointer ${
                  isCompared
                    ? 'bg-indigo-600 text-white border-indigo-600'
                    : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                }`}
              >
                <Scale className="w-3.5 h-3.5" />
                <span>{isCompared ? 'In Compare' : 'Add to Compare'}</span>
              </button>
            )}

            {onToggleSave && (
              <button
                onClick={() => onToggleSave(scheme.scheme_id)}
                className={`px-3 py-2 text-xs font-medium rounded-lg border flex items-center gap-1.5 transition-colors cursor-pointer ${
                  isSaved
                    ? 'bg-amber-100 text-amber-800 border-amber-300'
                    : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                }`}
              >
                {isSaved ? <BookmarkCheck className="w-3.5 h-3.5 text-amber-600" /> : <Bookmark className="w-3.5 h-3.5" />}
                <span>{isSaved ? 'Saved' : 'Save Scheme'}</span>
              </button>
            )}

            <button
              onClick={handleShare}
              className="px-3 py-2 text-xs font-medium rounded-lg border bg-white text-slate-700 border-slate-300 hover:bg-slate-100 flex items-center gap-1 cursor-pointer"
              title="Share Scheme"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>{copiedLink ? 'Copied URL!' : 'Share'}</span>
            </button>

            {onOpenReportModal && (
              <button
                onClick={() => onOpenReportModal(scheme)}
                className="px-3 py-2 text-xs font-medium rounded-lg text-rose-600 hover:bg-rose-50 border border-transparent hover:border-rose-200 flex items-center gap-1 cursor-pointer"
                title="Report inaccuracy"
              >
                <Flag className="w-3.5 h-3.5" />
                <span>Report Error</span>
              </button>
            )}
          </div>

          {/* Primary Action: Direct Government Portal Application */}
          <a
            id="apply-official-portal-link"
            href={officialApplyUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm px-4 sm:px-5 py-2.5 rounded-lg shadow-sm transition-colors cursor-pointer text-center"
            title={`Direct official government application portal: ${officialApplyUrl}`}
          >
            <ShieldCheck className="w-4 h-4 text-emerald-200 shrink-0" />
            <span className="truncate">{t.apply_official} ({applyDomain})</span>
            <ExternalLink className="w-4 h-4 shrink-0" />
          </a>
        </div>
      </div>
    </div>
  );
};
