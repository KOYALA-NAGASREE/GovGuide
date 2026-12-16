import React, { useState, useMemo, useEffect } from 'react';
import {
  ShieldCheck,
  CheckCircle2,
  XCircle,
  MapPin,
  Calendar,
  IndianRupee,
  Users,
  GraduationCap,
  Briefcase,
  UserCheck,
  Sprout,
  CheckSquare,
  Square,
  RotateCcw,
  Check,
  AlertCircle,
  HelpCircle
} from 'lucide-react';
import { Scheme, UserProfile, Language, EligibilityRule } from '../types';
import { UI_STRINGS } from '../utils/translations';
import { evaluateSingleRule } from '../utils/eligibilityEngine';

interface EligibilityChecklistProps {
  scheme: Scheme;
  userProfile?: UserProfile | null;
  language?: Language;
  className?: string;
}

export interface EligibilityItem {
  id: string;
  category: 'domicile' | 'age' | 'economic' | 'social_caste' | 'agriculture' | 'gender' | 'education' | 'occupation' | 'general';
  categoryLabel: string;
  iconName: 'MapPin' | 'Calendar' | 'IndianRupee' | 'Users' | 'Sprout' | 'UserCheck' | 'GraduationCap' | 'Briefcase' | 'ShieldCheck';
  text: string;
  isMandatory: boolean;
  rule?: EligibilityRule;
  profileSatisfied?: boolean;
}

/**
 * Decodes standard HTML entities in government scraped text
 */
function decodeHtml(htmlStr: string): string {
  return htmlStr
    .replace(/&amp;/g, '&')
    .replace(/&nbsp;/g, ' ')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');
}

/**
 * Parses raw criteria string into discrete requirement statements
 */
function parseCriteriaStatements(rawText: string): string[] {
  if (!rawText) return [];

  const text = decodeHtml(rawText).replace(/\r/g, '').trim();
  let parts: string[] = [];

  // 1. Semicolon-delimited (common in MyScheme portal)
  if (text.includes(';')) {
    parts = text.split(';');
  }
  // 2. Pipe-delimited
  else if (text.includes('|')) {
    parts = text.split('|');
  }
  // 3. Newline-delimited
  else if (text.includes('\n')) {
    parts = text.split('\n');
  }
  // 4. Bullet-delimited
  else if (/(?:^|\s)[•\-*~]\s+/.test(text)) {
    parts = text.split(/(?:^|\s)[•\-*~]\s+/);
  }
  // 5. Numbered markers (1. ... 2. ... or a. ... b. ...)
  else if (/(?:^|\s)(?:[a-zA-Z0-9]\.|\([a-zA-Z0-9]+\))\s+[A-Z]/.test(text)) {
    parts = text.split(/(?:^|\s)(?:[a-zA-Z0-9]\.|\([a-zA-Z0-9]+\))\s+/);
  }
  // 6. Sentence splits
  else {
    parts = text.split(/(?<!\be\.g)(?<!\bi\.e)(?<!\bRs)(?<!\bNo)(?<!\bDr)(?<!\bMr)(?<!\bMrs)\.\s+(?=[A-Z0-9])/);
  }

  const results: string[] = [];
  const excludedKeywords = new Set([
    'criteria',
    'eligibility',
    'eligibility criteria',
    'conditions',
    'condition',
    'note',
    'notes',
    'guidelines',
    'general'
  ]);

  for (const p of parts) {
    let cleaned = p.trim();
    // Strip leading bullets
    cleaned = cleaned.replace(/^[•\-*~—–>#\s]+/g, '').trim();
    // Strip leading list index like "1. ", "a) "
    cleaned = cleaned.replace(/^(?:\(?\d+[\.\)\:\-]\s*|\(?[a-zA-Z][\.\)]\s+)/g, '').trim();
    // Strip redundant leading prefixes
    cleaned = cleaned.replace(/^(?:key\s+)?(?:eligibility\s+)?criteria\s*:\s*/i, '').trim();
    cleaned = cleaned.replace(/[;,\.]+$/g, '').trim();

    if (cleaned.length > 5 && !excludedKeywords.has(cleaned.toLowerCase())) {
      results.push(cleaned);
    }
  }

  if (results.length === 0 && text.length > 5) {
    results.push(text);
  }

  return results;
}

/**
 * Detects category, badge label, and icon for an eligibility statement
 */
function categorizeCriterion(statement: string): {
  category: EligibilityItem['category'];
  categoryLabel: string;
  iconName: EligibilityItem['iconName'];
} {
  const lower = statement.toLowerCase();

  // Domicile / State / Resident
  if (
    lower.includes('resident') ||
    lower.includes('domicile') ||
    lower.includes('native') ||
    lower.includes('citizen of india') ||
    lower.includes('state of') ||
    lower.includes('inhabitant')
  ) {
    return {
      category: 'domicile',
      categoryLabel: 'Domicile & Residence',
      iconName: 'MapPin'
    };
  }

  // Age requirements
  if (
    lower.includes('age') ||
    lower.includes('years of age') ||
    lower.includes('aged between') ||
    lower.includes('older than') ||
    lower.includes('at least 18') ||
    lower.includes('maximum age') ||
    lower.includes('minimum age')
  ) {
    return {
      category: 'age',
      categoryLabel: 'Age Requirement',
      iconName: 'Calendar'
    };
  }

  // Income / BPL / Economic
  if (
    lower.includes('bpl') ||
    lower.includes('below poverty line') ||
    lower.includes('income') ||
    lower.includes('turnover') ||
    lower.includes('ration card') ||
    lower.includes('antyodaya') ||
    lower.includes('economic')
  ) {
    return {
      category: 'economic',
      categoryLabel: 'Income & Economic Status',
      iconName: 'IndianRupee'
    };
  }

  // Social category / Caste / Tribe
  if (
    lower.includes('scheduled caste') ||
    lower.includes('scheduled tribe') ||
    lower.includes('sc/st') ||
    lower.includes('sc ') ||
    lower.includes('st ') ||
    lower.includes('obc') ||
    lower.includes('minority') ||
    lower.includes('ews') ||
    lower.includes('caste')
  ) {
    return {
      category: 'social_caste',
      categoryLabel: 'Social Category',
      iconName: 'Users'
    };
  }

  // Agriculture / Farmer / Cultivator / Land
  if (
    lower.includes('farmer') ||
    lower.includes('agriculture') ||
    lower.includes('cultivat') ||
    lower.includes('hectare') ||
    lower.includes('acre') ||
    lower.includes('crop') ||
    lower.includes('landholder') ||
    lower.includes('cattle') ||
    lower.includes('livestock') ||
    lower.includes('fisher')
  ) {
    return {
      category: 'agriculture',
      categoryLabel: 'Land & Agriculture',
      iconName: 'Sprout'
    };
  }

  // Women / Gender
  if (
    lower.includes('woman') ||
    lower.includes('women') ||
    lower.includes('girl') ||
    lower.includes('female') ||
    lower.includes('widow') ||
    lower.includes('maternity') ||
    lower.includes('lactating') ||
    lower.includes('mother')
  ) {
    return {
      category: 'gender',
      categoryLabel: 'Gender / Women',
      iconName: 'UserCheck'
    };
  }

  // Education / Student
  if (
    lower.includes('student') ||
    lower.includes('school') ||
    lower.includes('college') ||
    lower.includes('matric') ||
    lower.includes('degree') ||
    lower.includes('study') ||
    lower.includes('enrolled') ||
    lower.includes('examination') ||
    lower.includes('hsc') ||
    lower.includes('sslc')
  ) {
    return {
      category: 'education',
      categoryLabel: 'Education & Training',
      iconName: 'GraduationCap'
    };
  }

  // Occupation / Worker / Business / Trade
  if (
    lower.includes('worker') ||
    lower.includes('construction') ||
    lower.includes('artisan') ||
    lower.includes('weaver') ||
    lower.includes('msme') ||
    lower.includes('enterprise') ||
    lower.includes('entrepreneur') ||
    lower.includes('unit') ||
    lower.includes('registered under')
  ) {
    return {
      category: 'occupation',
      categoryLabel: 'Occupation & Enterprise',
      iconName: 'Briefcase'
    };
  }

  return {
    category: 'general',
    categoryLabel: 'General Requirement',
    iconName: 'ShieldCheck'
  };
}

/**
 * Checks if user profile satisfies text condition automatically
 */
function evaluateTextAgainstProfile(text: string, profile: UserProfile): boolean | undefined {
  const lower = text.toLowerCase();

  // Domicile check
  if (profile.state) {
    if (lower.includes('resident of') || lower.includes('domicile of') || lower.includes('native of')) {
      if (lower.includes(profile.state.toLowerCase())) {
        return true;
      }
    }
  }

  // Farmer check
  if (profile.is_farmer !== undefined) {
    if (lower.includes('farmer') || lower.includes('cultivator') || lower.includes('agriculture')) {
      return profile.is_farmer;
    }
  }

  // Gender check
  if (profile.gender) {
    if (lower.includes('woman') || lower.includes('women') || lower.includes('female') || lower.includes('girl')) {
      return profile.gender === 'Female';
    }
  }

  // BPL check
  if (profile.is_bpl_card_holder !== undefined) {
    if (lower.includes('bpl') || lower.includes('below poverty line')) {
      return profile.is_bpl_card_holder;
    }
  }

  // Student check
  if (profile.is_student !== undefined) {
    if (lower.includes('student') || lower.includes('enrolled in school') || lower.includes('studying in')) {
      return profile.is_student;
    }
  }

  // Social category check
  if (profile.social_category) {
    if (lower.includes('scheduled tribe') || lower.includes('st category') || lower.includes('st community')) {
      return profile.social_category === 'ST';
    }
    if (lower.includes('scheduled caste') || lower.includes('sc category') || lower.includes('sc community')) {
      return profile.social_category === 'SC';
    }
    if (lower.includes('sc/st') || lower.includes('sc and st')) {
      return profile.social_category === 'SC' || profile.social_category === 'ST';
    }
    if (lower.includes('obc')) {
      return profile.social_category === 'OBC';
    }
  }

  // Age check
  if (profile.age !== undefined) {
    const ageRangeMatch = lower.match(/(?:between\s+)?(\d{1,2})\s*(?:and|to|-)\s*(\d{1,2})\s*years?/);
    if (ageRangeMatch) {
      const minAge = parseInt(ageRangeMatch[1], 10);
      const maxAge = parseInt(ageRangeMatch[2], 10);
      return profile.age >= minAge && profile.age <= maxAge;
    }

    const minAgeMatch = lower.match(/(?:above|minimum|at least|older than)\s*(\d{1,2})\s*years?/);
    if (minAgeMatch) {
      const minAge = parseInt(minAgeMatch[1], 10);
      return profile.age >= minAge;
    }
  }

  return undefined;
}

/**
 * Highlights key terms inside criteria descriptions
 */
function renderHighlightedCriterion(text: string) {
  // Matches age expressions, Indian currency, specific categories, or states
  const pattern = /(\b\d{1,2}\s*(?:to|-)\s*\d{1,2}\s*years?|\b(?:above|at least)\s*\d{1,2}\s*years?|(?:₹|Rs\.?)\s*[\d,]+(?:\.\d+)?(?:\s*(?:lakhs?|crores?))?|\b(?:Below Poverty Line|BPL|SC\/ST|Scheduled Caste|Scheduled Tribe|OBC|EWS)\b)/gi;

  const parts = text.split(pattern);
  if (parts.length <= 1) {
    return text;
  }

  return parts.map((part, i) => {
    if (!part) return null;
    const isToken = pattern.test(part);
    pattern.lastIndex = 0;

    if (isToken) {
      return (
        <span
          key={i}
          className="font-bold text-indigo-950 bg-indigo-50 px-1 py-0.5 rounded text-xs border border-indigo-200 inline-block my-0.5"
        >
          {part}
        </span>
      );
    }
    return <span key={i}>{part}</span>;
  });
}

function renderCategoryIcon(iconName: EligibilityItem['iconName'], className = 'w-4 h-4') {
  switch (iconName) {
    case 'MapPin':
      return <MapPin className={className} />;
    case 'Calendar':
      return <Calendar className={className} />;
    case 'IndianRupee':
      return <IndianRupee className={className} />;
    case 'Users':
      return <Users className={className} />;
    case 'Sprout':
      return <Sprout className={className} />;
    case 'UserCheck':
      return <UserCheck className={className} />;
    case 'GraduationCap':
      return <GraduationCap className={className} />;
    case 'Briefcase':
      return <Briefcase className={className} />;
    default:
      return <ShieldCheck className={className} />;
  }
}

export const EligibilityChecklist: React.FC<EligibilityChecklistProps> = ({
  scheme,
  userProfile,
  language = 'en',
  className = ''
}) => {
  const t = UI_STRINGS[language];

  // 1. Build unified criteria list from structured rules or raw eligibility text
  const criteriaItems: EligibilityItem[] = useMemo(() => {
    // If structured rules exist on the scheme object
    if (scheme.rules && scheme.rules.length > 0) {
      return scheme.rules.map((rule, idx) => {
        const desc = rule.label?.[language] || rule.label?.en || rule.description?.[language] || rule.description?.en || `Condition on ${rule.field_name}`;
        const { category, categoryLabel, iconName } = categorizeCriterion(desc);

        let profileSat: boolean | undefined = undefined;
        if (userProfile) {
          const evalRes = evaluateSingleRule(rule, userProfile);
          if (!evalRes.is_missing_info) {
            profileSat = evalRes.satisfied;
          }
        }

        return {
          id: rule.rule_id || `rule-${idx}`,
          category,
          categoryLabel,
          iconName,
          text: desc,
          isMandatory: rule.is_mandatory !== false,
          rule,
          profileSatisfied: profileSat
        };
      });
    }

    // Otherwise, parse raw eligibility text
    const rawStatements = parseCriteriaStatements(scheme.eligibility);
    return rawStatements.map((stmt, idx) => {
      const { category, categoryLabel, iconName } = categorizeCriterion(stmt);
      const profileSat = userProfile ? evaluateTextAgainstProfile(stmt, userProfile) : undefined;

      const isMandatory = !(
        stmt.toLowerCase().includes('optional') ||
        stmt.toLowerCase().includes('preferred') ||
        stmt.toLowerCase().includes('if applicable')
      );

      return {
        id: `crit-${idx}-${stmt.slice(0, 15).replace(/\W+/g, '')}`,
        category,
        categoryLabel,
        iconName,
        text: stmt,
        isMandatory,
        profileSatisfied: profileSat
      };
    });
  }, [scheme, userProfile, language]);

  // 2. State to track user's checked requirements
  const [checkedMap, setCheckedMap] = useState<Record<string, boolean>>({});

  // Initialize checked items from profile auto-satisfaction or default
  useEffect(() => {
    const initialChecked: Record<string, boolean> = {};
    criteriaItems.forEach((item) => {
      if (item.profileSatisfied === true) {
        initialChecked[item.id] = true;
      }
    });
    setCheckedMap(initialChecked);
  }, [criteriaItems]);

  const toggleCheck = (id: string) => {
    setCheckedMap((prev) => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  const handleSelectAll = () => {
    const allChecked: Record<string, boolean> = {};
    criteriaItems.forEach((item) => {
      allChecked[item.id] = true;
    });
    setCheckedMap(allChecked);
  };

  const handleReset = () => {
    setCheckedMap({});
  };

  const totalCount = criteriaItems.length;
  const checkedCount = criteriaItems.filter((i) => checkedMap[i.id]).length;
  const isAllChecked = totalCount > 0 && checkedCount === totalCount;
  const progressPercent = totalCount > 0 ? Math.round((checkedCount / totalCount) * 100) : 0;

  // 3. Parse exclusions if present on scheme
  const exclusionsList = useMemo(() => {
    if (!scheme.exclusions) return [];
    return parseCriteriaStatements(scheme.exclusions);
  }, [scheme.exclusions]);

  if (criteriaItems.length === 0) {
    return (
      <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-600 flex items-center gap-2">
        <HelpCircle className="w-4 h-4 text-slate-400 flex-shrink-0" />
        <span>General public eligibility criteria apply as per official department notifications.</span>
      </div>
    );
  }

  return (
    <div className={`space-y-3 ${className}`}>
      {/* Interactive Verification Header & Progress Meter */}
      <div className="bg-slate-50 border border-slate-200/90 rounded-xl p-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2.5 mb-2.5">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-lg bg-indigo-100 text-indigo-700 flex items-center justify-center">
              <ShieldCheck className="w-3.5 h-3.5" />
            </span>
            <div>
              <span className="text-xs font-bold text-slate-900 block leading-tight">
                Self-Verification Checklist
              </span>
              <span className="text-[11px] text-slate-500">
                Check each requirement you meet to verify your eligibility
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <button
              type="button"
              onClick={handleSelectAll}
              className="inline-flex items-center gap-1 font-semibold text-indigo-700 hover:text-indigo-900 bg-indigo-50 hover:bg-indigo-100 px-2.5 py-1 rounded-md transition-colors border border-indigo-200/70 cursor-pointer text-[11px]"
            >
              <Check className="w-3 h-3" />
              Check All
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1 font-medium text-slate-600 hover:text-slate-800 bg-white hover:bg-slate-100 px-2.5 py-1 rounded-md transition-colors border border-slate-200 cursor-pointer text-[11px]"
            >
              <RotateCcw className="w-3 h-3" />
              Reset
            </button>
          </div>
        </div>

        {/* Progress Bar & Status Text */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs font-semibold">
            <span className="text-slate-700">
              Verified {checkedCount} of {totalCount} requirement{totalCount > 1 ? 's' : ''}
            </span>
            <span
              className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                isAllChecked
                  ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                  : checkedCount > 0
                  ? 'bg-indigo-100 text-indigo-800'
                  : 'bg-slate-200 text-slate-700'
              }`}
            >
              {progressPercent}% Complete
            </span>
          </div>
          <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
            <div
              className={`h-2 rounded-full transition-all duration-300 ${
                isAllChecked ? 'bg-emerald-600' : 'bg-indigo-600'
              }`}
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        {/* All Met Banner */}
        {isAllChecked && (
          <div className="mt-2.5 p-2 bg-emerald-100/70 border border-emerald-300 rounded-lg flex items-center gap-2 text-xs font-semibold text-emerald-900">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
            <span>You have checked all criteria! You appear to satisfy the requirements to apply.</span>
          </div>
        )}
      </div>

      {/* Organized Requirements List with Checkboxes and Requirement Icons */}
      <div className="space-y-2">
        {criteriaItems.map((item, index) => {
          const isChecked = Boolean(checkedMap[item.id]);

          return (
            <div
              key={item.id}
              onClick={() => toggleCheck(item.id)}
              className={`p-3 rounded-xl border transition-all cursor-pointer flex items-start gap-3 select-none ${
                isChecked
                  ? 'bg-emerald-50/70 border-emerald-300 shadow-2xs'
                  : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50/60'
              }`}
            >
              {/* Interactive Checkbox Control */}
              <button
                type="button"
                aria-checked={isChecked}
                role="checkbox"
                aria-label={`Mark condition ${index + 1} as satisfied`}
                onClick={(e) => {
                  e.stopPropagation();
                  toggleCheck(item.id);
                }}
                className={`w-5 h-5 rounded-md flex items-center justify-center mt-0.5 flex-shrink-0 transition-colors cursor-pointer border ${
                  isChecked
                    ? 'bg-emerald-600 border-emerald-600 text-white'
                    : 'bg-white border-slate-300 text-transparent hover:border-indigo-500'
                }`}
              >
                {isChecked ? (
                  <CheckSquare className="w-4 h-4 text-white" />
                ) : (
                  <Square className="w-4 h-4 text-slate-300" />
                )}
              </button>

              {/* Requirement Details */}
              <div className="flex-1 min-w-0">
                {/* Category & Qualification Tags */}
                <div className="flex flex-wrap items-center gap-1.5 mb-1">
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded-md border border-slate-200">
                    {renderCategoryIcon(item.iconName, 'w-3 h-3 text-indigo-600')}
                    {item.categoryLabel}
                  </span>

                  {item.isMandatory ? (
                    <span className="text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200 px-1.5 py-0.2 rounded">
                      Mandatory
                    </span>
                  ) : (
                    <span className="text-[10px] font-medium bg-slate-100 text-slate-600 px-1.5 py-0.2 rounded">
                      General Condition
                    </span>
                  )}

                  {/* Profile match indicator if applicable */}
                  {item.profileSatisfied === true && (
                    <span className="text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300 px-1.5 py-0.2 rounded inline-flex items-center gap-0.5">
                      <CheckCircle2 className="w-2.5 h-2.5 text-emerald-600" />
                      Profile Matched
                    </span>
                  )}
                  {item.profileSatisfied === false && (
                    <span className="text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-300 px-1.5 py-0.2 rounded inline-flex items-center gap-0.5">
                      <AlertCircle className="w-2.5 h-2.5 text-amber-600" />
                      Verify Profile
                    </span>
                  )}
                </div>

                {/* Criterion Statement */}
                <p className={`text-xs sm:text-sm leading-relaxed ${isChecked ? 'text-slate-900 font-medium' : 'text-slate-700'}`}>
                  {renderHighlightedCriterion(item.text)}
                </p>

                {/* Additional technical rule metadata if present */}
                {item.rule && (
                  <p className="text-[11px] text-slate-500 mt-1 flex items-center gap-1 font-mono">
                    <span className="bg-slate-100 px-1 py-0.5 rounded border border-slate-200">
                      {item.rule.field_name} {item.rule.operator.toLowerCase()} {String(item.rule.expected_value)}
                    </span>
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Disqualifications & Exclusions Section if available */}
      {exclusionsList.length > 0 && (
        <div className="mt-4 p-3.5 bg-rose-50/70 border border-rose-200 rounded-xl">
          <div className="flex items-center gap-2 mb-2">
            <XCircle className="w-4 h-4 text-rose-600 flex-shrink-0" />
            <h4 className="text-xs font-bold text-rose-900 uppercase tracking-wide">
              Disqualifications & Ineligible Categories
            </h4>
          </div>
          <ul className="space-y-1.5">
            {exclusionsList.map((ex, idx) => (
              <li key={idx} className="text-xs text-rose-800 flex items-start gap-2 leading-relaxed">
                <span className="w-1.5 h-1.5 rounded-full bg-rose-500 mt-1.5 flex-shrink-0" />
                <span>{ex}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};
