import { Scheme } from '../types';

/**
 * Generates an ISO date string (YYYY-MM-DD) offset by N days from the current date.
 * Ensures realistic deadlines whenever the application is accessed.
 */
export const getDaysOffsetIsoDate = (daysAhead: number): string => {
  const d = new Date();
  d.setDate(d.getDate() + daysAhead);
  return d.toISOString().split('T')[0];
};

/**
 * MyScheme India Official Welfare Schemes Database
 * Sourced from MyScheme.gov.in (National Welfare Scheme Discovery Portal)
 * Structured with all 27 standard fields and linked FAQs.
 */
export const INITIAL_SCHEMES: Scheme[] = [
  {
    slug: 'pm-kisan-samman-nidhi',
    scheme_id: 'pm-kisan-samman-nidhi',
    scheme_name: 'Pradhan Mantri Kisan Samman Nidhi',
    short_title: 'PM-KISAN',
    short_name: 'PM-KISAN',
    level: 'Central',
    government_level: 'Central',
    state: 'All India',
    ministry: 'Ministry of Agriculture and Farmers Welfare',
    department: 'Department of Agriculture and Farmers Welfare',
    beneficiary_type: 'Individual / Family',
    target_beneficiaries: 'Small and Marginal Landholding Farmers',
    benefit_type: 'Cash',
    categories: 'Agriculture, Rural & Environment',
    category_id: 'agri',
    sub_categories: 'Direct Benefit Transfer, Income Support',
    tags: ['farmer', 'dbt', 'central', 'income support', 'agriculture'],
    brief_description: 'Provides annual income support of ₹6,000 to all landholding farmer families across India, payable in three equal installments of ₹2,000 directly to Aadhaar-seeded bank accounts.',
    description: 'Provides annual income support of ₹6,000 to all landholding farmer families across India, payable in three equal installments of ₹2,000 directly to Aadhaar-seeded bank accounts.',
    detailed_description: 'The Pradhan Mantri Kisan Samman Nidhi (PM-KISAN) is a flagship Central Sector Scheme with 100% funding from the Government of India. Under the scheme, an income support of ₹6,000 per year is provided to all farmer families across the country in three equal installments of ₹2,000 every four months through DBT mode.',
    benefits: 'Direct financial assistance of ₹6,000 per year transferred electronically via DBT in 3 equal installments of ₹2,000 every 4 months.',
    financial_benefit_amount: 6000,
    eligibility: 'All landholding farmer families who have cultivable landholding in their names subject to exclusion criteria. eKYC completion is mandatory on the PM-Kisan portal or through CSC.',
    exclusions: 'Institutional landholders; Farmer families where one or more members hold constitutional posts, former and present Ministers, MPs, MLAs, Mayors, Chairpersons of District Panchayats; Serving or retired officers and employees of Central/State Govt; All Persons who paid Income Tax in last assessment year; Professionals like Doctors, Engineers, Lawyers, CA.',
    application_mode: 'Online',
    application_process: '1. Visit pmkisan.gov.in and click "Farmers Corner" -> "New Farmer Registration". 2. Enter Aadhaar number and select state. 3. Enter land record details (Khata/Khasra numbers) and bank details. 4. Complete Aadhaar OTP eKYC verification.',
    application_url: 'https://pmkisan.gov.in',
    documents_required: 'Aadhaar Card, Land Ownership Papers (RoR / Pattadar Passbook), Bank Account Passbook (Aadhaar linked), Mobile Number linked with Aadhaar.',
    references: 'https://pmkisan.gov.in/Documents_New/RevisedGuidelines.pdf',
    scheme_open_date: '2019-02-01',
    scheme_close_date: 'Open Ended',
    dbt_scheme: true,
    faq_count: 5,
    source_url: 'https://www.myscheme.gov.in/schemes/pm-kisan',
    official_source_url: 'https://pmkisan.gov.in',
    helpline: '155261 / 011-24300606',
    status: 'Active',
    last_verified_at: '2026-03-20',
    verified_by: 'MyScheme India Verification Cell',
    created_at: '2019-02-01',
    updated_at: '2026-03-20',
    faqs: [
      {
        faq_number: 1,
        question: 'Who is eligible for PM-KISAN benefits?',
        answer: 'All landholder farmer families having cultivable land in their names are eligible, subject to constitutional post and income tax exclusions.'
      },
      {
        faq_number: 2,
        question: 'Is e-KYC mandatory for receiving PM-KISAN installments?',
        answer: 'Yes, eKYC is mandatory for all PM-KISAN beneficiaries via OTP on pmkisan.gov.in or biometric authentication at CSC centers.'
      },
      {
        faq_number: 3,
        question: 'Can tenant farmers apply for PM-KISAN?',
        answer: 'No, tenant farmers or agricultural labourers without registered land titles in their name are currently not eligible under PM-KISAN.'
      }
    ],
    rules: [
      {
        rule_id: 'pmk-1',
        scheme_id: 'pm-kisan-samman-nidhi',
        field_name: 'is_farmer',
        operator: 'EQUALS',
        expected_value: true,
        logical_group: 1,
        is_mandatory: true,
        label: {
          en: 'Must be an active cultivator or farmer',
          te: 'వ్యవసాయదారుడు లేదా రైతు అయి ఉండాలి',
          hi: 'सक्रिय किसान या काश्तकार होना अनिवार्य है'
        },
        failure_reason: {
          en: 'Scheme is exclusively designated for landholder farmer households.',
          te: 'ఈ పథకం భూయజమాన్య రైతు కుటుంబాలకు మాత్రమే ఉద్దేశించబడింది.',
          hi: 'यह योजना केवल भूमिधारक किसान परिवारों के लिए लागू है।'
        }
      },
      {
        rule_id: 'pmk-2',
        scheme_id: 'pm-kisan-samman-nidhi',
        field_name: 'land_ownership_acres',
        operator: 'GREATER_THAN',
        expected_value: 0,
        logical_group: 1,
        is_mandatory: true,
        label: {
          en: 'Must possess registered cultivable agricultural land',
          te: 'వ్యవసాయ భూమి కలిగి ఉండాలి',
          hi: 'पंजीकृत कृषि योग्य भूमि होनी चाहिए'
        },
        failure_reason: {
          en: 'Applicants must possess legally registered agricultural landholding.',
          te: 'దరఖాస్తుదారులకు చట్టబద్ధమైన వ్యవసాయ భూమి ఉండాలి.',
          hi: 'आवेदक के पास वैध कृषि भूमि होनी चाहिए।'
        }
      }
    ],
    documents: [
      {
        document_id: 'doc-pmk-1',
        scheme_id: 'pm-kisan-samman-nidhi',
        document_name: {
          en: 'Aadhaar Card (UIDAI)',
          te: 'ఆధార్ కార్డు',
          hi: 'आधार कार्ड'
        },
        description: {
          en: 'Aadhaar linked with mobile number for OTP-based eKYC.',
          te: 'మొబైల్ నంబరుతో లింక్ చేయబడిన ఆధార్ కార్డు.',
          hi: 'ओटीपी सत्यापन के लिए मोबाइल से लिंक आधार कार्ड।'
        },
        is_mandatory: true
      },
      {
        document_id: 'doc-pmk-2',
        scheme_id: 'pm-kisan-samman-nidhi',
        document_name: {
          en: 'Land Ownership Document (Pattadar Passbook / RoR)',
          te: 'పట్టాదారు పాస్‌బుక్ / భూమి యాజమాన్య పత్రం',
          hi: 'भूमि स्वामित्व दस्तावेज (खसरा / खतौनी / पट्टा)'
        },
        description: {
          en: 'Updated land records showing cultivable land registered in applicant name.',
          te: 'దరఖాస్తుదారుడి పేరిట నమోదైన వ్యవసాయ భూమి రికార్డులు.',
          hi: 'आवेदक के नाम पर पंजीकृत कृषि भूमि के अद्यतन रिकॉर्ड।'
        },
        is_mandatory: true
      }
    ],
    sources: [
      {
        source_id: 'src-pmk-1',
        scheme_id: 'pm-kisan-samman-nidhi',
        source_url: 'https://www.myscheme.gov.in/schemes/pm-kisan',
        source_type: 'MyScheme Portal',
        verified_by: 'MyScheme.gov.in National Portal',
        verification_status: 'Verified',
        verified_at: '2026-03-20'
      }
    ],
    translations: {
      te: {
        scheme_name: 'ప్రధాన మంత్రి కిసాన్ సమ్మాన్ నిధి (PM-KISAN)',
        short_name: 'పీఎం-కిసాన్',
        description: 'రైతు కుటుంబాలకు ఏటా ₹6,000 ఆర్థిక సహాయం నేరుగా బ్యాంక్ ఖాతాలో మూడు విడతల్లో జమ చేయబడుతుంది.',
        benefits: 'సంవత్సరానికి ₹6,000 నగదు బదిలీ (ప్రతి 4 నెలలకు ₹2,000 చొప్పున 3 విడతల్లో).'
      },
      hi: {
        scheme_name: 'प्रधानमंत्री किसान सम्मान निधि (PM-KISAN)',
        short_name: 'पीएम-किसान',
        description: 'देश के सभी भूमिधारक किसान परिवारों को ₹6,000 प्रति वर्ष की आय सहायता सीधे उनके बैंक खातों में दी जाती है।',
        benefits: 'प्रति वर्ष ₹6,000 की वित्तीय सहायता, हर चार महीने में ₹2,000 की 3 समान किस्तों में प्रत्यक्ष डीबीटी।'
      }
    }
  },
  {
    slug: 'ayushman-bharat-pradhan-mantri-jan-arogya-yojana',
    scheme_id: 'ayushman-bharat-pradhan-mantri-jan-arogya-yojana',
    scheme_name: 'Ayushman Bharat Pradhan Mantri Jan Arogya Yojana',
    short_title: 'AB-PMJAY',
    short_name: 'AB-PMJAY',
    level: 'Central',
    government_level: 'Central',
    state: 'All India',
    ministry: 'Ministry of Health and Family Welfare',
    department: 'National Health Authority (NHA)',
    beneficiary_type: 'Family',
    target_beneficiaries: 'Poor, vulnerable families identified via SECC / Ration Card, All Senior Citizens aged 70+',
    benefit_type: 'Health Cover',
    categories: 'Health & Wellness',
    category_id: 'health',
    sub_categories: 'Health Insurance, Hospitalization',
    tags: ['health', 'insurance', 'cashless', 'hospital', 'senior citizen'],
    brief_description: 'World\'s largest government-funded health assurance scheme providing cashless secondary and tertiary healthcare coverage of up to ₹5 Lakh per family per year, and universal coverage for all senior citizens aged 70+.',
    description: 'World\'s largest government-funded health assurance scheme providing cashless secondary and tertiary healthcare coverage of up to ₹5 Lakh per family per year, and universal coverage for all senior citizens aged 70+.',
    detailed_description: 'Ayushman Bharat PM-JAY provides health assurance cover of ₹5,00,000 per family per year for secondary and tertiary care hospitalization across a network of over 29,000 empaneled public and private hospitals nationwide. Beneficiaries face zero out-of-pocket expenses for covered treatments, diagnostics, pre- and post-hospitalization medicines.',
    benefits: 'Cashless treatment cover of up to ₹5,00,000 per family per year across 1,949 surgical and medical procedures with pre- and post-hospitalization costs included.',
    financial_benefit_amount: 500000,
    eligibility: 'Households classified as deprived in rural areas and identified occupational categories in urban areas based on SECC 2011, active NFSA Ration Card holders, and universally all senior citizens aged 70 and above irrespective of income.',
    exclusions: 'Families owning motorized 2/3/4 wheelers or fishing boats; Mechanized 3/4 wheeler agricultural equipment; Kisan Credit Card with credit limit of ₹50,000+; Government employees; Income Tax payees.',
    application_mode: 'Online',
    application_process: '1. Check eligibility at beneficiary.nha.gov.in using Aadhaar or Ration Card number. 2. Visit any empaneled hospital or nearest CSC / Ayushman Mitra desk. 3. Authenticate with Aadhaar eKYC. 4. Download Ayushman Golden Card.',
    application_url: 'https://beneficiary.nha.gov.in',
    documents_required: 'Aadhaar Card, Ration Card / Family ID, Mobile Number for Aadhaar OTP.',
    references: 'https://nha.gov.in/PM-JAY',
    scheme_open_date: '2018-09-23',
    scheme_close_date: 'Open Ended',
    dbt_scheme: false,
    faq_count: 6,
    source_url: 'https://www.myscheme.gov.in/schemes/ab-pmjay',
    official_source_url: 'https://pmjay.gov.in',
    helpline: '14555 / 1800-111-565',
    status: 'Active',
    last_verified_at: '2026-03-15',
    verified_by: 'National Health Authority',
    created_at: '2018-09-23',
    updated_at: '2026-03-15',
    faqs: [
      {
        faq_number: 1,
        question: 'Are senior citizens aged 70 and above eligible irrespective of income?',
        answer: 'Yes! The Union Cabinet extended Ayushman Bharat coverage to all senior citizens aged 70 and above, regardless of socio-economic status or income level.'
      },
      {
        faq_number: 2,
        question: 'Is there any restriction on family size or age under PM-JAY?',
        answer: 'No. To ensure no one is left behind, there is no restriction on family size, gender, or age of family members.'
      }
    ],
    rules: [
      {
        rule_id: 'pmjay-1',
        scheme_id: 'ayushman-bharat-pradhan-mantri-jan-arogya-yojana',
        field_name: 'annual_income',
        operator: 'LESS_EQUAL',
        expected_value: 300000,
        logical_group: 1,
        is_mandatory: true,
        label: {
          en: 'Annual family income under ceiling or recognized BPL/Ration category',
          te: 'వార్షిక కుటుంబ ఆదాయం పరిమితి లోపు ఉండాలి',
          hi: 'पारिवारिक वार्षिक आय सीमा के भीतर होनी चाहिए'
        },
        failure_reason: {
          en: 'Income exceeds eligible threshold for PM-JAY standard criteria.',
          te: 'ఆదాయం పీఎం-జేఏవై అర్హత పరిమితిని మించిపోయింది.',
          hi: 'पारिवारिक आय निर्धारित सीमा से अधिक है।'
        }
      }
    ],
    documents: [
      {
        document_id: 'doc-pmjay-1',
        scheme_id: 'ayushman-bharat-pradhan-mantri-jan-arogya-yojana',
        document_name: {
          en: 'Aadhaar Card',
          te: 'ఆధార్ కార్డు',
          hi: 'आधार कार्ड'
        },
        description: {
          en: 'For biometric identification and golden card creation.',
          te: 'బయోమెట్రిక్ గుర్తింపు మరియు కార్డు జారీ కొరకు.',
          hi: 'बायोमेट्रिक प्रमाणीकरण और गोल्डन कार्ड हेतु।'
        },
        is_mandatory: true
      },
      {
        document_id: 'doc-pmjay-2',
        scheme_id: 'ayushman-bharat-pradhan-mantri-jan-arogya-yojana',
        document_name: {
          en: 'Ration Card (NFSA / State Food Security)',
          te: 'రేషన్ కార్డు / ఆహార భద్రత కార్డు',
          hi: 'राशन कार्ड / खाद्य सुरक्षा कार्ड'
        },
        description: {
          en: 'To prove family composition and socio-economic category.',
          te: 'కుటుంబ వివరాలు మరియు సంక్షేమ వర్గాన్ని ధృవీకరించడానికి.',
          hi: 'पारिवारिक सदस्यता और श्रेणी सत्यापन हेतु।'
        },
        is_mandatory: true
      }
    ],
    sources: [
      {
        source_id: 'src-pmjay-1',
        scheme_id: 'ayushman-bharat-pradhan-mantri-jan-arogya-yojana',
        source_url: 'https://www.myscheme.gov.in/schemes/ab-pmjay',
        source_type: 'MyScheme Portal',
        verified_by: 'MyScheme Portal',
        verification_status: 'Verified',
        verified_at: '2026-03-15'
      }
    ],
    translations: {
      te: {
        scheme_name: 'ఆయుష్మాన్ భారత్ ప్రధాన మంత్రి జన్ ఆరోగ్య యోజన',
        short_name: 'పీఎం-జేఏవై',
        description: 'పేద మరియు బడుగు కుటుంబాలకు ఏటా ₹5 లక్షల వరకు ఉచిత నగదు రహిత ఆసుపత్రి వైద్య చికిత్స అందించే ప్రపంచంలోనే అతిపెద్ద ఆరోగ్య భద్రత పథకం.',
        benefits: 'సంవత్సరానికి కుటుంబానికి ₹5,00,000 వరకు ఉచిత క్యాష్‌లెస్ చికిత్స.'
      },
      hi: {
        scheme_name: 'आयुष्मान भारत प्रधानमंत्री जन आरोग्य योजना',
        short_name: 'पीएम-जेएवाई',
        description: 'प्रति परिवार प्रति वर्ष ₹5 लाख तक के मुफ्त कैशलेस इलाज की सुविधा देने वाली विश्व की सबसे बड़ी स्वास्थ्य आश्वासन योजना।',
        benefits: 'प्रति वर्ष परिवार को ₹5,00,000 तक कैशलेस अस्पताल भर्ती एवं सर्जरी लाभ।'
      }
    }
  },
  {
    slug: 'pradhan-mantri-mudra-yojana',
    scheme_id: 'pradhan-mantri-mudra-yojana',
    scheme_name: 'Pradhan Mantri MUDRA Yojana',
    short_title: 'PMMY',
    short_name: 'PMMY',
    level: 'Central',
    government_level: 'Central',
    state: 'All India',
    ministry: 'Ministry of Finance',
    department: 'Department of Financial Services',
    beneficiary_type: 'Individual / Entrepreneur',
    target_beneficiaries: 'Micro and Small Enterprise owners, Shopkeepers, Artisans, Traders',
    benefit_type: 'Subsidy / Loan',
    categories: 'Business & Entrepreneurship',
    category_id: 'business',
    sub_categories: 'Collateral-free Loans, MSME Credit',
    tags: ['business', 'loan', 'msme', 'entrepreneur', 'credit', 'self employed'],
    brief_description: 'Facilitates collateral-free institutional credit of up to ₹20 Lakh to micro and small non-corporate, non-farm enterprises under Shishu, Kishore, and Tarun categories.',
    description: 'Facilitates collateral-free institutional credit of up to ₹20 Lakh to micro and small non-corporate, non-farm enterprises under Shishu, Kishore, and Tarun categories.',
    detailed_description: 'Pradhan Mantri MUDRA Yojana (PMMY) was launched to provide collateral-free institutional loans to small businesses and micro-enterprises. Credit is extended across three distinct tiers: Shishu (loans up to ₹50,000), Kishore (loans from ₹50,000 to ₹5,00,000), and Tarun (loans from ₹5,00,000 up to ₹20,00,000 for mature entrepreneurs with successful repayment history).',
    benefits: 'Collateral-free business loans up to ₹20 Lakh with competitive interest rates, zero processing fees for Shishu loans, and a MUDRA RuPay debit card.',
    financial_benefit_amount: 1000000,
    eligibility: 'Any Indian citizen who has a business plan for a non-farm sector income generating activity such as manufacturing, processing, trading or service sector and requires credit up to ₹20 Lakh.',
    exclusions: 'Corporate and large enterprise entities; Non-profit NGOs; Agriculture crop production (farm loans); Defaulters with any existing scheduled commercial bank or financial institution.',
    application_mode: 'Online',
    application_process: '1. Register on the Udyamimitra portal (udyamimitra.in). 2. Choose loan category: Shishu, Kishore, or Tarun. 3. Fill applicant details and business plan quotation. 4. Submit to preferred lending partner bank.',
    application_url: 'https://www.udyamimitra.in',
    documents_required: 'Identity Proof (Aadhaar/Voter ID), Proof of Residence, Business Enterprise registration/Udyam certificate, Bank statements of last 6 months, Quotation of machinery/items to be purchased.',
    references: 'https://www.mudra.org.in',
    scheme_open_date: '2015-04-08',
    scheme_close_date: 'Open Ended',
    dbt_scheme: false,
    faq_count: 8,
    source_url: 'https://www.myscheme.gov.in/schemes/pmmy',
    official_source_url: 'https://www.mudra.org.in',
    helpline: '1800-180-1111',
    status: 'Active',
    last_verified_at: '2026-03-10',
    verified_by: 'MUDRA Credit Monitoring Division',
    created_at: '2015-04-08',
    updated_at: '2026-03-10',
    faqs: [
      {
        faq_number: 1,
        question: 'Is collateral or third-party guarantee required for MUDRA loans?',
        answer: 'No! By Government of India directives, banks are mandated NOT to demand any collateral security or third-party guarantee for MUDRA loans.'
      },
      {
        faq_number: 2,
        question: 'What is the enhanced loan limit under Tarun category?',
        answer: 'In Union Budget announcements, the upper limit for Tarun category MUDRA loans has been elevated to ₹20 Lakh for entrepreneurs who have previously taken and successfully repaid Tarun loans.'
      }
    ],
    rules: [
      {
        rule_id: 'mudra-1',
        scheme_id: 'pradhan-mantri-mudra-yojana',
        field_name: 'age',
        operator: 'GREATER_EQUAL',
        expected_value: 18,
        logical_group: 1,
        is_mandatory: true,
        label: {
          en: 'Applicant must be at least 18 years of age',
          te: 'దరఖాస్తుదారుడికి కనీసం 18 ఏళ్లు నిండి ఉండాలి',
          hi: 'आवेदक की आयु न्यूनतम 18 वर्ष होनी चाहिए'
        },
        failure_reason: {
          en: 'Applicant is below the minimum legal age for credit agreements.',
          te: 'రుణ ఒప్పందాల కోసం దరఖాస్తుదారుడికి కనీస వయస్సు లేదు.',
          hi: 'आवेदक ऋण समझौते के लिए न्यूनतम कानूनी आयु से कम है।'
        }
      }
    ],
    documents: [
      {
        document_id: 'doc-mudra-1',
        scheme_id: 'pradhan-mantri-mudra-yojana',
        document_name: {
          en: 'Aadhaar Card / PAN Card',
          te: 'ఆధార్ కార్డు / పాన్ కార్డు',
          hi: 'आधार कार्ड / पैन कार्ड'
        },
        description: {
          en: 'KYC identity and tax registration verification.',
          te: 'గుర్తింపు మరియు పన్ను ధృవీకరణ కోసం.',
          hi: 'पहचान और कर रिकॉर्ड सत्यापन हेतु।'
        },
        is_mandatory: true
      },
      {
        document_id: 'doc-mudra-2',
        scheme_id: 'pradhan-mantri-mudra-yojana',
        document_name: {
          en: 'Business Plan & Quotation',
          te: 'వ్యాపార ప్రణాళిక & కొనుగోలు కొటేషన్',
          hi: 'व्यापार योजना और मशीनरी कोटेशन'
        },
        description: {
          en: 'Estimates of machinery, raw material, or working capital required.',
          te: 'యంత్రాలు లేదా వ్యాపార పెట్టుబడి అంచనా పత్రాలు.',
          hi: 'मशीनरी, कच्चे माल या कार्यशील पूंजी का अनुमानित कोटेशन।'
        },
        is_mandatory: true
      }
    ],
    sources: [
      {
        source_id: 'src-mudra-1',
        scheme_id: 'pradhan-mantri-mudra-yojana',
        source_url: 'https://www.myscheme.gov.in/schemes/pmmy',
        source_type: 'MyScheme Portal',
        verified_by: 'MyScheme Portal',
        verification_status: 'Verified',
        verified_at: '2026-03-10'
      }
    ],
    translations: {
      te: {
        scheme_name: 'ప్రధాన మంత్రి ముద్ర యోజన (PMMY)',
        short_name: 'ముద్ర లోన్లు',
        description: 'చిన్న పరిశ్రమలు, వ్యాపారులు మరియు స్వయం ఉపాధి కల్పించే వారికి ఎటువంటి హామీ లేకుండా ₹20 లక్షల వరకు బ్యాంకు రుణాలు లభిస్తాయి.',
        benefits: 'ఎలాంటి తాకట్టు లేకుండా ₹50,000 నుండి ₹20,00,000 వరకు వ్యాపార రుణాలు.'
      },
      hi: {
        scheme_name: 'प्रधानमंत्री मुद्रा योजना (PMMY)',
        short_name: 'मुद्रा ऋण',
        description: 'सूक्ष्म, लघु एवं मध्यम व्यापारिक उद्यमों को बिना किसी गारंटी के ₹20 लाख तक का संस्थागत बैंक ऋण उपलब्ध कराया जाता है।',
        benefits: 'शिशु, किशोर और तरुण श्रेणी में ₹50,000 से लेकर ₹20 लाख तक का कोलेटरल-मुक्त व्यापार ऋण।'
      }
    }
  },
  {
    slug: 'sukanya-samriddhi-yojana',
    scheme_id: 'sukanya-samriddhi-yojana',
    scheme_name: 'Sukanya Samriddhi Yojana',
    short_title: 'SSY',
    short_name: 'SSY',
    level: 'Central',
    government_level: 'Central',
    state: 'All India',
    ministry: 'Ministry of Finance',
    department: 'Department of Economic Affairs',
    beneficiary_type: 'Individual (Girl Child)',
    target_beneficiaries: 'Parents or Legal Guardians of Girl Children below 10 years of age',
    benefit_type: 'Composite / High Interest Savings',
    categories: 'Women & Child Development',
    category_id: 'women',
    sub_categories: 'Girl Child Welfare, Tax-free Savings',
    tags: ['girl child', 'savings', 'women', 'education', 'tax free', 'post office'],
    brief_description: 'A government-backed small deposit scheme for girl children with 8.2% annual compounded interest, complete Section 80C tax exemption, and exempt maturity corpus.',
    description: 'A government-backed small deposit scheme for girl children with 8.2% annual compounded interest, complete Section 80C tax exemption, and exempt maturity corpus.',
    detailed_description: 'Sukanya Samriddhi Account is a special small deposit scheme introduced under the "Beti Bachao Beti Padhao" initiative. An account can be opened in the name of a girl child from her birth till she attains 10 years of age in any Post Office or commercial bank with an initial deposit of ₹250. The scheme offers sovereign guarantee, highest interest among small savings instruments (currently 8.2%), and triple tax exemptions (EEE status).',
    benefits: 'High guaranteed interest rate (8.2% p.a. compounded annually), triple tax exemption (EEE) under Section 80C, partial withdrawal at age 18 for higher education, and complete maturity at 21 years.',
    financial_benefit_amount: 1500000,
    eligibility: 'The girl child must be an Indian resident and below 10 years of age at the time of account opening. A parent or guardian can open a maximum of one account per girl child and up to two accounts for two girl children in a family (three in case of twins/triplets).',
    exclusions: 'Girl children aged above 10 years; More than 2 accounts per family unless born as twins/triplets in subsequent birth; Non-resident Indian (NRI) girl children.',
    application_mode: 'Offline',
    application_process: '1. Obtain Form-1 from nearest India Post Office or authorized public/private bank. 2. Fill details of girl child and guardian. 3. Attach girl child birth certificate and KYC documents. 4. Deposit minimum initial sum of ₹250 to activate account.',
    application_url: 'https://www.indiapost.gov.in',
    documents_required: 'Birth Certificate of the Girl Child, Identity Proof of Parent/Guardian (Aadhaar/PAN), Address Proof of Guardian, Passport sized photos.',
    references: 'https://www.indiapost.gov.in/Financial/Pages/Content/Sukanya-Samriddhi-Account.aspx',
    scheme_open_date: '2015-01-22',
    scheme_close_date: 'Open Ended',
    dbt_scheme: false,
    faq_count: 5,
    source_url: 'https://www.myscheme.gov.in/schemes/ssy',
    official_source_url: 'https://www.indiapost.gov.in',
    helpline: '1800-266-6868',
    status: 'Active',
    last_verified_at: '2026-03-01',
    verified_by: 'National Savings Institute',
    created_at: '2015-01-22',
    updated_at: '2026-03-01',
    faqs: [
      {
        faq_number: 1,
        question: 'What is the current interest rate for Sukanya Samriddhi Yojana?',
        answer: 'The current sovereign interest rate is 8.2% per annum compounded annually, which is one of the highest among all small savings schemes.'
      },
      {
        faq_number: 2,
        question: 'What is the maximum investment allowed in a financial year?',
        answer: 'The minimum deposit is ₹250 and the maximum limit is ₹1,50,000 per financial year in multiples of ₹50.'
      }
    ],
    rules: [
      {
        rule_id: 'ssy-1',
        scheme_id: 'sukanya-samriddhi-yojana',
        field_name: 'has_girl_child',
        operator: 'EQUALS',
        expected_value: true,
        logical_group: 1,
        is_mandatory: true,
        label: {
          en: 'Must have a girl child below 10 years of age',
          te: '10 సంవత్సరాల లోపు ఆడపిల్ల ఉండాలి',
          hi: 'परिवार में 10 वर्ष से कम आयु की बालिका होनी चाहिए'
        },
        failure_reason: {
          en: 'Account can only be opened for a girl child aged under 10 years.',
          te: 'ఈ ఖాతా 10 ఏళ్ల లోపు ఆడపిల్లల కోసం మాత్రమే తెరవబడుతుంది.',
          hi: 'यह खाता केवल 10 वर्ष से कम आयु की बालिकाओं के नाम पर खोला जा सकता है।'
        }
      }
    ],
    documents: [
      {
        document_id: 'doc-ssy-1',
        scheme_id: 'sukanya-samriddhi-yojana',
        document_name: {
          en: 'Birth Certificate of Girl Child',
          te: 'ఆడపిల్ల జనన ధృవీకరణ పత్రం',
          hi: 'बालिका का जन्म प्रमाण पत्र'
        },
        description: {
          en: 'Issued by hospital, municipal authority, or panchayat to prove age.',
          te: 'వయస్సు నిర్ధారణ కోసం మున్సిపాలిటీ లేదా పంచాయతీ జారీ చేసిన జనన పత్రం.',
          hi: 'आयु सत्यापन हेतु अस्पताल, नगर पालिका या ग्राम पंचायत द्वारा जारी प्रमाण पत्र।'
        },
        is_mandatory: true
      },
      {
        document_id: 'doc-ssy-2',
        scheme_id: 'sukanya-samriddhi-yojana',
        document_name: {
          en: 'Guardian Identity & Address Proof',
          te: 'తల్లిదండ్రుల ఆధార్ మరియు చిరునామా ధృవీకరణ పత్రం',
          hi: 'अभिभावक का पहचान एवं निवास प्रमाण पत्र (आधार)'
        },
        description: {
          en: 'Aadhaar Card and PAN card of the parent or legal guardian.',
          te: 'తల్లిదండ్రులు లేదా సంరక్షకుడి ఆధార్ కార్డు మరియు పాన్ కార్డు.',
          hi: 'माता-पिता या अभिभावक का आधार कार्ड व पैन कार्ड।'
        },
        is_mandatory: true
      }
    ],
    sources: [
      {
        source_id: 'src-ssy-1',
        scheme_id: 'sukanya-samriddhi-yojana',
        source_url: 'https://www.myscheme.gov.in/schemes/ssy',
        source_type: 'MyScheme Portal',
        verified_by: 'MyScheme Portal',
        verification_status: 'Verified',
        verified_at: '2026-03-01'
      }
    ],
    translations: {
      te: {
        scheme_name: 'సుకున్య సమృద్ధి యోజన (SSY)',
        short_name: 'సుకున్య సమృద్ధి',
        description: '10 సంవత్సరాల లోపు ఆడపిల్లల భవిష్యత్తు, ఉన్నత విద్య మరియు వివాహం కోసం పోస్టాఫీస్ ద్వారా అత్యధిక వడ్డీ (8.2%) మరియు పన్ను మినహాయింపునిచ్చే పథకం.',
        benefits: '8.2% చక్రవడ్డీ, 80C కింద పూర్తి పన్ను మినహాయింపు, మరియు మెచ్యూరిటీ నిధిపై సున్నా పన్ను.'
      },
      hi: {
        scheme_name: 'सुकन्या समृद्धि योजना (SSY)',
        short_name: 'सुकन्या समृद्धि',
        description: '10 वर्ष से कम उम्र की बालिकाओं के उज्ज्वल भविष्य व उच्च शिक्षा हेतु डाकघर व बैंकों में 8.2% की उच्चतम ब्याज दर वाली बचत योजना।',
        benefits: '8.2% वार्षिक चक्रवृद्धि ब्याज, धारा 80C के तहत पूर्ण आयकर छूट, और 21 वर्ष में टैक्स-फ्री मैच्योरिटी राशि।'
      }
    }
  },
  {
    slug: 'pradhan-mantri-awas-yojana-gramin',
    scheme_id: 'pradhan-mantri-awas-yojana-gramin',
    scheme_name: 'Pradhan Mantri Awaas Yojana - Gramin',
    short_title: 'PMAY-G',
    short_name: 'PMAY-G',
    level: 'Central',
    government_level: 'Central',
    state: 'All India',
    ministry: 'Ministry of Rural Development',
    department: 'Department of Rural Development',
    beneficiary_type: 'Family',
    target_beneficiaries: 'Houseless families and those living in kutcha/dilapidated houses in rural areas',
    benefit_type: 'Cash / Housing Grant',
    categories: 'Housing & Urban Development',
    category_id: 'housing',
    sub_categories: 'Rural Housing, Direct Assistance',
    tags: ['housing', 'rural', 'pucca house', 'grant', 'bpl', 'pmay'],
    brief_description: 'Provides financial assistance of ₹1.20 Lakh in plain areas and ₹1.30 Lakh in hilly/difficult states along with 90 days of MGNREGA wages and ₹12,000 for toilet construction.',
    description: 'Provides financial assistance of ₹1.20 Lakh in plain areas and ₹1.30 Lakh in hilly/difficult states along with 90 days of MGNREGA wages and ₹12,000 for toilet construction.',
    detailed_description: 'PMAY-Gramin aims to achieve "Housing for All" in rural India. Beneficiaries are objectively identified using housing deprivation parameters from SECC 2011 and verified by the Gram Sabha. Funds are disbursed directly into bank accounts across staged geotagged construction milestones (Foundation, Lintel, Roof, and Completion).',
    benefits: 'Direct financial assistance of ₹1,20,000 (plains) or ₹1,30,000 (hilly/NE states), plus ₹12,000 for Swachh Bharat toilet construction, and 90-95 person-days of unskilled labor wages under MGNREGA (~₹25,000).',
    financial_benefit_amount: 157000,
    eligibility: 'Rural households without a pucca house as prioritized under the Awaas+ / SECC permanent waitlist, verified by local Gram Sabha.',
    exclusions: 'Families owning a motorized 2/3/4-wheeler, mechanized 3/4-wheeler agricultural equipment; Kisan Credit Card with credit limit ₹50,000+; Any member serving as government employee; Families paying income tax or professional tax.',
    application_mode: 'Online',
    application_process: '1. Check status on AwaasSoft (pmayg.nic.in) through Gram Panchayat Sachiv / Panchayat Development Officer. 2. Gram Sabha conducts social audit and verifies geotagged photograph of existing kutcha house. 3. Sanction order issued on PFMS.',
    application_url: 'https://pmayg.nic.in',
    documents_required: 'Aadhaar Card of all adult family members, Bank Account Passbook (Aadhaar linked), MGNREGA Job Card number, Swachh Bharat Mission (SBM) toilet registration number.',
    references: 'https://rural.nic.in/en/pmay-g',
    scheme_open_date: '2016-11-20',
    scheme_close_date: 'Open Ended',
    application_deadline: getDaysOffsetIsoDate(60),
    dbt_scheme: true,
    faq_count: 7,
    source_url: 'https://www.myscheme.gov.in/schemes/pmay-g',
    official_source_url: 'https://pmayg.nic.in',
    helpline: '1800-11-6446',
    status: 'Active',
    last_verified_at: '2026-03-12',
    verified_by: 'Ministry of Rural Development',
    created_at: '2016-11-20',
    updated_at: '2026-03-12',
    faqs: [
      {
        faq_number: 1,
        question: 'How is construction progress verified for installment release?',
        answer: 'Inspections are done through the "AwaasApp" mobile application by geotagging timestamped photos at Foundation, Plinth, Lintel, and Roof levels.'
      }
    ],
    rules: [
      {
        rule_id: 'pmay-1',
        scheme_id: 'pradhan-mantri-awas-yojana-gramin',
        field_name: 'is_bpl_card_holder',
        operator: 'EQUALS',
        expected_value: true,
        logical_group: 1,
        is_mandatory: true,
        label: {
          en: 'Must belong to BPL / economically deprived rural household',
          te: 'గ్రామీణ బిపిఎల్ / నిరుపేద కుటుంబం అయి ఉండాలి',
          hi: 'ग्रामीण बीपीएल या आवासहीन कमजोर परिवार होना चाहिए'
        },
        failure_reason: {
          en: 'Household must be recognized on rural deprivation or BPL lists.',
          te: 'కుటుంబం గ్రామీణ బిపిఎల్ జాబితాలో నమోదై ఉండాలి.',
          hi: 'परिवार का ग्रामीण बीपीएल सूची में होना अनिवार्य है।'
        }
      }
    ],
    documents: [
      {
        document_id: 'doc-pmay-1',
        scheme_id: 'pradhan-mantri-awas-yojana-gramin',
        document_name: {
          en: 'Aadhaar & Bank Passbook',
          te: 'ఆధార్ మరియు బ్యాంకు పాస్‌బుక్',
          hi: 'आधार व बैंक पासबुक'
        },
        description: {
          en: 'For direct benefit transfer milestone installments.',
          te: 'విడతలవారీగా నిధుల బదిలీ కోసం బ్యాంకు పాస్‌బుక్.',
          hi: 'डीबीटी किस्तों के भुगतान हेतु।'
        },
        is_mandatory: true
      },
      {
        document_id: 'doc-pmay-2',
        scheme_id: 'pradhan-mantri-awas-yojana-gramin',
        document_name: {
          en: 'MGNREGA Job Card',
          te: 'ఉపాధి హామీ జాబ్ కార్డు',
          hi: 'मनरेगा जॉब कार्ड'
        },
        description: {
          en: 'To claim 90 days of construction wage support.',
          te: '90 రోజుల కూలీ వేతనం పొందడానికి ఉపాధి హామీ కార్డు.',
          hi: 'मकान निर्माण में 90 दिनों की मजदूरी प्राप्त करने हेतु।'
        },
        is_mandatory: true
      }
    ],
    sources: [
      {
        source_id: 'src-pmay-1',
        scheme_id: 'pradhan-mantri-awas-yojana-gramin',
        source_url: 'https://www.myscheme.gov.in/schemes/pmay-g',
        source_type: 'MyScheme Portal',
        verified_by: 'MyScheme Portal',
        verification_status: 'Verified',
        verified_at: '2026-03-12'
      }
    ],
    translations: {
      te: {
        scheme_name: 'ప్రధాన మంత్రి ఆవాస్ యోజన - గ్రామీణ్ (PMAY-G)',
        short_name: 'పీఎం ఆవాస్ గ్రామీణ్',
        description: 'గ్రామీణ ప్రాంతాల్లో పక్కా ఇళ్లు లేని నిరుపేద కుటుంబాలకు పక్కా ఇల్లు నిర్మించుకోవడానికి ₹1.20 లక్షల నుండి ₹1.57 లక్షల వరకు ఆర్థిక సహాయం.',
        benefits: 'ఇంటి నిర్మాణానికి ₹1,20,000 నిధులు, ఉపాధి హామీ ద్వారా 90 రోజుల వేతనం మరియు మరుగుదొడ్డికి ₹12,000 సహాయం.'
      },
      hi: {
        scheme_name: 'प्रधानमंत्री आवास योजना - ग्रामीण (PMAY-G)',
        short_name: 'पीएम आवास ग्रामीण',
        description: 'ग्रामीण क्षेत्रों में कच्चे या जर्जर मकानों में रहने वाले बेघर परिवारों को पक्का मकान बनाने हेतु ₹1.20 लाख से ₹1.57 लाख तक की सीधी सहायता।',
        benefits: 'मकान निर्माण हेतु ₹1,20,000 (मैदानी) + ₹12,000 शौचालय सहायता + 90 दिनों की मनरेगा मजदूरी।'
      }
    }
  },
  {
    slug: 'rythu-bandhu-telangana',
    scheme_id: 'rythu-bandhu-telangana',
    scheme_name: 'Rythu Bandhu Scheme (Telangana)',
    short_title: 'Rythu Bandhu',
    short_name: 'Rythu Bandhu',
    level: 'State',
    government_level: 'State',
    state: 'Telangana',
    ministry: 'Department of Agriculture & Cooperation',
    department: 'Government of Telangana',
    beneficiary_type: 'Individual Farmer',
    target_beneficiaries: 'Landowning Pattadar Farmers in Telangana State',
    benefit_type: 'Cash',
    categories: 'Agriculture, Rural & Environment',
    category_id: 'agri',
    sub_categories: 'Crop Investment Support, Agri Input Subsidy',
    tags: ['telangana', 'state', 'farmer', 'rythu bandhu', 'dbt', 'agriculture'],
    brief_description: 'Telangana State investment support scheme providing ₹10,000 per acre per year (₹5,000 per crop season for Kharif and Rabi) directly to landholding pattadar farmers.',
    description: 'Telangana State investment support scheme providing ₹10,000 per acre per year (₹5,000 per crop season for Kharif and Rabi) directly to landholding pattadar farmers.',
    detailed_description: 'Rythu Bandhu (Agriculture Investment Support Scheme) is an innovative farmer empowerment program initiated by the Government of Telangana to relieve farmers from the clutches of informal moneylenders and ensure timely purchase of agricultural inputs like seeds, fertilizers, and pesticide sprays for Kharif and Rabi farming seasons.',
    benefits: '₹10,000 per acre per year (₹5,000 per acre for Yasangi/Rabi and ₹5,000 for Vaanakalam/Kharif) transferred electronically via DBT.',
    financial_benefit_amount: 10000,
    eligibility: 'Farmers who hold registered cultivable land in Telangana State and possess an active Pattadar Passbook issued through Dharani portal.',
    exclusions: 'Tenant farmers (cultivators without Pattadar titles); Non-agricultural lands; Lands acquired by government agencies.',
    application_mode: 'CSC / Meeseva',
    application_process: '1. Ensure land details are updated on Dharani portal (dharani.telangana.gov.in). 2. Submit Pattadar Passbook copy and Aadhaar seeded bank account details to local Agriculture Extension Officer (AEO) or nearest MeeSeva center. 3. Direct DBT payment is sanctioned per acre basis.',
    application_url: 'https://dharani.telangana.gov.in',
    documents_required: 'Telangana Pattadar Passbook (Dharani), Aadhaar Card, Bank Account Passbook (IFSC & Account number), Mobile Number.',
    references: 'http://rythubandhu.telangana.gov.in',
    scheme_open_date: '2018-05-10',
    scheme_close_date: 'Open Ended',
    application_deadline: getDaysOffsetIsoDate(21),
    dbt_scheme: true,
    faq_count: 6,
    source_url: 'https://www.myscheme.gov.in/schemes/rythu-bandhu',
    official_source_url: 'http://rythubandhu.telangana.gov.in',
    helpline: '1800-425-3502',
    status: 'Active',
    last_verified_at: '2026-03-18',
    verified_by: 'Telangana Agriculture Department',
    created_at: '2018-05-10',
    updated_at: '2026-03-18',
    faqs: [
      {
        faq_number: 1,
        question: 'Is there any ceiling on the acreage for Rythu Bandhu assistance?',
        answer: 'Assistance is calculated at ₹5,000 per acre per season for all cultivable agricultural acres held by the pattadar farmer as recorded in Dharani records.'
      }
    ],
    rules: [
      {
        rule_id: 'rb-1',
        scheme_id: 'rythu-bandhu-telangana',
        field_name: 'state',
        operator: 'EQUALS',
        expected_value: 'Telangana',
        logical_group: 1,
        is_mandatory: true,
        label: {
          en: 'Must be a resident and landholder in Telangana State',
          te: 'తెలంగాణ రాష్ట్రంలో భూమి కలిగిన నివాసి అయి ఉండాలి',
          hi: 'तेलंगाना राज्य में भूमिधारक निवासी होना चाहिए'
        },
        failure_reason: {
          en: 'This state-funded scheme is restricted to farmers with agricultural land in Telangana.',
          te: 'ఈ పథకం తెలంగాణ రాష్ట్రంలో వ్యవసాయ భూమి ఉన్న రైతులకు మాత్రమే వర్తిస్తుంది.',
          hi: 'यह योजना केवल तेलंगाना में कृषि भूमि धारक किसानों के लिए है।'
        }
      },
      {
        rule_id: 'rb-2',
        scheme_id: 'rythu-bandhu-telangana',
        field_name: 'is_farmer',
        operator: 'EQUALS',
        expected_value: true,
        logical_group: 1,
        is_mandatory: true,
        label: {
          en: 'Must be an active cultivator holding Pattadar passbook',
          te: 'పట్టాదారు పాస్‌బుక్ ఉన్న రైతు అయి ఉండాలి',
          hi: 'पट्टाधारक किसान होना आवश्यक है'
        }
      }
    ],
    documents: [
      {
        document_id: 'doc-rb-1',
        scheme_id: 'rythu-bandhu-telangana',
        document_name: {
          en: 'Dharani Pattadar Passbook',
          te: 'ధరణి పట్టాదారు పాస్‌బుక్',
          hi: 'धरणी पट्टादार पासबुक'
        },
        description: {
          en: 'Official title passbook issued by Telangana Revenue Department.',
          te: 'తెలంగాణ రెవెన్యూ శాఖ జారీ చేసిన పట్టాదారు పాస్‌బుక్.',
          hi: 'तेलंगाना राजस्व विभाग द्वारा जारी आधिकारिक पासबुक।'
        },
        is_mandatory: true
      }
    ],
    sources: [
      {
        source_id: 'src-rb-1',
        scheme_id: 'rythu-bandhu-telangana',
        source_url: 'https://www.myscheme.gov.in/schemes/rythu-bandhu',
        source_type: 'MyScheme Portal',
        verified_by: 'MyScheme Portal',
        verification_status: 'Verified',
        verified_at: '2026-03-18'
      }
    ],
    translations: {
      te: {
        scheme_name: 'రైతు బంధు పథకం (తెలంగాణ)',
        short_name: 'రైతు బంధు',
        description: 'తెలంగాణ రైతులకు ప్రతి ఎకరాకు సంవత్సరానికి ₹10,000 (వానకాలం ₹5,000 + యాసంగి ₹5,000) పెట్టుబడి సాయం నేరుగా బ్యాంక్ ఖాతాల్లో జమ చేయబడుతుంది.',
        benefits: 'ఎకరాకు ఏటా ₹10,000 చొప్పున నేరుగా బ్యాంక్ ఖాతాలో జమ.'
      },
      hi: {
        scheme_name: 'रैथु बंधु योजना (तेलंगाना)',
        short_name: 'रैथु बंधु',
        description: 'तेलंगाना राज्य के पट्टाधारक किसानों को प्रति एकड़ प्रति वर्ष ₹10,000 (खरीफ और रबी में ₹5,000 प्रति एकड़) की फसल निवेश सहायता।',
        benefits: 'प्रत्येक कृषि सीजन में ₹5,000 प्रति एकड़ की प्रत्यक्ष बैंक खाता सहायता।'
      }
    }
  },
  {
    slug: 'pm-svanidhi',
    scheme_id: 'pm-svanidhi',
    scheme_name: 'PM Street Vendor\'s AtmaNirbhar Nidhi',
    short_title: 'PM SVANidhi',
    short_name: 'PM SVANidhi',
    level: 'Central',
    government_level: 'Central',
    state: 'All India',
    ministry: 'Ministry of Housing and Urban Affairs',
    department: 'Urban Poverty Alleviation Division',
    beneficiary_type: 'Individual (Street Vendor)',
    target_beneficiaries: 'Urban Street Vendors, Hawkers, Thela-walas, and Service Providers',
    benefit_type: 'Subsidy / Micro-Credit',
    categories: 'Business & Entrepreneurship',
    category_id: 'business',
    sub_categories: 'Working Capital, Micro-loans',
    tags: ['street vendor', 'business', 'urban', 'micro loan', 'interest subsidy', 'digital cashback'],
    brief_description: 'Micro-credit scheme providing working capital loans up to ₹50,000 with 7% interest subsidy and cashback of up to ₹1,200 per year on digital transactions for street vendors.',
    description: 'Micro-credit scheme providing working capital loans up to ₹50,000 with 7% interest subsidy and cashback of up to ₹1,200 per year on digital transactions for street vendors.',
    detailed_description: 'PM SVANidhi was instituted to empower street vendors by providing collateral-free working capital micro-loans in graded tranches: First tranche up to ₹10,000 (1 year tenure), second tranche up to ₹20,000 on timely repayment, and third tranche up to ₹50,000. Early repayment incentives include an interest subsidy of 7% per annum credited quarterly.',
    benefits: 'Graded working capital loans (₹10,000 -> ₹20,000 -> ₹50,000), 7% annual interest subsidy, and up to ₹100 per month cashback on digital UPI merchant payments.',
    financial_benefit_amount: 50000,
    eligibility: 'Street vendors in urban areas possessing a Certificate of Vending (CoV) or Identity Card issued by Urban Local Bodies (ULBs) or vending survey recommendation letters.',
    exclusions: 'Vendors without ULB identification in peri-urban areas; Non-vending informal businesses.',
    application_mode: 'Online',
    application_process: '1. Visit pmsvanidhi.mohua.gov.in or PM SVANidhi mobile app. 2. Verify mobile number with Aadhaar. 3. Check Vending Survey status or ULB Certificate of Vending. 4. Choose preferred lending bank and submit.',
    application_url: 'https://pmsvanidhi.mohua.gov.in',
    documents_required: 'Aadhaar Card, Certificate of Vending (CoV) or Letter of Recommendation (LoR) from ULB/Municipality, Mobile Number linked with UPI.',
    references: 'https://pmsvanidhi.mohua.gov.in/Home/Guidelines',
    scheme_open_date: '2020-06-01',
    scheme_close_date: 'Open Ended',
    application_deadline: getDaysOffsetIsoDate(45),
    dbt_scheme: true,
    faq_count: 9,
    source_url: 'https://www.myscheme.gov.in/schemes/pm-svanidhi',
    official_source_url: 'https://pmsvanidhi.mohua.gov.in',
    helpline: '1800-11-1979',
    status: 'Active',
    last_verified_at: '2026-03-05',
    verified_by: 'Ministry of Housing and Urban Affairs',
    created_at: '2020-06-01',
    updated_at: '2026-03-05',
    faqs: [
      {
        faq_number: 1,
        question: 'Is any penalty charged for prepaying the loan before tenure?',
        answer: 'No! There is zero prepayment penalty, and repaying early makes you immediately eligible for the next higher loan tranche.'
      }
    ],
    rules: [
      {
        rule_id: 'sv-1',
        scheme_id: 'pm-svanidhi',
        field_name: 'age',
        operator: 'GREATER_EQUAL',
        expected_value: 18,
        logical_group: 1,
        is_mandatory: true,
        label: {
          en: 'Must be an adult street vendor (18+ years)',
          te: '18 ఏళ్లు పైబడిన వీధి వ్యాపారి అయి ఉండాలి',
          hi: '18 वर्ष से अधिक आयु का स्ट्रीट वेंडर होना चाहिए'
        }
      }
    ],
    documents: [
      {
        document_id: 'doc-sv-1',
        scheme_id: 'pm-svanidhi',
        document_name: {
          en: 'Certificate of Vending / ULB Letter',
          te: 'మున్సిపల్ వీధి వ్యాపార గుర్తింపు పత్రం',
          hi: 'शहरी निकाय वेंडिंग प्रमाण पत्र / पहचान पत्र'
        },
        description: {
          en: 'Issued by Town Vending Committee (TVC) or Municipal Corporation.',
          te: 'మున్సిపల్ కార్పొరేషన్ జారీ చేసిన వెండింగ్ సర్టిఫికెట్.',
          hi: 'नगर निगम या टीवीसी द्वारा जारी पहचान पत्र।'
        },
        is_mandatory: true
      }
    ],
    sources: [
      {
        source_id: 'src-sv-1',
        scheme_id: 'pm-svanidhi',
        source_url: 'https://www.myscheme.gov.in/schemes/pm-svanidhi',
        source_type: 'MyScheme Portal',
        verified_by: 'MyScheme Portal',
        verification_status: 'Verified',
        verified_at: '2026-03-05'
      }
    ],
    translations: {
      te: {
        scheme_name: 'పీఎం స్వనిధి (వీధి వ్యాపారుల ఆత్మనిర్భర్ నిధి)',
        short_name: 'పీఎం స్వనిధి',
        description: 'వీధి వ్యాపారులకు ఎటువంటి హామీ లేకుండా ₹10,000 నుండి ₹50,000 వరకు తక్కువ వడ్డీ రుణాలు మరియు డిజిటల్ చెల్లింపులపై క్యాష్‌బ్యాక్.',
        benefits: '₹10,000 నుండి ₹50,000 వరకు వ్యాపార మూలధన రుణం, 7% వడ్డీ రాయితీ మరియు సంవత్సరానికి ₹1,200 డిజిటల్ క్యాష్‌బ్యాక్.'
      },
      hi: {
        scheme_name: 'पीएम स्ट्रीट वेंडर्स आत्मनिर्भर निधि (पीएम स्वनिधि)',
        short_name: 'पीएम स्वनिधि',
        description: 'रेहड़ी-पटरी और ठेला लगाने वाले छोटे फुटपाथ दुकानदारों को बिना गारंटी ₹10,000 से ₹50,000 तक का सस्ता कार्यशील पूंजी ऋण।',
        benefits: '₹50,000 तक की 3 चरणों में ऋण सुविधा, 7% ब्याज सब्सिडी और ₹1,200 वार्षिक डिजिटल कैशबैक।'
      }
    }
  },
  {
    slug: 'post-matric-scholarship-sc-st',
    scheme_id: 'post-matric-scholarship-sc-st',
    scheme_name: 'Post Matric Scholarship for SC/ST Students',
    short_title: 'PMS-SC/ST',
    short_name: 'PMS-SC/ST',
    level: 'Central',
    government_level: 'Central',
    state: 'All India',
    ministry: 'Ministry of Social Justice and Empowerment',
    department: 'Department of Social Justice and Empowerment',
    beneficiary_type: 'Individual Student',
    target_beneficiaries: 'Scheduled Caste (SC) and Scheduled Tribe (ST) post-matric students',
    benefit_type: 'Cash / Scholarship',
    categories: 'Education & Learning',
    category_id: 'edu',
    sub_categories: 'Higher Education, Tuition Waiver, Maintenance Allowance',
    tags: ['scholarship', 'education', 'sc', 'st', 'post matric', 'student', 'tuition'],
    brief_description: 'Centrally sponsored scheme providing complete compulsory non-refundable fees reimbursement and monthly maintenance allowances to SC/ST students studying in class 11 onwards through PhD.',
    description: 'Centrally sponsored scheme providing complete compulsory non-refundable fees reimbursement and monthly maintenance allowances to SC/ST students studying in class 11 onwards through PhD.',
    detailed_description: 'The Post Matric Scholarship for SC/ST students provides comprehensive financial assistance to enable disadvantaged youth to pursue higher education. It covers 100% of compulsory course fees in government and recognized private universities, colleges, and polytechnics, plus academic maintenance stipends disbursed directly via DBT into student Aadhaar bank accounts.',
    benefits: '100% fee reimbursement of tuition and examination fees plus academic allowances up to ₹13,500 per year for hostellers and ₹7,000 for day scholars.',
    financial_benefit_amount: 50000,
    eligibility: 'Indian students belonging to Scheduled Caste (SC) or Scheduled Tribe (ST) pursuing post-matric courses in recognized institutions whose total parental/family annual income from all sources does not exceed ₹2,50,000.',
    exclusions: 'Students studying professional courses via open university or correspondence without regular attendance; Students holding full-time employment; Family annual income exceeding ₹2.5 Lakh.',
    application_mode: 'Online',
    application_process: '1. Register on National Scholarship Portal (scholarships.gov.in) with Aadhaar number. 2. Fill personal, academic, and caste certificate details. 3. Upload fee receipt and income certificate. 4. Institute nodal officer verifies application online.',
    application_url: 'https://scholarships.gov.in',
    documents_required: 'Caste Certificate (SC/ST issued by competent Revenue Authority), Income Certificate (below ₹2.5 Lakh), Previous examination marksheets, College Fee Receipt, Aadhaar linked Bank Account Passbook.',
    references: 'https://socialjustice.gov.in/schemes/post-matric-scholarship-sc-students',
    scheme_open_date: '2020-04-01',
    scheme_close_date: 'Open Ended',
    application_deadline: getDaysOffsetIsoDate(14),
    dbt_scheme: true,
    faq_count: 6,
    source_url: 'https://www.myscheme.gov.in/schemes/post-matric-sc',
    official_source_url: 'https://scholarships.gov.in',
    helpline: '0120-6619540',
    status: 'Active',
    last_verified_at: '2026-03-08',
    verified_by: 'Ministry of Social Justice',
    created_at: '2020-04-01',
    updated_at: '2026-03-08',
    faqs: [
      {
        faq_number: 1,
        question: 'What is the parental income ceiling for PMS-SC/ST?',
        answer: 'The total family annual income from all sources must not exceed ₹2,50,000 per annum.'
      }
    ],
    rules: [
      {
        rule_id: 'pms-1',
        scheme_id: 'post-matric-scholarship-sc-st',
        field_name: 'social_category',
        operator: 'IN_LIST',
        expected_value: ['SC', 'ST'],
        logical_group: 1,
        is_mandatory: true,
        label: {
          en: 'Must belong to Scheduled Caste (SC) or Scheduled Tribe (ST)',
          te: 'ఎస్సీ లేదా ఎస్టీ సామాజిక వర్గానికి చెందినవారై ఉండాలి',
          hi: 'अनुसूचित जाति (SC) या अनुसूचित जनजाति (ST) का होना आवश्यक है'
        },
        failure_reason: {
          en: 'Scheme is specifically reserved for SC and ST students.',
          te: 'ఈ స్కాలర్‌షిప్ ఎస్సీ మరియు ఎస్టీ విద్యార్థులకు మాత్రమే ప్రత్యేకించబడింది.',
          hi: 'यह योजना विशेष रूप से एससी और एसटी छात्रों के लिए आरक्षित है।'
        }
      },
      {
        rule_id: 'pms-2',
        scheme_id: 'post-matric-scholarship-sc-st',
        field_name: 'annual_income',
        operator: 'LESS_EQUAL',
        expected_value: 250000,
        logical_group: 1,
        is_mandatory: true,
        label: {
          en: 'Family annual income must not exceed ₹2,50,000',
          te: 'కుటుంబ వార్షిక ఆదాయం ₹2.5 లక్షల లోపు ఉండాలి',
          hi: 'पारिवारिक वार्षिक आय ₹2.50 लाख से कम होनी चाहिए'
        }
      }
    ],
    documents: [
      {
        document_id: 'doc-pms-1',
        scheme_id: 'post-matric-scholarship-sc-st',
        document_name: {
          en: 'SC / ST Caste Certificate',
          te: 'ఎస్సీ / ఎస్టీ కుల ధృవీకరణ పత్రం',
          hi: 'जाति प्रमाण पत्र (SC/ST)'
        },
        description: {
          en: 'Issued by Tahsildar / Revenue Divisional Officer.',
          te: 'తహశీల్దార్ లేదా ఆర్డీవో జారీ చేసిన కుల ధృవీకరణ పత్రం.',
          hi: 'सक्षम राजस्व अधिकारी द्वारा जारी वैध जाति प्रमाण पत्र।'
        },
        is_mandatory: true
      },
      {
        document_id: 'doc-pms-2',
        scheme_id: 'post-matric-scholarship-sc-st',
        document_name: {
          en: 'Income Certificate',
          te: 'ఆదాయ ధృవీకరణ పత్రం',
          hi: 'आय प्रमाण पत्र'
        },
        description: {
          en: 'Recent certificate showing annual family income under ₹2.5 Lakh.',
          te: 'కుటుంబ ఆదాయం ₹2.5 లక్షల లోపు ఉన్నట్లు తెలిపే తాజా ఆదాయ పత్రం.',
          hi: 'हालिया जारी आय प्रमाण पत्र (₹2.5 लाख से कम)।'
        },
        is_mandatory: true
      }
    ],
    sources: [
      {
        source_id: 'src-pms-1',
        scheme_id: 'post-matric-scholarship-sc-st',
        source_url: 'https://www.myscheme.gov.in/schemes/post-matric-sc',
        source_type: 'MyScheme Portal',
        verified_by: 'MyScheme Portal',
        verification_status: 'Verified',
        verified_at: '2026-03-08'
      }
    ],
    translations: {
      te: {
        scheme_name: 'ఎస్సీ/ఎస్టీ పోస్ట్ మెట్రిక్ స్కాలర్‌షిప్',
        short_name: 'పీఎంఎస్ ఎస్సీ/ఎస్టీ',
        description: 'ఇంటర్మీడియట్, డిగ్రీ, ఇంజనీరింగ్, పిజి చదివే ఎస్సీ, ఎస్టీ విద్యార్థులకు పూర్తి కాలేజ్ ఫీజు రీయింబర్స్‌మెంట్ మరియు హాస్టల్ మెయింటెనెన్స్ అలవెన్స్.',
        benefits: '100% ట్యూషన్ ఫీజు చెల్లింపు మరియు నెలకు మెయింటెనెన్స్ అలవెన్స్.'
      },
      hi: {
        scheme_name: 'एससी/एसटी छात्रों के लिए पोस्ट-मैट्रिक छात्रवृत्ति',
        short_name: 'पोस्ट-मैट्रिक छात्रवृत्ति',
        description: '11वीं कक्षा से उच्च शिक्षा एवं अनुसंधान तक की पढ़ाई करने वाले एससी एवं एसटी छात्रों को पूरी फीस प्रतिपूर्ति और मासिक भत्ता।',
        benefits: '100% गैर-वापसी योग्य शिक्षण शुल्क प्रतिपूर्ति एवं प्रति वर्ष ₹13,500 तक का छात्रवृत्ति भत्ता।'
      }
    }
  },
  {
    slug: 'aarogyasri-telangana',
    scheme_id: 'aarogyasri-telangana',
    scheme_name: 'Aarogyasri Health Scheme (Telangana)',
    short_title: 'Aarogyasri',
    short_name: 'Aarogyasri',
    level: 'State',
    government_level: 'State',
    state: 'Telangana',
    ministry: 'Medical, Health & Family Welfare Department',
    department: 'Aarogyasri Health Care Trust, Government of Telangana',
    beneficiary_type: 'Family',
    target_beneficiaries: 'BPL and White Ration Card holder families in Telangana',
    benefit_type: 'Health Cover',
    categories: 'Health & Wellness',
    category_id: 'health',
    sub_categories: 'Tertiary Medical Care, Cashless Hospitalization',
    tags: ['telangana', 'health', 'cashless', 'aarogyasri', 'hospital', 'surgery'],
    brief_description: 'Provides cashless tertiary healthcare and major surgical treatments up to ₹10 Lakh per BPL family per year in empaneled corporate and government hospitals in Telangana.',
    description: 'Provides cashless tertiary healthcare and major surgical treatments up to ₹10 Lakh per BPL family per year in empaneled corporate and government hospitals in Telangana.',
    detailed_description: 'Aarogyasri is Telangana\'s flagship health assurance initiative. The Government of Telangana raised the cashless treatment coverage limit to ₹10,00,000 per family per year, covering over 1,672 super-specialty medical therapies, cardiac surgeries, organ transplants, oncology procedures, and neurosurgery without any out-of-pocket financial burden for poor families.',
    benefits: 'Cashless medical and surgical care up to ₹10,00,000 per family per year, including free medicines, food, and follow-up consultation.',
    financial_benefit_amount: 1000000,
    eligibility: 'All families in Telangana possessing a Food Security Card (White Ration Card) or Aarogyasri BPL health card.',
    exclusions: 'Families covered under CGHS or ESIC; Private medical health insurance holders; Families not holding Telangana BPL Food Security Card.',
    application_mode: 'CSC / Meeseva',
    application_process: '1. Visit nearest government hospital or empaneled private hospital. 2. Approach Aarogyasri Helpdesk / Aarogya Mithra. 3. Present Food Security Card and Aadhaar for instant biometric verification. 4. Pre-authorization is approved within 2 hours.',
    application_url: 'https://aarogyasri.telangana.gov.in',
    documents_required: 'Telangana Food Security Card (White Ration Card), Aadhaar Card of patient and family head.',
    references: 'https://aarogyasri.telangana.gov.in/AarogyasriPortal',
    scheme_open_date: '2014-06-02',
    scheme_close_date: 'Open Ended',
    dbt_scheme: false,
    faq_count: 5,
    source_url: 'https://www.myscheme.gov.in/schemes/aarogyasri-ts',
    official_source_url: 'https://aarogyasri.telangana.gov.in',
    helpline: '104 / 1800-599-4455',
    status: 'Active',
    last_verified_at: '2026-03-14',
    verified_by: 'Telangana Aarogyasri Trust',
    created_at: '2014-06-02',
    updated_at: '2026-03-14',
    faqs: [
      {
        faq_number: 1,
        question: 'What is the maximum treatment limit under Aarogyasri in Telangana?',
        answer: 'The Government of Telangana increased the ceiling of Aarogyasri health cover to ₹10,00,000 (10 Lakhs) per family per year.'
      }
    ],
    rules: [
      {
        rule_id: 'as-1',
        scheme_id: 'aarogyasri-telangana',
        field_name: 'state',
        operator: 'EQUALS',
        expected_value: 'Telangana',
        logical_group: 1,
        is_mandatory: true,
        label: {
          en: 'Must reside in Telangana State with BPL Food Security Card',
          te: 'తెలంగాణలో నివసిస్తూ తెల్ల రేషన్ కార్డు కలిగి ఉండాలి',
          hi: 'तेलंगाना राज्य का निवासी व सफेद राशन कार्ड धारक होना चाहिए'
        }
      },
      {
        rule_id: 'as-2',
        scheme_id: 'aarogyasri-telangana',
        field_name: 'is_bpl_card_holder',
        operator: 'EQUALS',
        expected_value: true,
        logical_group: 1,
        is_mandatory: true,
        label: {
          en: 'Must hold valid BPL / Food Security card',
          te: 'చెల్లుబాటు అయ్యే ఆహార భద్రత కార్డు ఉండాలి',
          hi: 'वैध बीपीएल राशन कार्ड होना आवश्यक है'
        }
      }
    ],
    documents: [
      {
        document_id: 'doc-as-1',
        scheme_id: 'aarogyasri-telangana',
        document_name: {
          en: 'Food Security Card (White Ration Card)',
          te: 'ఆహార భద్రత కార్డు (తెల్ల రేషన్ కార్డు)',
          hi: 'खाद्य सुरक्षा कार्ड (सफेद राशन कार्ड)'
        },
        description: {
          en: 'Required for instant online verification at Aarogyasri kiosk.',
          te: 'ఆరోగ్యశ్రీ కేంద్రంలో తక్షణ ధృవీకరణ కోసం అవసరం.',
          hi: 'अस्पताल के आरोग्यश्री कियोस्क पर तत्काल सत्यापन हेतु।'
        },
        is_mandatory: true
      }
    ],
    sources: [
      {
        source_id: 'src-as-1',
        scheme_id: 'aarogyasri-telangana',
        source_url: 'https://www.myscheme.gov.in/schemes/aarogyasri-ts',
        source_type: 'MyScheme Portal',
        verified_by: 'MyScheme Portal',
        verification_status: 'Verified',
        verified_at: '2026-03-14'
      }
    ],
    translations: {
      te: {
        scheme_name: 'ఆరోగ్యశ్రీ పథకం (తెలంగాణ)',
        short_name: 'ఆరోగ్యశ్రీ',
        description: 'తెలంగాణ తెల్ల రేషన్ కార్డు ఉన్న పేద కుటుంబాలకు కార్పొరేట్ మరియు ప్రభుత్వ ఆసుపత్రుల్లో సంవత్సరానికి ₹10 లక్షల వరకు ఉచిత సూపర్ స్పెషాలిటీ వైద్య చికిత్స.',
        benefits: 'కుటుంబానికి ఏడాదికి ₹10,00,000 వరకు ఉచిత క్యాష్‌లెస్ వైద్యం మరియు ఉచిత మందులు.'
      },
      hi: {
        scheme_name: 'आरोग्यश्री स्वास्थ्य योजना (तेलंगाना)',
        short_name: 'आरोग्यश्री',
        description: 'तेलंगाना के सफेद राशन कार्ड धारक गरीब परिवारों को बड़े कॉर्पोरेट और सरकारी अस्पतालों में ₹10 लाख तक का मुफ्त इलाज।',
        benefits: 'प्रति परिवार प्रति वर्ष ₹10,00,000 तक मुफ्त कैशलेस अस्पताल चिकित्सा एवं दवाएं।'
      }
    }
  },
  {
    slug: 'mukhyamantri-kisan-sahay-yojana-gujarat',
    scheme_id: 'mukhyamantri-kisan-sahay-yojana-gujarat',
    scheme_name: 'Mukhyamantri Kisan Sahay Yojana (Gujarat)',
    short_title: 'MKSY',
    short_name: 'MKSY Gujarat',
    level: 'State',
    government_level: 'State',
    state: 'Gujarat',
    ministry: 'Agriculture, Farmers Welfare & Co-operation Department',
    department: 'Government of Gujarat',
    beneficiary_type: 'Farmer',
    target_beneficiaries: 'All Landholding Farmers of Gujarat State',
    benefit_type: 'Cash / Crop Compensation',
    categories: 'Agriculture, Rural & Environment',
    category_id: 'agri',
    sub_categories: 'Disaster Relief, Drought and Flood Assistance',
    tags: ['gujarat', 'state', 'farmer', 'crop compensation', 'disaster relief', 'dbt'],
    brief_description: 'Gujarat State disaster compensation scheme offering zero-premium crop loss compensation of up to ₹25,000 per hectare for drought, unseasonal rainfall, and flood damages directly into farmer bank accounts.',
    description: 'Gujarat State disaster compensation scheme offering zero-premium crop loss compensation of up to ₹25,000 per hectare for drought, unseasonal rainfall, and flood damages directly into farmer bank accounts.',
    detailed_description: 'Mukhyamantri Kisan Sahay Yojana is a special zero-premium crop protection scheme implemented by the Government of Gujarat. Unlike conventional crop insurance requiring premiums, farmers in Gujarat pay 0% premium. When natural calamities occur (drought with less than 28 days continuous dry spell, heavy rainfall of 25+ inches, or unseasonal rains), cash compensation is disbursed directly via DBT.',
    benefits: 'Zero premium required from farmers. Financial aid of ₹20,000 per hectare for 33% to 60% crop loss, and ₹25,000 per hectare for crop loss exceeding 60% (up to a maximum of 4 hectares).',
    financial_benefit_amount: 100000,
    eligibility: 'All landholding farmers registered in Gujarat Revenue Record 8-A and forest right titleholder tribal farmers in Gujarat.',
    exclusions: 'Land without agricultural registration in Gujarat 8-A records; Farmers outside Gujarat State jurisdiction.',
    application_mode: 'CSC / Meeseva',
    application_process: '1. Apply through e-Gram center at Village Panchayat level or via the e-Kalyan/AnyRoR portal. 2. Submit Gujarat 8-A land record number and Aadhaar. 3. District authorities conduct digital survey and sanction compensation directly to bank account.',
    application_url: 'https://anyror.gujarat.gov.in',
    documents_required: 'Aadhaar Card, Gujarat Revenue Record 8-A copy, Village Form 7/12 copy, Bank Passbook copy (Aadhaar-seeded).',
    references: 'https://ikhedut.gujarat.gov.in',
    scheme_open_date: '2020-08-10',
    scheme_close_date: 'Open Ended',
    application_deadline: getDaysOffsetIsoDate(28),
    dbt_scheme: true,
    faq_count: 5,
    source_url: 'https://www.myscheme.gov.in/schemes/mksy-gujarat',
    official_source_url: 'https://ikhedut.gujarat.gov.in',
    helpline: '1800-180-1551',
    status: 'Active',
    last_verified_at: '2026-03-16',
    verified_by: 'Gujarat Agriculture Department',
    created_at: '2020-08-10',
    updated_at: '2026-03-16',
    faqs: [
      {
        faq_number: 1,
        question: 'Do farmers need to pay any insurance premium under MKSY?',
        answer: 'No! Mukhyamantri Kisan Sahay Yojana is completely zero-premium. Farmers do not pay a single rupee as premium.'
      }
    ],
    rules: [
      {
        rule_id: 'mksy-1',
        scheme_id: 'mukhyamantri-kisan-sahay-yojana-gujarat',
        field_name: 'state',
        operator: 'EQUALS',
        expected_value: 'Gujarat',
        logical_group: 1,
        is_mandatory: true,
        label: {
          en: 'Must possess agricultural land in Gujarat State',
          te: 'గుజరాత్ రాష్ట్రంలో వ్యవసాయ భూమి కలిగి ఉండాలి',
          hi: 'गुजरात राज्य में कृषि भूमि होनी चाहिए'
        }
      },
      {
        rule_id: 'mksy-2',
        scheme_id: 'mukhyamantri-kisan-sahay-yojana-gujarat',
        field_name: 'is_farmer',
        operator: 'EQUALS',
        expected_value: true,
        logical_group: 1,
        is_mandatory: true,
        label: {
          en: 'Must be an active landowning cultivator',
          te: 'వ్యవసాయదారుడు అయి ఉండాలి',
          hi: 'पंजीकृत किसान होना आवश्यक है'
        }
      }
    ],
    documents: [
      {
        document_id: 'doc-mksy-1',
        scheme_id: 'mukhyamantri-kisan-sahay-yojana-gujarat',
        document_name: {
          en: 'Gujarat AnyRoR 7/12 & 8-A',
          te: 'గుజరాత్ 7/12 & 8-A భూమి రికార్డులు',
          hi: 'गुजरात भू-अभिलेख 7/12 एवं 8-अ'
        },
        description: {
          en: 'Official revenue records verifying land ownership in Gujarat.',
          te: 'గుజరాత్ భూమి యాజమాన్య పత్రాలు.',
          hi: 'गुजरात में भूमि स्वामित्व प्रमाणित करने वाला रिकॉर्ड।'
        },
        is_mandatory: true
      }
    ],
    sources: [
      {
        source_id: 'src-mksy-1',
        scheme_id: 'mukhyamantri-kisan-sahay-yojana-gujarat',
        source_url: 'https://www.myscheme.gov.in/schemes/mksy-gujarat',
        source_type: 'MyScheme Portal',
        verified_by: 'MyScheme Portal',
        verification_status: 'Verified',
        verified_at: '2026-03-16'
      }
    ],
    translations: {
      te: {
        scheme_name: 'ముఖ్యమంత్రి కిసాన్ సహాయ్ యోజన (గుజరాత్)',
        short_name: 'ఎంకేఎస్వై గుజరాత్',
        description: 'రైతులకు సున్నా ప్రీమియంతో వర్షాభావం, వరదలు మరియు అకాల వర్షాల వల్ల పంట నష్టపోయినప్పుడు హెక్టారుకు ₹25,000 వరకు నేరుగా నగదు పరిహారం అందించే పథకం.',
        benefits: 'సున్నా ప్రీమియం, పంట నష్టానికి హెక్టారుకు ₹20,000 నుండి ₹25,000 వరకు డిబిటి పరిహారం.'
      },
      hi: {
        scheme_name: 'मुख्यमंत्री किसान सहाय योजना (गुजरात)',
        short_name: 'एमकेएसवाई गुजरात',
        description: 'गुजरात के किसानों को बिना किसी प्रीमियम के सूखा, अतिवृष्टि व बेमौसम बारिश से फसल नुकसान पर ₹25,000 प्रति हेक्टेयर तक की सीधी आर्थिक सहायता।',
        benefits: 'शून्य प्रीमियम पर 33% से अधिक फसल नुकसान होने पर ₹25,000 प्रति हेक्टेयर तक डीबीटी मुआवजा।'
      }
    }
  },
  {
    slug: 'atal-pension-yojana',
    scheme_id: 'atal-pension-yojana',
    scheme_name: 'Atal Pension Yojana',
    short_title: 'APY',
    short_name: 'APY',
    level: 'Central',
    government_level: 'Central',
    state: 'All India',
    ministry: 'Ministry of Finance',
    department: 'Pension Fund Regulatory and Development Authority (PFRDA)',
    beneficiary_type: 'Individual',
    target_beneficiaries: 'Unorganized Sector Workers and all Indian Citizens aged 18 to 40 years',
    benefit_type: 'Cash / Guaranteed Monthly Pension',
    categories: 'Social Welfare & Pensions',
    category_id: 'social',
    sub_categories: 'Old Age Security, Pension',
    tags: ['pension', 'old age', 'social security', 'unorganized worker', 'apy', 'pfrda'],
    brief_description: 'Government of India guaranteed monthly pension scheme providing lifetime pension of ₹1,000 to ₹5,000 per month from age 60, with spouse continuance and corpus return to nominee.',
    description: 'Government of India guaranteed monthly pension scheme providing lifetime pension of ₹1,000 to ₹5,000 per month from age 60, with spouse continuance and corpus return to nominee.',
    detailed_description: 'Atal Pension Yojana (APY) was instituted to provide old age income security to unorganized sector workers and vulnerable citizens. Under the scheme, subscribers receive a guaranteed minimum monthly pension of ₹1,000, ₹2,000, ₹3,000, ₹4,000, or ₹5,000 after attaining the age of 60 years based on monthly contribution tier.',
    benefits: 'Guaranteed lifetime monthly pension of ₹1,000 to ₹5,000 from age 60, same monthly pension to spouse after subscriber demise, and return of entire accumulated corpus to nominee.',
    financial_benefit_amount: 60000,
    eligibility: 'Any Indian citizen aged between 18 and 40 years holding a savings bank account.',
    exclusions: 'Any citizen who is or has been an Income Tax payer under the Income-tax Act, 1961 as per updated rules.',
    application_mode: 'Online',
    application_process: '1. Approach your bank or post office branch where you have a savings account, or register via net banking. 2. Fill APY registration form with nominee details. 3. Set up auto-debit for monthly/quarterly contribution.',
    application_url: 'https://enps.nsdl.com',
    documents_required: 'Aadhaar Card, Savings Bank Account Passbook, Active Mobile Number.',
    references: 'https://www.pfrda.org.in',
    scheme_open_date: '2015-05-09',
    scheme_close_date: 'Open Ended',
    dbt_scheme: true,
    faq_count: 6,
    source_url: 'https://www.myscheme.gov.in/schemes/apy',
    official_source_url: 'https://enps.nsdl.com',
    helpline: '1800-110-069',
    status: 'Active',
    last_verified_at: '2026-03-02',
    verified_by: 'PFRDA',
    created_at: '2015-05-09',
    updated_at: '2026-03-02',
    faqs: [
      {
        faq_number: 1,
        question: 'Can an Income Tax payer join Atal Pension Yojana?',
        answer: 'No. As per Government of India guidelines, any citizen who is or has been an income tax payer is not eligible to join APY.'
      }
    ],
    rules: [
      {
        rule_id: 'apy-1',
        scheme_id: 'atal-pension-yojana',
        field_name: 'age',
        operator: 'GREATER_EQUAL',
        expected_value: 18,
        logical_group: 1,
        is_mandatory: true,
        label: {
          en: 'Age must be between 18 and 40 years',
          te: 'వయస్సు 18 నుండి 40 సంవత్సరాల మధ్య ఉండాలి',
          hi: 'आयु 18 से 40 वर्ष के बीच होनी चाहिए'
        }
      },
      {
        rule_id: 'apy-2',
        scheme_id: 'atal-pension-yojana',
        field_name: 'age',
        operator: 'LESS_EQUAL',
        expected_value: 40,
        logical_group: 1,
        is_mandatory: true,
        label: {
          en: 'Maximum joining age is 40 years',
          te: 'చేరడానికి గరిష్ట వయస్సు 40 సంవత్సరాలు',
          hi: 'योजना में शामिल होने की अधिकतम आयु 40 वर्ष है'
        }
      }
    ],
    documents: [
      {
        document_id: 'doc-apy-1',
        scheme_id: 'atal-pension-yojana',
        document_name: {
          en: 'Aadhaar Card & Bank Account',
          te: 'ఆధార్ కార్డు & బ్యాంకు ఖాతా',
          hi: 'आधार कार्ड एवं बैंक खाता'
        },
        description: {
          en: 'For auto-debit contribution deduction and PRAN generation.',
          te: 'నెలవారీ ఆటో డెబిట్ మరియు ప్రాన్ నంబర్ జారీ కొరకు.',
          hi: 'मासिक अंशदान ऑटो-डेबिट और प्रान सृजन हेतु।'
        },
        is_mandatory: true
      }
    ],
    sources: [
      {
        source_id: 'src-apy-1',
        scheme_id: 'atal-pension-yojana',
        source_url: 'https://www.myscheme.gov.in/schemes/apy',
        source_type: 'MyScheme Portal',
        verified_by: 'MyScheme Portal',
        verification_status: 'Verified',
        verified_at: '2026-03-02'
      }
    ],
    translations: {
      te: {
        scheme_name: 'అటల్ పెన్షన్ యోజన (APY)',
        short_name: 'అటల్ పెన్షన్',
        description: '18 నుండి 40 ఏళ్ల మధ్య ఉన్న భారతీయ పౌరులకు 60 ఏళ్లు నిండిన తర్వాత జీవితాంతం నెలకు ₹1,000 నుండి ₹5,000 వరకు ప్రభుత్వ గ్యారెంటీ పెన్షన్.',
        benefits: '60 ఏళ్ల తర్వాత నెలకు ₹1,000 నుండి ₹5,000 గ్యారెంటీ పింఛను మరియు జీవిత భాగస్వామికి రక్షణ.'
      },
      hi: {
        scheme_name: 'अटल पेंशन योजना (APY)',
        short_name: 'अटल पेंशन',
        description: '18 से 40 वर्ष के असंगठित क्षेत्र के कामगारों व नागरिकों को 60 वर्ष की आयु के बाद ₹1,000 से ₹5,000 प्रति माह की आजीवन सरकारी गारंटीड पेंशन।',
        benefits: '60 वर्ष की आयु से ₹1,000 से ₹5,000 प्रति माह गारंटीड आजीवन पेंशन व नॉमिनी को कॉर्पस वापसी।'
      }
    }
  },
  {
    slug: 'pradhan-mantri-fasal-bima-yojana',
    scheme_id: 'pradhan-mantri-fasal-bima-yojana',
    scheme_name: 'Pradhan Mantri Fasal Bima Yojana',
    short_title: 'PMFBY',
    short_name: 'PMFBY Crop Insurance',
    level: 'Central',
    government_level: 'Central',
    state: 'All India',
    ministry: 'Ministry of Agriculture and Farmers Welfare',
    department: 'Department of Agriculture and Farmers Welfare',
    beneficiary_type: 'Individual / Farmer',
    target_beneficiaries: 'All Farmers growing notified crops in notified areas including sharecroppers and tenant farmers',
    benefit_type: 'Insurance / Financial Security',
    categories: 'Agriculture, Rural & Environment',
    category_id: 'agri',
    sub_categories: 'Crop Insurance, Disaster Compensation',
    tags: ['farmer', 'crop insurance', 'agriculture', 'dbt', 'pmfby'],
    brief_description: 'Comprehensive crop insurance coverage against non-preventable natural risks from pre-sowing to post-harvest stages with minimal farmer premium rates.',
    description: 'Comprehensive crop insurance coverage against non-preventable natural risks from pre-sowing to post-harvest stages with minimal farmer premium rates (1.5% - 2%).',
    detailed_description: 'PMFBY provides comprehensive insurance coverage and financial support to farmers suffering crop loss or damage arising out of unforeseen events like drought, flood, inundation, pests, and unseasonal rains.',
    benefits: 'Comprehensive financial compensation up to ₹2,00,000 per hectare for crop failure or yield damage with only 1.5% to 2% premium paid by farmers.',
    financial_benefit_amount: 150000,
    eligibility: 'All farmers growing notified crops in a notified area during the season who have insurable interest in the crop.',
    exclusions: 'Losses due to war and nuclear risks, malicious damage, and preventable perils.',
    application_mode: 'Online',
    application_process: '1. Visit pmfby.gov.in -> Farmer Corner. 2. Enter Aadhaar and mobile number. 3. Enter land details (survey/khasra number) and crop sown. 4. Pay nominal premium online or via CSC.',
    application_url: 'https://pmfby.gov.in',
    documents_required: 'Aadhaar Card, Land Possession Certificate / RoR / Sowing Certificate, Bank Account Passbook, Sowing Declaration.',
    references: 'https://pmfby.gov.in/pdf/Revised_Operational_Guidelines.pdf',
    scheme_open_date: '2016-01-13',
    scheme_close_date: 'Open Ended',
    application_deadline: getDaysOffsetIsoDate(7),
    dbt_scheme: true,
    faq_count: 5,
    source_url: 'https://www.myscheme.gov.in/schemes/pmfby',
    official_source_url: 'https://pmfby.gov.in',
    helpline: '1800-180-1551 / 14447',
    status: 'Active',
    last_verified_at: '2026-03-20',
    verified_by: 'Ministry of Agriculture',
    created_at: '2016-01-13',
    updated_at: '2026-03-20',
    faqs: [
      {
        faq_number: 1,
        question: 'What is the maximum premium rate payable by farmers under PMFBY?',
        answer: 'Farmers pay only 2% for Kharif food and oilseed crops, 1.5% for Rabi food and oilseed crops, and 5% for annual commercial/horticultural crops.'
      },
      {
        faq_number: 2,
        question: 'Can non-loanee and tenant farmers also enroll in PMFBY?',
        answer: 'Yes! Both loanee and non-loanee farmers, including tenant farmers and sharecroppers with sowing certificates, can enroll.'
      }
    ],
    rules: [
      {
        rule_id: 'pmfby-1',
        scheme_id: 'pradhan-mantri-fasal-bima-yojana',
        field_name: 'is_farmer',
        operator: 'EQUALS',
        expected_value: true,
        logical_group: 1,
        is_mandatory: true,
        label: {
          en: 'Must be an active cultivator or farmer',
          te: 'వ్యవసాయదారుడు లేదా రైతు అయి ఉండాలి',
          hi: 'सक्रिय किसान होना अनिवार्य है'
        },
        failure_reason: {
          en: 'Scheme is exclusively for cultivating farmers.',
          te: 'రైతులకు మాత్రమే ఈ పంట బీమా పథకం వర్తిస్తుంది.',
          hi: 'यह योजना केवल खेती करने वाले किसानों के लिए है।'
        }
      }
    ],
    documents: [
      {
        document_id: 'doc-pmfby-1',
        scheme_id: 'pradhan-mantri-fasal-bima-yojana',
        document_name: {
          en: 'Aadhaar Card',
          te: 'ఆధార్ కార్డు',
          hi: 'आधार कार्ड'
        },
        description: {
          en: 'Aadhaar identity verification.',
          te: 'గుర్తింపు ధృవీకరణ.',
          hi: 'पहचान सत्यापन।'
        },
        is_mandatory: true
      }
    ],
    sources: [
      {
        source_id: 'src-pmfby-1',
        scheme_id: 'pradhan-mantri-fasal-bima-yojana',
        source_url: 'https://pmfby.gov.in',
        source_type: 'Ministry Portal',
        verified_by: 'Ministry of Agriculture',
        verification_status: 'Verified',
        verified_at: '2026-03-20'
      }
    ],
    translations: {
      te: {
        scheme_name: 'ప్రధాన మంత్రి ఫసల్ బీమా యోజన (PMFBY)',
        short_name: 'పంట బీమా',
        description: 'రైతులకు విత్తనాలు నాటినప్పటి నుండి కోత అనంతరం వరకు ప్రకృతి విపత్తుల వల్ల జరిగే పంట నష్టానికి పూర్తి బీమా పరిహారం లభిస్తుంది.',
        benefits: 'ఎకరాకు గరిష్ట పరిహారం మరియు కేవలం 1.5% - 2% స్వల్ప ప్రీమియం చెల్లింపు.'
      },
      hi: {
        scheme_name: 'प्रधानमंत्री फसल बीमा योजना (PMFBY)',
        short_name: 'फसल बीमा',
        description: 'प्राकृतिक आपदाओं, कीटों व रोगों से फसल क्षति होने पर किसानों को व्यापक बीमा आवरण एवं त्वरित वित्तीय सुरक्षा प्रदान की जाती है।',
        benefits: 'मात्र 1.5% से 2% प्रीमियम पर बुआई से कटाई बाद तक संपूर्ण फसल नुकसान की भरपाई।'
      }
    }
  }
];
