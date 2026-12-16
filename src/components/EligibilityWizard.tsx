import React, { useState } from 'react';
import { 
  Sparkles, 
  CheckCircle2, 
  ArrowRight, 
  ArrowLeft, 
  HelpCircle, 
  AlertCircle,
  User,
  Briefcase,
  MapPin,
  IndianRupee,
  GraduationCap,
  Users,
  ShieldAlert,
  RotateCcw
} from 'lucide-react';
import { UserProfile, Scheme, Language, SchemeEligibilityResult } from '../types';
import { rankSchemesForProfile } from '../utils/eligibilityEngine';
import { SchemeCard } from './SchemeCard';
import { UI_STRINGS } from '../utils/translations';

interface EligibilityWizardProps {
  schemes: Scheme[];
  language: Language;
  onSelectScheme: (scheme: Scheme) => void;
  savedSchemeIds: string[];
  onToggleSave: (id: string) => void;
  comparedSchemes: Scheme[];
  onToggleCompare: (scheme: Scheme) => void;
  userProfile: UserProfile;
  setUserProfile: React.Dispatch<React.SetStateAction<UserProfile>>;
}

export const EligibilityWizard: React.FC<EligibilityWizardProps> = ({
  schemes,
  language,
  onSelectScheme,
  savedSchemeIds,
  onToggleSave,
  comparedSchemes,
  onToggleCompare,
  userProfile,
  setUserProfile
}) => {
  const [currentStep, setCurrentStep] = useState(1);
  const [evaluatedResults, setEvaluatedResults] = useState<SchemeEligibilityResult[] | null>(null);
  const t = UI_STRINGS[language];

  const totalSteps = 4;

  const handleFieldChange = (field: keyof UserProfile, value: unknown) => {
    setUserProfile((prev: UserProfile) => ({
      ...prev,
      [field]: value
    }));
  };

  const handleRunEvaluation = () => {
    const results = rankSchemesForProfile(schemes, userProfile);
    setEvaluatedResults(results);
  };

  const handleReset = () => {
    setUserProfile({
      age: 28,
      state: 'Telangana',
      occupation: 'Farmer',
      annual_income: 180000,
      gender: 'Male',
      social_category: 'OBC',
      is_bpl_card_holder: true,
      is_farmer: true,
      land_ownership_acres: 2.5
    });
    setEvaluatedResults(null);
    setCurrentStep(1);
  };

  return (
    <div className="max-w-5xl mx-auto px-3 sm:px-4 py-6 sm:py-8">
      {/* Wizard Header Banner */}
      <div className="bg-gradient-to-r from-indigo-900 via-slate-900 to-slate-900 rounded-2xl p-5 sm:p-8 text-white shadow-lg border border-indigo-800/40 mb-6 sm:mb-8">
        <div className="flex items-center gap-2.5 text-emerald-400 font-semibold text-xs tracking-wider uppercase mb-2">
          <Sparkles className="w-4 h-4 shrink-0" />
          <span>Rule-Based Eligibility Evaluation Engine</span>
        </div>
        <h1 className="text-xl sm:text-3xl font-extrabold tracking-tight">
          Find Government Schemes You Qualify For
        </h1>
        <p className="text-slate-300 text-xs sm:text-sm mt-2 max-w-2xl leading-relaxed">
          Provide your basic demographic details below. Our deterministic logic evaluates thousands of structured scheme eligibility conditions without probabilistic AI guesses.
        </p>

        {/* Multi-Step Stepper Tabs */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-5 sm:mt-6 pt-5 sm:pt-6 border-t border-slate-800">
          {[
            { step: 1, label: 'Demographics', desc: 'Age, State & Gender' },
            { step: 2, label: 'Economic', desc: 'Income & Land Details' },
            { step: 3, label: 'Occupation', desc: 'Work & Education' },
            { step: 4, label: 'Special Group', desc: 'BPL, Family & Caste' }
          ].map((s) => (
            <button
              key={s.step}
              onClick={() => setCurrentStep(s.step)}
              className={`text-left p-2.5 rounded-lg transition-colors border ${
                currentStep === s.step
                  ? 'bg-indigo-600/30 border-indigo-500 text-white'
                  : currentStep > s.step
                  ? 'bg-emerald-950/20 border-emerald-800/60 text-emerald-300'
                  : 'bg-slate-800/40 border-slate-800 text-slate-400'
              }`}
            >
              <span className="text-[10px] font-bold block uppercase tracking-wider">
                Step 0{s.step}
              </span>
              <span className="text-xs font-semibold block truncate text-slate-200">
                {s.label}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Main Questionnaire Card */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 sm:p-8">
        {/* Step 1: Demographics */}
        {currentStep === 1 && (
          <div className="space-y-6 animate-fadeIn">
            <div className="border-b border-slate-100 pb-4">
              <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <MapPin className="w-5 h-5 text-indigo-600" />
                Demographic Profile & Residence
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                State domicile determines access to state-specific welfare initiatives.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {/* Age */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1.5">
                  Applicant Age (Years) *
                </label>
                <input
                  type="number"
                  min="1"
                  max="120"
                  value={userProfile.age || ''}
                  onChange={(e) => handleFieldChange('age', parseInt(e.target.value) || undefined)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm font-semibold focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                  placeholder="e.g. 28"
                />
                <span className="text-[11px] text-slate-400 mt-1 block">
                  Applicable for age-restricted scholarships, pensions, and loan criteria.
                </span>
              </div>

              {/* State */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1.5">
                  State of Permanent Residence *
                </label>
                <select
                  value={userProfile.state || 'Telangana'}
                  onChange={(e) => handleFieldChange('state', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm font-semibold bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                >
                  <option value="Telangana">Telangana</option>
                  <option value="Andhra Pradesh">Andhra Pradesh</option>
                  <option value="Maharashtra">Maharashtra</option>
                  <option value="Karnataka">Karnataka</option>
                  <option value="Tamil Nadu">Tamil Nadu</option>
                  <option value="Uttar Pradesh">Uttar Pradesh</option>
                  <option value="Bihar">Bihar</option>
                  <option value="Madhya Pradesh">Madhya Pradesh</option>
                  <option value="Rajasthan">Rajasthan</option>
                  <option value="All India">Other / Central</option>
                </select>
              </div>

              {/* Gender */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1.5">
                  Gender *
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {['Male', 'Female', 'Other'].map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => handleFieldChange('gender', g)}
                      className={`py-2 px-3 text-xs font-semibold rounded-lg border transition-colors ${
                        userProfile.gender === g
                          ? 'bg-indigo-600 text-white border-indigo-600'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </div>

              {/* Social Category / Caste Group */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1.5">
                  Social Category / Caste Group *
                </label>
                <select
                  value={userProfile.social_category || 'OBC'}
                  onChange={(e) => handleFieldChange('social_category', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm font-semibold bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                >
                  <option value="General">General / Open Category</option>
                  <option value="OBC">OBC (Other Backward Classes)</option>
                  <option value="SC">SC (Scheduled Caste)</option>
                  <option value="ST">ST (Scheduled Tribe)</option>
                  <option value="EWS">EWS (Economically Weaker Section)</option>
                  <option value="Minority">Minority Community</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {/* Step 2: Economic & Land Holding */}
        {currentStep === 2 && (
          <div className="space-y-6 animate-fadeIn">
            <div className="border-b border-slate-100 pb-4">
              <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <IndianRupee className="w-5 h-5 text-indigo-600" />
                Economic & Household Profile
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Income caps determine eligibility for subsidized welfare and food assistance.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {/* Annual Income */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1.5">
                  Annual Family Income (₹ INR) *
                </label>
                <input
                  type="number"
                  min="0"
                  step="5000"
                  value={userProfile.annual_income || ''}
                  onChange={(e) => handleFieldChange('annual_income', parseInt(e.target.value) || 0)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm font-semibold focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                  placeholder="e.g. 180000"
                />
                <span className="text-[11px] text-slate-400 mt-1 block">
                  As certified on Tahsildar / Revenue Income Certificate.
                </span>
              </div>

              {/* BPL / Ration Card Status */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1.5">
                  Possesses BPL / White Food Security Ration Card? *
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => handleFieldChange('is_bpl_card_holder', true)}
                    className={`py-2 px-3 text-xs font-semibold rounded-lg border transition-colors ${
                      userProfile.is_bpl_card_holder === true
                        ? 'bg-emerald-600 text-white border-emerald-600'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    Yes, White / BPL Card
                  </button>
                  <button
                    type="button"
                    onClick={() => handleFieldChange('is_bpl_card_holder', false)}
                    className={`py-2 px-3 text-xs font-semibold rounded-lg border transition-colors ${
                      userProfile.is_bpl_card_holder === false
                        ? 'bg-indigo-600 text-white border-indigo-600'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    No / Non-BPL Card
                  </button>
                </div>
              </div>

              {/* Agricultural Land Ownership */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1.5">
                  Are you an Agricultural Landholder / Farmer?
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => handleFieldChange('is_farmer', true)}
                    className={`py-2 px-3 text-xs font-semibold rounded-lg border transition-colors ${
                      userProfile.is_farmer === true
                        ? 'bg-emerald-600 text-white border-emerald-600'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    Yes, Landholder Farmer
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      handleFieldChange('is_farmer', false);
                      handleFieldChange('land_ownership_acres', 0);
                    }}
                    className={`py-2 px-3 text-xs font-semibold rounded-lg border transition-colors ${
                      userProfile.is_farmer === false
                        ? 'bg-slate-700 text-white border-slate-700'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    No / Non-Farmer
                  </button>
                </div>
              </div>

              {/* Acres Owned */}
              {userProfile.is_farmer && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1.5">
                    Total Cultivable Land Holding (Acres)
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    min="0"
                    value={userProfile.land_ownership_acres || ''}
                    onChange={(e) => handleFieldChange('land_ownership_acres', parseFloat(e.target.value) || 0)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm font-semibold focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                    placeholder="e.g. 2.5"
                  />
                  <span className="text-[11px] text-slate-400 mt-1 block">
                    Small and marginal farmer schemes apply to holdings under 5 acres.
                  </span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Step 3: Occupation & Education */}
        {currentStep === 3 && (
          <div className="space-y-6 animate-fadeIn">
            <div className="border-b border-slate-100 pb-4">
              <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <Briefcase className="w-5 h-5 text-indigo-600" />
                Occupation & Educational Background
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Schemes often target specific worker segments, artisans, and students.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {/* Primary Occupation */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1.5">
                  Primary Occupation *
                </label>
                <select
                  value={userProfile.occupation || 'Farmer'}
                  onChange={(e) => handleFieldChange('occupation', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm font-semibold bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                >
                  <option value="Farmer">Farmer / Agriculture Worker</option>
                  <option value="Student">Student (Enrolled in College/School)</option>
                  <option value="Self Employed / Artisan">Artisan / Traditional Craftsman / Self Employed</option>
                  <option value="Daily Wage Worker">Daily Wage / Construction Laborer</option>
                  <option value="Unemployed">Unemployed Youth</option>
                  <option value="Private Employee">Private Sector Employee</option>
                  <option value="Senior Citizen">Senior Citizen / Retired</option>
                  <option value="Other">Other Category</option>
                </select>
              </div>

              {/* Highest Educational Qualification */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1.5">
                  Highest Educational Qualification
                </label>
                <select
                  value={userProfile.education || '12th Pass'}
                  onChange={(e) => handleFieldChange('education', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm font-semibold bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                >
                  <option value="Below 10th">Below 10th Standard</option>
                  <option value="10th Pass">10th Pass (SSC / Matric)</option>
                  <option value="12th Pass">12th Pass (Intermediate / HSC)</option>
                  <option value="Diploma">Polytechnic / Diploma</option>
                  <option value="Undergraduate">Undergraduate Degree (B.Tech, B.Sc, B.A)</option>
                  <option value="Postgraduate">Postgraduate Degree (M.Tech, M.Sc, MBA)</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {/* Step 4: Special Beneficiary Conditions */}
        {currentStep === 4 && (
          <div className="space-y-6 animate-fadeIn">
            <div className="border-b border-slate-100 pb-4">
              <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <Users className="w-5 h-5 text-indigo-600" />
                Special Beneficiary Details
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Targeted assistance for disabled persons, girl children, and widows.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {/* Disability Status */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1.5">
                  Person with Benchmark Disability (PwD)?
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => handleFieldChange('is_disabled', true)}
                    className={`py-2 px-3 text-xs font-semibold rounded-lg border transition-colors ${
                      userProfile.is_disabled === true
                        ? 'bg-indigo-600 text-white border-indigo-600'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    Yes (Has SADAREM / UDID)
                  </button>
                  <button
                    type="button"
                    onClick={() => handleFieldChange('is_disabled', false)}
                    className={`py-2 px-3 text-xs font-semibold rounded-lg border transition-colors ${
                      userProfile.is_disabled === false
                        ? 'bg-slate-700 text-white border-slate-700'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    No Disability
                  </button>
                </div>
              </div>

              {/* Girl Child in Household */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1.5">
                  Has Girl Child below 10 years in family?
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => handleFieldChange('has_girl_child', true)}
                    className={`py-2 px-3 text-xs font-semibold rounded-lg border transition-colors ${
                      userProfile.has_girl_child === true
                        ? 'bg-indigo-600 text-white border-indigo-600'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    Yes (Eligible for Sukanya)
                  </button>
                  <button
                    type="button"
                    onClick={() => handleFieldChange('has_girl_child', false)}
                    className={`py-2 px-3 text-xs font-semibold rounded-lg border transition-colors ${
                      userProfile.has_girl_child === false
                        ? 'bg-slate-700 text-white border-slate-700'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    No
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Wizard Controls Navigation Footer */}
        <div className="mt-8 pt-6 border-t border-slate-100 flex flex-col-reverse sm:flex-row sm:flex-wrap items-stretch sm:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center justify-between sm:justify-start gap-2">
            {currentStep > 1 && (
              <button
                type="button"
                onClick={() => setCurrentStep(currentStep - 1)}
                className="px-4 py-2.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg flex items-center gap-1.5 transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Previous Step</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleReset}
              className="px-3 py-2 text-xs font-medium text-slate-500 hover:text-slate-700 flex items-center gap-1"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset to Defaults</span>
            </button>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            {currentStep < totalSteps ? (
              <button
                type="button"
                onClick={() => setCurrentStep(currentStep + 1)}
                className="w-full sm:w-auto justify-center px-5 py-2.5 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg flex items-center gap-1.5 transition-colors shadow-sm"
              >
                <span>Continue</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleRunEvaluation}
                className="w-full sm:w-auto justify-center px-6 py-2.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg flex items-center gap-2 transition-colors shadow-md"
              >
                <Sparkles className="w-4 h-4" />
                <span>Run Eligibility Match Now</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Results View */}
      {evaluatedResults && (
        <div className="mt-12 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200 pb-4">
            <div>
              <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                Your Eligibility Match Results ({evaluatedResults.length} Schemes Analyzed)
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Schemes ranked by structured rule compliance. Green indicates all mandatory conditions are fulfilled.
              </p>
            </div>
            <span className="text-xs font-semibold bg-emerald-100 text-emerald-800 px-3 py-1 rounded-full border border-emerald-300">
              {evaluatedResults.filter(r => r.is_eligible).length} Schemes Fully Eligible
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {evaluatedResults.map((result) => (
              <SchemeCard
                key={result.scheme.scheme_id}
                scheme={result.scheme}
                language={language}
                onSelect={onSelectScheme}
                isSaved={savedSchemeIds.includes(result.scheme.scheme_id)}
                onToggleSave={onToggleSave}
                isCompared={comparedSchemes.some(s => s.scheme_id === result.scheme.scheme_id)}
                onToggleCompare={onToggleCompare}
                eligibilityResult={result}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
