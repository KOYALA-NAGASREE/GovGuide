import { Scheme } from '../types';

/**
 * Official Ministry & State Government Direct Application Portals
 * Maps schemes and keywords to authentic nodal government portals (.gov.in / .nic.in).
 * Prevents redirection to third-party or generic discovery aggregators (e.g., myscheme.gov.in)
 * when a citizen clicks "Apply on Official Portal" or "Official Verification Source".
 */

// Well-known central and state scheme official application portals
const OFFICIAL_PORTAL_REGISTRY: Record<string, { applyUrl: string; sourceUrl: string; references: string }> = {
  // Agriculture
  'pm-kisan-samman-nidhi': {
    applyUrl: 'https://pmkisan.gov.in',
    sourceUrl: 'https://pmkisan.gov.in',
    references: 'https://pmkisan.gov.in/Documents_New/RevisedGuidelines.pdf'
  },
  'pm-kisan-2024': {
    applyUrl: 'https://pmkisan.gov.in',
    sourceUrl: 'https://pmkisan.gov.in',
    references: 'https://pmkisan.gov.in/Documents_New/RevisedGuidelines.pdf'
  },
  'pm-fasal-bima-yojana': {
    applyUrl: 'https://pmfby.gov.in',
    sourceUrl: 'https://pmfby.gov.in',
    references: 'https://pmfby.gov.in/pdf/Revised_Operational_Guidelines.pdf'
  },
  'kisan-credit-card': {
    applyUrl: 'https://pmkisan.gov.in/KCC.aspx',
    sourceUrl: 'https://agricoop.gov.in',
    references: 'https://www.rbi.org.in/Scripts/NotificationUser.aspx?Id=11488'
  },
  'soil-health-card': {
    applyUrl: 'https://soilhealth.dac.gov.in',
    sourceUrl: 'https://soilhealth.dac.gov.in',
    references: 'https://soilhealth.dac.gov.in/PublicReports/Guidelines'
  },

  // Healthcare
  'ayushman-bharat-pmjay': {
    applyUrl: 'https://beneficiary.nha.gov.in',
    sourceUrl: 'https://pmjay.gov.in',
    references: 'https://nha.gov.in/PM-JAY-Guidelines'
  },
  'pm-jay-2024': {
    applyUrl: 'https://beneficiary.nha.gov.in',
    sourceUrl: 'https://pmjay.gov.in',
    references: 'https://nha.gov.in/PM-JAY-Guidelines'
  },
  'pradhan-mantri-matru-vandana-yojana': {
    applyUrl: 'https://pmmvy.wcd.gov.in',
    sourceUrl: 'https://wcd.nic.in/schemes/pradhan-mantri-matru-vandana-yojana',
    references: 'https://wcd.nic.in/sites/default/files/PMMVY_Scheme_Guidelines.pdf'
  },
  'janani-suraksha-yojana': {
    applyUrl: 'https://nhm.gov.in/index1.php?lang=1&level=3&sublinkid=841&lid=309',
    sourceUrl: 'https://nhm.gov.in',
    references: 'https://nhm.gov.in/WriteReadData/l892s/9634215871415278453.pdf'
  },

  // Education & Scholarships
  'national-scholarship-portal': {
    applyUrl: 'https://scholarships.gov.in',
    sourceUrl: 'https://scholarships.gov.in',
    references: 'https://scholarships.gov.in/public/schemeGuidelines/'
  },
  'post-matric-scholarship-sc': {
    applyUrl: 'https://scholarships.gov.in',
    sourceUrl: 'https://socialjustice.gov.in',
    references: 'https://socialjustice.gov.in/writereaddata/UploadFile/PMS-SC-Guidelines.pdf'
  },
  'pre-matric-scholarship': {
    applyUrl: 'https://scholarships.gov.in',
    sourceUrl: 'https://scholarships.gov.in',
    references: 'https://scholarships.gov.in/public/schemeGuidelines/'
  },

  // Housing
  'pradhan-mantri-awas-yojana-urban': {
    applyUrl: 'https://pmaymis.gov.in',
    sourceUrl: 'https://pmaymis.gov.in',
    references: 'https://pmaymis.gov.in/PDF/PMAY_Urban_Guidelines.pdf'
  },
  'pradhan-mantri-awas-yojana-gramin': {
    applyUrl: 'https://pmayg.nic.in',
    sourceUrl: 'https://pmayg.nic.in',
    references: 'https://pmayg.nic.in/netiay/Framework_English.pdf'
  },

  // Business & MSME
  'pm-svanidhi': {
    applyUrl: 'https://pmsvanidhi.mohua.gov.in',
    sourceUrl: 'https://pmsvanidhi.mohua.gov.in',
    references: 'https://pmsvanidhi.mohua.gov.in/Home/SchemeGuidelines'
  },
  'pradhan-mantri-mudra-yojana': {
    applyUrl: 'https://www.mudra.org.in',
    sourceUrl: 'https://www.mudra.org.in',
    references: 'https://www.mudra.org.in/Offerings'
  },
  'stand-up-india': {
    applyUrl: 'https://www.standupmitra.in',
    sourceUrl: 'https://www.standupmitra.in',
    references: 'https://www.standupmitra.in/Home/SUISchemeGuidelines'
  },
  'pmegp-scheme': {
    applyUrl: 'https://www.kviconline.gov.in/pmegpeportal/pmegphome/index.jsp',
    sourceUrl: 'https://msme.gov.in',
    references: 'https://www.kviconline.gov.in/pmegpeportal/pmegphome/PmegpGuidelines.pdf'
  },

  // Social Security & Pensions
  'atal-pension-yojana': {
    applyUrl: 'https://enps.nsdl.com/eNPS/ApySubRegistration.html',
    sourceUrl: 'https://www.pfrda.org.in',
    references: 'https://www.pfrda.org.in/myauth/admin/showimg.cshtml?ID=1114'
  },
  'pradhan-mantri-jeevan-jyoti-bima-yojana': {
    applyUrl: 'https://financialservices.gov.in/beta/en/pmjjby',
    sourceUrl: 'https://financialservices.gov.in',
    references: 'https://financialservices.gov.in/sites/default/files/PMJJBY_Rules.pdf'
  },
  'pradhan-mantri-suraksha-bima-yojana': {
    applyUrl: 'https://financialservices.gov.in/beta/en/pmsby',
    sourceUrl: 'https://financialservices.gov.in',
    references: 'https://financialservices.gov.in/sites/default/files/PMSBY_Rules.pdf'
  },
  'indira-gandhi-national-old-age-pension': {
    applyUrl: 'https://nsap.nic.in',
    sourceUrl: 'https://nsap.nic.in',
    references: 'https://nsap.nic.in/Guidelines/NSAP_guidelines_oct14.pdf'
  },

  // Women & Children
  'sukanya-samriddhi-yojana': {
    applyUrl: 'https://www.indiapost.gov.in/Financial/Pages/Content/Sukanya-Samriddhi-Account.aspx',
    sourceUrl: 'https://www.indiapost.gov.in',
    references: 'https://www.indiapost.gov.in/Financial/Pages/Content/Post-Office-Savings-Schemes.aspx'
  },
  'beti-bachao-beti-padhao': {
    applyUrl: 'https://wcd.nic.in/bbbp-schemes',
    sourceUrl: 'https://wcd.nic.in',
    references: 'https://wcd.nic.in/sites/default/files/BBBP_Implementation_Guidelines.pdf'
  },

  // State Schemes - Telangana
  'rythu-bandhu': {
    applyUrl: 'http://rythubandhu.telangana.gov.in',
    sourceUrl: 'https://telangana.gov.in',
    references: 'http://rythubandhu.telangana.gov.in/Reports/SchemeGuidelines.pdf'
  },
  'aasara-pension': {
    applyUrl: 'https://aasara.telangana.gov.in',
    sourceUrl: 'https://telangana.gov.in',
    references: 'https://aasara.telangana.gov.in/Aasara/PDF/Aasara_GO_Guidelines.pdf'
  },
  'kalyana-lakshmi-shaadi-mubarak': {
    applyUrl: 'https://telanganaepass.cgg.gov.in',
    sourceUrl: 'https://telangana.gov.in',
    references: 'https://telanganaepass.cgg.gov.in/KalyanaLakshmi.do'
  },

  // State Schemes - Andhra Pradesh
  'ysr-rythu-bharosa': {
    applyUrl: 'https://ysrrythubharosa.ap.gov.in',
    sourceUrl: 'https://ap.gov.in',
    references: 'https://ysrrythubharosa.ap.gov.in/RB/SchemeDetails.aspx'
  },
  'ysr-aarogyasri': {
    applyUrl: 'https://ysraarogyasri.ap.gov.in',
    sourceUrl: 'https://ysraarogyasri.ap.gov.in',
    references: 'https://ysraarogyasri.ap.gov.in/guidelines'
  },
  'jagananna-ammavodi': {
    applyUrl: 'https://jaganannaammavodi.ap.gov.in',
    sourceUrl: 'https://ap.gov.in',
    references: 'https://jaganannaammavodi.ap.gov.in/Guidelines.pdf'
  }
};

/**
 * State Portal Direct Ingress Directory
 */
const STATE_DIRECT_PORTALS: Record<string, string> = {
  'Telangana': 'https://telangana.gov.in/departments',
  'Andhra Pradesh': 'https://www.ap.gov.in',
  'Maharashtra': 'https://mahadbt.maharashtra.gov.in',
  'Uttar Pradesh': 'https://up.gov.in',
  'Tamil Nadu': 'https://www.tnesevai.tn.gov.in',
  'Karnataka': 'https://sevasindhu.karnataka.gov.in',
  'Kerala': 'https://edistrict.kerala.gov.in',
  'West Bengal': 'https://wb.gov.in',
  'Madhya Pradesh': 'https://mp.gov.in',
  'Rajasthan': 'https://sso.rajasthan.gov.in',
  'Gujarat': 'https://digitalgujarat.gov.in',
  'Odisha': 'https://odisha.gov.in',
  'Bihar': 'https://serviceonline.bihar.gov.in',
  'Punjab': 'https://punjab.gov.in',
  'Haryana': 'https://saralharyana.gov.in',
  'Assam': 'https://sewa.assam.gov.in',
  'Delhi': 'https://edistrict.delhigovt.nic.in'
};

/**
 * Checks if a given URL is a generic aggregator or third-party discovery link
 * (such as myscheme.gov.in, blogs, unofficial portals, etc.) rather than the direct official nodal portal.
 */
export function isGenericOrThirdPartyUrl(url: string | undefined | null): boolean {
  if (!url || typeof url !== 'string') return true;
  const trimmed = url.trim().toLowerCase();
  if (!trimmed || trimmed === '#' || trimmed === 'about:blank') return true;

  // Generic discovery aggregators and commercial / unofficial third-party platforms
  const genericOrThirdPartyKeywords = [
    'myscheme.gov.in',
    'myscheme.in',
    'sarkariyojana',
    'sarkariresult',
    'sarkarinaukri',
    'jagranjosh',
    'cleartax',
    'bankbazaar',
    'paisabazaar',
    'indiatoday',
    'timesofindia',
    'hindustantimes',
    'thehindu',
    'indianexpress',
    'wikipedia.org',
    'blogspot.com',
    'wordpress.com',
    'medium.com',
    'quora.com',
    'facebook.com',
    'twitter.com',
    'x.com',
    'youtube.com',
    't.me',
    'telegram.me'
  ];

  if (genericOrThirdPartyKeywords.some(keyword => trimmed.includes(keyword))) {
    return true;
  }

  return false;
}

/**
 * Returns the true official government website link for applying to a scheme.
 * Strictly prioritizes 'official_source_url' fields over any generic or third-party links,
 * ensuring that users are always directed to the official government portal for scheme applications.
 */
export function getOfficialApplicationUrl(scheme: Scheme): string {
  // 1. HIGHEST PRIORITY: Prioritize scheme.official_source_url if valid official gov portal
  // (Strictly rejects generic aggregators like myscheme or third-party links)
  if (
    scheme.official_source_url &&
    !isGenericOrThirdPartyUrl(scheme.official_source_url) &&
    isValidOfficialGovUrl(scheme.official_source_url)
  ) {
    return scheme.official_source_url;
  }

  const slugKey = (scheme.slug || scheme.scheme_id || '').toLowerCase();
  
  // 2. Direct registry lookup for known national/state official application portals
  if (OFFICIAL_PORTAL_REGISTRY[slugKey]?.applyUrl) {
    return OFFICIAL_PORTAL_REGISTRY[slugKey].applyUrl;
  }

  // Check partial key match in official portal registry
  for (const [key, val] of Object.entries(OFFICIAL_PORTAL_REGISTRY)) {
    if (slugKey.includes(key) || key.includes(slugKey)) {
      return val.applyUrl;
    }
  }

  // 3. If existing application_url is already a valid non-generic official government link
  if (
    scheme.application_url &&
    !isGenericOrThirdPartyUrl(scheme.application_url) &&
    isValidOfficialGovUrl(scheme.application_url)
  ) {
    return scheme.application_url;
  }

  // 4. State specific fallback
  if (scheme.state && scheme.state !== 'All India' && STATE_DIRECT_PORTALS[scheme.state]) {
    return STATE_DIRECT_PORTALS[scheme.state];
  }

  // 5. Ministry-based heuristic
  const ministry = (scheme.ministry || '').toLowerCase();
  if (ministry.includes('agriculture')) return 'https://agricoop.gov.in';
  if (ministry.includes('education') || ministry.includes('human resource')) return 'https://scholarships.gov.in';
  if (ministry.includes('health')) return 'https://pmjay.gov.in';
  if (ministry.includes('housing') || ministry.includes('urban')) return 'https://pmaymis.gov.in';
  if (ministry.includes('rural')) return 'https://rural.nic.in';
  if (ministry.includes('women') || ministry.includes('child')) return 'https://wcd.nic.in';
  if (ministry.includes('social justice')) return 'https://socialjustice.gov.in';
  if (ministry.includes('finance')) return 'https://financialservices.gov.in';
  if (ministry.includes('labour') || ministry.includes('employment')) return 'https://labour.gov.in';
  if (ministry.includes('micro') || ministry.includes('msme')) return 'https://msme.gov.in';
  if (ministry.includes('skill')) return 'https://skillindia.gov.in';

  // 6. National Direct Benefit Transfer Government Portal
  return 'https://dbtbharat.gov.in';
}

/**
 * Returns the true official reference and gazette guidelines URL for a scheme.
 * Strictly avoids myscheme.gov.in and third-party links.
 */
export function getOfficialReferenceUrl(scheme: Scheme): string {
  const slugKey = (scheme.slug || scheme.scheme_id || '').toLowerCase();
  
  if (OFFICIAL_PORTAL_REGISTRY[slugKey]?.references) {
    return OFFICIAL_PORTAL_REGISTRY[slugKey].references;
  }

  for (const [key, val] of Object.entries(OFFICIAL_PORTAL_REGISTRY)) {
    if (slugKey.includes(key) || key.includes(slugKey)) {
      return val.references;
    }
  }

  if (
    scheme.references &&
    !isGenericOrThirdPartyUrl(scheme.references) &&
    isValidOfficialGovUrl(scheme.references)
  ) {
    return scheme.references;
  }

  // Fallback to application URL or national gazette
  const applyUrl = getOfficialApplicationUrl(scheme);
  return applyUrl;
}

/**
 * Returns authentic official source verification URL.
 * Prioritizes 'official_source_url' fields over any generic or third-party links.
 */
export function getOfficialSourceUrl(scheme: Scheme): string {
  // 1. HIGHEST PRIORITY: Prioritize scheme.official_source_url if valid official gov portal
  if (
    scheme.official_source_url &&
    !isGenericOrThirdPartyUrl(scheme.official_source_url) &&
    isValidOfficialGovUrl(scheme.official_source_url)
  ) {
    return scheme.official_source_url;
  }

  const slugKey = (scheme.slug || scheme.scheme_id || '').toLowerCase();
  if (OFFICIAL_PORTAL_REGISTRY[slugKey]?.sourceUrl) {
    return OFFICIAL_PORTAL_REGISTRY[slugKey].sourceUrl;
  }
  return getOfficialApplicationUrl(scheme);
}

export function isValidOfficialGovUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.toLowerCase();
    return (
      host.endsWith('.gov.in') ||
      host.endsWith('.nic.in') ||
      host.endsWith('.org.in') ||
      host.endsWith('.ac.in') ||
      host.endsWith('.telangana.gov.in') ||
      host.endsWith('.ap.gov.in') ||
      host.endsWith('.standupmitra.in') ||
      host.endsWith('.mudra.org.in') ||
      host.endsWith('.pmkvyofficial.org')
    );
  } catch {
    return false;
  }
}
