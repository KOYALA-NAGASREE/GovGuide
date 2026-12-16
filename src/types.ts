/**
 * GovGuide - Core Domain Types and Data Contracts
 * Defines entities for Schemes, Criteria Rules, User Profiles, Documents, and Evaluations.
 */

export type Language = 
  | 'en' // English
  | 'hi' // Hindi (हिन्दी)
  | 'te' // Telugu (తెలుగు)
  | 'ta' // Tamil (தமிழ்)
  | 'bn' // Bengali (বাংলা)
  | 'mr' // Marathi (मराठी)
  | 'gu' // Gujarati (ગુજરાતી)
  | 'kn' // Kannada (ಕನ್ನಡ)
  | 'ml' // Malayalam (മലയാളം)
  | 'or' // Odia (ଓଡ଼ିଆ)
  | 'pa' // Punjabi (ਪੰਜਾਬੀ)
  | 'as' // Assamese (অসমীয়া)
  | 'ur' // Urdu (اردو)
  | 'sa' // Sanskrit (संस्कृतम्)
  | 'mai' // Maithili (मैथिली)
  | 'sat' // Santali (ᱥᱟᱱᱛᱟᱲᱤ)
  | 'ks' // Kashmiri (कॉशुर)
  | 'ne' // Nepali (नेपाली)
  | 'kok' // Konkani (कोंकणी)
  | 'sd' // Sindhi (सिन्धी / سنڌي)
  | 'doi' // Dogri (डोगरी)
  | 'mni' // Manipuri (মৈতৈলোন্)
  | 'brx'; // Bodo (बड़ो)

export interface LanguageMeta {
  code: Language;
  name: string;
  nativeName: string;
  script: string;
  bcp47: string;
}

export type GovernmentLevel = 'Central' | 'State' | 'State/UT';

export type ApplicationMode = 'Online' | 'Offline' | 'CSC / Meeseva' | 'Hybrid';

export type SchemeStatus = 'Active' | 'Discontinued' | 'Seasonal' | 'Draft';

export interface SchemeFAQ {
  faq_number?: number;
  question: string;
  answer: string;
  scheme_slug?: string;
  scheme_name?: string;
}

export type RuleOperator = 
  | 'EQUALS' 
  | 'NOT_EQUALS' 
  | 'GREATER_THAN' 
  | 'LESS_THAN' 
  | 'GREATER_EQUAL' 
  | 'LESS_EQUAL' 
  | 'IN' 
  | 'NOT_IN'
  | 'IN_LIST'
  | 'NOT_IN_LIST'
  | 'CONTAINS';

export interface LocalizedString {
  en: string;
  te?: string;
  hi?: string;
  ta?: string;
  bn?: string;
  mr?: string;
  gu?: string;
  kn?: string;
  ml?: string;
  or?: string;
  pa?: string;
  as?: string;
  ur?: string;
  sa?: string;
  mai?: string;
  sat?: string;
  ks?: string;
  ne?: string;
  kok?: string;
  sd?: string;
  doi?: string;
  mni?: string;
  brx?: string;
  [key: string]: string | undefined;
}

export interface SchemeDocument {
  document_id: string;
  scheme_id: string;
  document_name: LocalizedString;
  description: LocalizedString;
  is_mandatory: boolean;
}

export interface EligibilityRule {
  rule_id: string;
  scheme_id: string;
  field_name: keyof UserProfile;
  operator: RuleOperator;
  expected_value: unknown;
  logical_group?: number; // For grouping OR / AND conditions
  is_mandatory: boolean;
  label?: LocalizedString;
  description?: LocalizedString;
  failure_reason?: LocalizedString;
}

export interface OfficialSource {
  source_id: string;
  scheme_id: string;
  source_url: string;
  source_type: 'Official Gazette' | 'Ministry Portal' | 'Government Order' | 'Press Release' | 'MyScheme Portal';
  verified_by: string;
  verification_status: 'Verified' | 'Pending Verification' | 'Outdated';
  verified_at: string;
}

export interface SchemeTranslation {
  scheme_name: string;
  short_name?: string;
  description: string;
  benefits: string;
  application_procedure?: string;
  ministry?: string;
}

export interface Scheme {
  // MyScheme India Dataset Fields (from uploaded schemes.csv)
  slug: string;
  scheme_name: string;
  short_title: string;
  level: GovernmentLevel;
  state: string; // "All India" or specific state like "Telangana", "Andhra Pradesh", "Gujarat", etc.
  ministry: string;
  department: string;
  beneficiary_type?: string; // Individual, Family, Community, etc.
  target_beneficiaries?: string;
  benefit_type?: string; // Cash, In Kind, Composite, Subsidy, etc.
  categories: string;
  sub_categories?: string;
  tags: string[];
  brief_description: string;
  detailed_description?: string;
  benefits: string;
  eligibility: string;
  exclusions?: string;
  application_mode: ApplicationMode;
  application_process?: string;
  documents_required?: string | string[];
  references?: string;
  scheme_open_date?: string;
  scheme_close_date?: string;
  application_deadline?: string;
  dbt_scheme?: boolean;
  faq_count?: number;
  source_url: string;
  faqs?: SchemeFAQ[];

  // Core App Compatibility Fields
  scheme_id: string; // Alias or matching slug
  short_name: string; // Alias of short_title
  description: string; // Alias of brief_description
  government_level: GovernmentLevel;
  category_id: string;
  financial_benefit_amount?: number;
  application_url: string;
  official_source_url: string;
  helpline: string;
  status: SchemeStatus;
  last_verified_at: string;
  verified_by: string;
  created_at: string;
  updated_at: string;
  rules?: EligibilityRule[];
  documents?: SchemeDocument[];
  sources?: OfficialSource[];
  translations?: Partial<Record<Language, SchemeTranslation>>;
}

export interface Category {
  category_id: string;
  category_name: LocalizedString;
  description: LocalizedString;
  icon: string;
  color: string;
}

export interface UserProfile {
  age?: number;
  gender?: 'Male' | 'Female' | 'Other';
  state?: string;
  annual_income?: number;
  social_category?: 'General' | 'OBC' | 'SC' | 'ST' | 'EWS' | 'Minority';
  occupation?: string;
  education?: string;
  is_farmer?: boolean;
  land_ownership_acres?: number;
  is_bpl_card_holder?: boolean;
  is_disabled?: boolean;
  has_girl_child?: boolean;
  is_student?: boolean;
  is_unemployed?: boolean;
}

export interface RuleEvaluationDetail {
  rule: EligibilityRule;
  passed?: boolean;
  satisfied?: boolean;
  is_missing_info?: boolean;
  user_value: unknown;
  expected_value?: unknown;
  message: string;
}

export interface SchemeEligibilityResult {
  scheme: Scheme;
  is_eligible: boolean;
  matching_score: number; // 0 to 100%
  satisfied_rules: RuleEvaluationDetail[];
  unsatisfied_rules: RuleEvaluationDetail[];
  missing_info_rules?: RuleEvaluationDetail[];
  verdict_summary: string;
  recommendation_rank?: number;
}

export interface UserAccount {
  user_id: string;
  name: string;
  email: string;
  role: 'citizen' | 'admin';
  preferred_language: Language;
  created_at: string;
}

export interface FeedbackReport {
  feedback_id: string;
  scheme_id: string;
  scheme_name: string;
  feedback_type: 'Incorrect Information' | 'Broken Application Link' | 'Outdated Scheme' | 'Missing Translation' | 'Eligibility Error' | 'Other';
  description: string;
  user_email?: string;
  status: 'Pending Review' | 'Verified' | 'Resolved' | 'Rejected';
  created_at: string;
}

export interface VerificationHistory {
  verification_id: string;
  scheme_id: string;
  scheme_name: string;
  field_changed: string;
  old_value: string;
  new_value: string;
  changed_by: string;
  reason: string;
  changed_at: string;
}
