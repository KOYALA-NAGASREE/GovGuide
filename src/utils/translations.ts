import { Language, LanguageMeta } from '../types';

export const INDIAN_LANGUAGES: LanguageMeta[] = [
  { code: 'en', name: 'English', nativeName: 'English', script: 'Latin', bcp47: 'en-IN' },
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी', script: 'Devanagari', bcp47: 'hi-IN' },
  { code: 'te', name: 'Telugu', nativeName: 'తెలుగు', script: 'Telugu', bcp47: 'te-IN' },
  { code: 'ta', name: 'Tamil', nativeName: 'தமிழ்', script: 'Tamil', bcp47: 'ta-IN' },
  { code: 'bn', name: 'Bengali', nativeName: 'বাংলা', script: 'Bengali', bcp47: 'bn-IN' },
  { code: 'mr', name: 'Marathi', nativeName: 'मराठी', script: 'Devanagari', bcp47: 'mr-IN' },
  { code: 'gu', name: 'Gujarati', nativeName: 'ગુજરાતી', script: 'Gujarati', bcp47: 'gu-IN' },
  { code: 'kn', name: 'Kannada', nativeName: 'ಕನ್ನಡ', script: 'Kannada', bcp47: 'kn-IN' },
  { code: 'ml', name: 'Malayalam', nativeName: 'മലയാളം', script: 'Malayalam', bcp47: 'ml-IN' },
  { code: 'or', name: 'Odia', nativeName: 'ଓଡ଼ିଆ', script: 'Odia', bcp47: 'or-IN' },
  { code: 'pa', name: 'Punjabi', nativeName: 'ਪੰਜਾਬੀ', script: 'Gurmukhi', bcp47: 'pa-IN' },
  { code: 'as', name: 'Assamese', nativeName: 'অসমীয়া', script: 'Bengali', bcp47: 'as-IN' },
  { code: 'ur', name: 'Urdu', nativeName: 'اردو', script: 'Perso-Arabic', bcp47: 'ur-IN' },
  { code: 'sa', name: 'Sanskrit', nativeName: 'संस्कृतम्', script: 'Devanagari', bcp47: 'sa-IN' },
  { code: 'mai', name: 'Maithili', nativeName: 'मैथिली', script: 'Devanagari', bcp47: 'mai-IN' },
  { code: 'sat', name: 'Santali', nativeName: 'ᱥᱟᱱᱛᱟᱲᱤ', script: 'Ol Chiki', bcp47: 'sat-IN' },
  { code: 'ks', name: 'Kashmiri', nativeName: 'कॉशुर / کٲشُر', script: 'Perso-Arabic/Devanagari', bcp47: 'ks-IN' },
  { code: 'ne', name: 'Nepali', nativeName: 'नेपाली', script: 'Devanagari', bcp47: 'ne-NP' },
  { code: 'kok', name: 'Konkani', nativeName: 'कोंकणी', script: 'Devanagari', bcp47: 'kok-IN' },
  { code: 'sd', name: 'Sindhi', nativeName: 'سنڌي / सिन्धी', script: 'Perso-Arabic/Devanagari', bcp47: 'sd-IN' },
  { code: 'doi', name: 'Dogri', nativeName: 'डोगरी', script: 'Devanagari', bcp47: 'doi-IN' },
  { code: 'mni', name: 'Manipuri', nativeName: 'মৈতৈলোন্', script: 'Meetei Mayek', bcp47: 'mni-IN' },
  { code: 'brx', name: 'Bodo', nativeName: 'बड़ो', script: 'Devanagari', bcp47: 'brx-IN' }
];

export interface TranslationDictionary {
  app_title: string;
  app_subtitle: string;
  tagline: string;
  find_for_me: string;
  find_for_me_sub: string;
  search_schemes: string;
  browse_categories: string;
  scheme_comparison: string;
  saved_schemes: string;
  deadlines: string;
  admin_portal: string;
  disclaimer_banner: string;
  last_verified: string;
  ministry: string;
  level: string;
  state: string;
  category: string;
  benefits: string;
  eligibility_rules: string;
  documents_needed: string;
  application_mode: string;
  apply_official: string;
  verify_source: string;
  audio_listen: string;
  audio_stop: string;
  voice_search: string;
  voice_listening: string;
  clear_filters: string;
  matching_score: string;
  missing_info: string;
  satisfied_conditions: string;
  unsatisfied_conditions: string;
  compare_action: string;
  comparing_title: string;
  save_scheme: string;
  remove_saved: string;
  report_issue: string;
  feedback_title: string;
  all_schemes: string;
  guest_badge: string;
  login_btn: string;
  logout_btn: string;
  ai_assistant: string;
  ask_ai: string;
  ask_placeholder: string;
  recent_searches: string;
  clear_history: string;
  expiring_soon: string;
  days_left: string;
  official_portal_link: string;
  view_official_guidelines: string;
  [key: string]: string;
}

const BASE_EN: TranslationDictionary = {
  app_title: 'GovGuide',
  app_subtitle: 'Government Welfare Scheme Information Portal',
  tagline: 'Discover Central and State welfare schemes, verify your exact eligibility, track deadlines, and access direct official portals.',
  find_for_me: 'Check My Eligibility',
  find_for_me_sub: 'Interactive rule-based matching questionnaire',
  search_schemes: 'Search Schemes',
  browse_categories: 'Browse Categories',
  scheme_comparison: 'Compare Schemes',
  saved_schemes: 'Saved Schemes',
  deadlines: 'Deadlines & Cycles',
  admin_portal: 'Admin Portal',
  disclaimer_banner: 'Information Notice: GovGuide is an independent student-developed information platform. Final eligibility and benefit approval rest solely with the concerned government authorities.',
  last_verified: 'Checked on',
  ministry: 'Ministry / Dept',
  level: 'Govt Level',
  state: 'State',
  category: 'Category',
  benefits: 'Key Benefits',
  eligibility_rules: 'Eligibility Criteria',
  documents_needed: 'Required Documents',
  application_mode: 'Application Mode',
  apply_official: 'Apply on Official Government Portal',
  verify_source: 'Government Source & Guidelines',
  audio_listen: 'Listen to Scheme (Audio)',
  audio_stop: 'Stop Audio',
  voice_search: 'Voice Search',
  voice_listening: 'Listening... Please speak your query',
  clear_filters: 'Clear Filters',
  matching_score: 'Eligibility Match',
  missing_info: 'Information Required',
  satisfied_conditions: 'Conditions Satisfied',
  unsatisfied_conditions: 'Conditions Not Met',
  compare_action: 'Add to Compare',
  comparing_title: 'Scheme Comparison Matrix',
  save_scheme: 'Save Scheme',
  remove_saved: 'Remove',
  report_issue: 'Report Issue / Feedback',
  feedback_title: 'Report Outdated or Incorrect Information',
  all_schemes: 'All Schemes',
  guest_badge: 'Citizen Mode (Direct Access)',
  login_btn: 'Sign In / Register',
  logout_btn: 'Sign Out',
  ai_assistant: 'GovGuide AI Assistant',
  ask_ai: 'Ask GovGuide AI',
  ask_placeholder: 'Ask about any scheme, check eligibility, compare benefits, or find subsidies...',
  recent_searches: 'Recent Searches',
  clear_history: 'Clear History',
  expiring_soon: 'Expiring Soon (≤ 30 Days)',
  days_left: 'days remaining',
  official_portal_link: 'Direct Ministry Application Link',
  view_official_guidelines: 'View Official Gazette / Guidelines'
};

const BASE_HI: TranslationDictionary = {
  ...BASE_EN,
  app_title: 'गवगाइड (GovGuide)',
  app_subtitle: 'सरकारी कल्याणकारी योजनाओं की जानकारी पोर्टल',
  tagline: 'केंद्र एवं राज्य सरकार की कल्याणकारी योजनाएं खोजें, पात्रता जांचें, अंतिम तिथियां देखें और सीधे आधिकारिक पोर्टल से जुड़ें।',
  find_for_me: 'मेरी पात्रता जांचें',
  find_for_me_sub: 'नियम आधारित त्वरित पात्रता मूल्यांकन फॉर्म',
  search_schemes: 'योजनाएं खोजें',
  browse_categories: 'श्रेणी अनुसार देखें',
  scheme_comparison: 'योजना तुलना',
  saved_schemes: 'सहेजी गई योजनाएं',
  deadlines: 'अंतिम तिथियां व चक्र',
  admin_portal: 'प्रशासक पोर्टल',
  disclaimer_banner: 'सूचना: गवगाइड एक स्वतंत्र छात्र-निर्मित सूचना मंच है। योजना की जानकारी केवल जागरूकता और मार्गदर्शन के लिए है। अंतिम स्वीकृति संबंधित सरकारी विभाग द्वारा ही दी जाती है।',
  last_verified: 'जांच तिथि',
  ministry: 'मंत्रालय / विभाग',
  level: 'सरकारी स्तर',
  state: 'राज्य',
  category: 'श्रेणी',
  benefits: 'मुख्य लाभ',
  eligibility_rules: 'पात्रता मानदंड',
  documents_needed: 'आवश्यक दस्तावेज',
  application_mode: 'आवेदन का माध्यम',
  apply_official: 'आधिकारिक सरकारी पोर्टल पर आवेदन करें',
  verify_source: 'सरकारी स्रोत व दिशानिर्देश',
  audio_listen: 'योजना विवरण सुनें (ऑडियो)',
  audio_stop: 'ऑडियो रोकें',
  voice_search: 'आवाज से खोजें',
  voice_listening: 'सुन रहे हैं... कृपया बोलें',
  clear_filters: 'फ़िल्टर हटाएं',
  matching_score: 'पात्रता प्रतिशत',
  missing_info: 'अतिरिक्त जानकारी आवश्यक',
  satisfied_conditions: 'संतुष्ट शर्तें',
  unsatisfied_conditions: 'असंतोषजनक शर्तें',
  compare_action: 'तुलना में जोड़ें',
  comparing_title: 'योजना तुलना तालिका',
  save_scheme: 'योजना सहेजें',
  remove_saved: 'हटाएं',
  report_issue: 'गलत जानकारी की रिपोर्ट करें',
  feedback_title: 'त्रुटि या पुराने लिंक की सूचना दें',
  all_schemes: 'सभी योजनाएं',
  guest_badge: 'नागरिक मोड (सीधा प्रवेश)',
  login_btn: 'साइन इन / पंजीकरण',
  logout_btn: 'लॉग आउट',
  ai_assistant: 'गवगाइड एआई सहायक',
  ask_ai: 'गवगाइड एआई से पूछें',
  ask_placeholder: 'किसी भी योजना, पात्रता, लाभ या आवेदन प्रक्रिया के बारे में पूछें...',
  recent_searches: 'हाल की खोजें',
  clear_history: 'इतिहास हटाएं',
  expiring_soon: 'शीघ्र समाप्त (≤ 30 दिन)',
  days_left: 'दिन शेष',
  official_portal_link: 'सीधा मंत्रालय आवेदन लिंक',
  view_official_guidelines: 'आधिकारिक राजपत्र व दिशानिर्देश'
};

const BASE_TE: TranslationDictionary = {
  ...BASE_EN,
  app_title: 'గవ్‌గైడ్ (GovGuide)',
  app_subtitle: 'ప్రభుత్వ సంక్షేమ పథకాల సమాచార వేదిక',
  tagline: 'కేంద్ర, రాష్ట్ర సంక్షేమ పథకాలను కనుగొనండి, మీ అర్హతలను పరిశీలించండి, గడువులను తెలుసుకోండి మరియు నేరుగా అధికారిక పోర్టల్‌లో దరఖాస్తు చేసుకోండి.',
  find_for_me: 'నా అర్హతను పరిశీలించండి',
  find_for_me_sub: 'నిబంధనల ఆధారిత అర్హత ప్రశ్నల పట్టిక',
  search_schemes: 'పథకాలను శోధించండి',
  browse_categories: 'విభాగాల వారీగా పథకాలు',
  scheme_comparison: 'పథకాల పోలిక',
  saved_schemes: 'సేవ్ చేసిన పథకాలు',
  deadlines: 'దరఖాస్తు గడువులు',
  admin_portal: 'అడ్మిన్ డాష్‌బోర్డ్',
  disclaimer_banner: 'సమాచార గమనిక: గవ్‌గైడ్ విద్యార్థులు రూపొందించిన స్వతంత్ర సమాచార వేదిక. తుది అర్హత మరియు మంజూరు సంబంధిత ప్రభుత్వ అధికారుల ఆధీనంలో ఉంటుంది.',
  last_verified: 'పరిశీలించిన తేదీ',
  ministry: 'మంత్రిత్వ శాఖ / విభాగం',
  level: 'ప్రభుత్వ స్థాయి',
  state: 'రాష్ట్రం',
  category: 'విభాగం',
  benefits: 'లభించే ప్రయోజనాలు',
  eligibility_rules: 'అర్హత నిబంధనలు',
  documents_needed: 'కావలసిన పత్రాలు',
  application_mode: 'దరఖాస్తు విధానం',
  apply_official: 'అధికారిక ప్రభుత్వ పోర్టల్‌లో దరఖాస్తు',
  verify_source: 'ప్రభుత్వ మూలం & మార్గదర్శకాలు',
  audio_listen: 'సమాచారం వినండి (ఆడియో)',
  audio_stop: 'వినడం ఆపండి',
  voice_search: 'వాయిస్ శోధన',
  voice_listening: 'వింటున్నాము... మాట్లాడండి',
  clear_filters: 'ఫిల్టర్లు తొలగించు',
  matching_score: 'అర్హత శాతం',
  missing_info: 'కావలసిన వివరాలు',
  satisfied_conditions: 'పూర్తయిన నిబంధనలు',
  unsatisfied_conditions: 'సరిపోలని నిబంధనలు',
  compare_action: 'పోల్చి చూడండి',
  comparing_title: 'పథకాల పోలిక పట్టిక',
  save_scheme: 'పథకాన్ని దాచండి',
  remove_saved: 'తొలగించు',
  report_issue: 'సమస్యను నివేదించండి',
  feedback_title: 'సరికాని సమాచారాన్ని లేదా తప్పులను తెలియజేయండి',
  all_schemes: 'అన్ని పథకాలు',
  guest_badge: 'పౌర సేవ (డైరెక్ట్ యాక్సెస్)',
  login_btn: 'లాగిన్ / రిజిస్టర్',
  logout_btn: 'లాగౌట్',
  ai_assistant: 'ఏఐ సంక్షేమ సహాయకుడు',
  ask_ai: 'గవ్‌గైడ్ ఏఐని అడగండి',
  ask_placeholder: 'పథకాలు, అర్హతలు, పోలికలు లేదా దరఖాస్తు విధానం గురించి అడగండి...',
  recent_searches: 'ఇటీవలి శోధనలు',
  clear_history: 'క్లియర్ చేయండి',
  expiring_soon: 'త్వరలో ముగిసేవి (≤ 30 రోజులు)',
  days_left: 'రోజులు మిగిలి ఉన్నాయి',
  official_portal_link: 'మంత్రిత్వ శాఖ డైరెక్ట్ లింక్',
  view_official_guidelines: 'అధికారిక జీవో మార్గదర్శకాలు'
};

const BASE_TA: TranslationDictionary = {
  ...BASE_EN,
  app_title: 'கவ்கைட் (GovGuide)',
  app_subtitle: 'அரசு நலத்திட்டங்களின் தகவல் தளம்',
  tagline: 'மத்திய மற்றும் மாநில நலத்திட்டங்களைக் கண்டறியவும், தகுதியைச் சரிபார்க்கவும், அதிகாரப்பூர்வ போர்ட்டல்களில் விண்ணப்பிக்கவும்.',
  find_for_me: 'எனது தகுதியைச் சரிபார்க்கவும்',
  search_schemes: 'திட்டங்களைத் தேடுங்கள்',
  browse_categories: 'வகைகளின்படி உலாவுக',
  scheme_comparison: 'திட்டங்களை ஒப்பிடுக',
  saved_schemes: 'சேமிக்கப்பட்ட திட்டங்கள்',
  deadlines: 'விண்ணப்ப காலக்கெடு',
  benefits: 'முக்கிய நன்மைகள்',
  eligibility_rules: 'தகுதி வரம்புகள்',
  documents_needed: 'தேவையான ஆவணங்கள்',
  apply_official: 'அதிகாரப்பூர்வ அரசு தளத்தில் விண்ணப்பிக்கவும்',
  verify_source: 'அரசு அரசாணை மற்றும் வழிகாட்டுதல்கள்',
  audio_listen: 'கேட்கவும் (ஆடியோ)',
  audio_stop: 'நிறுத்துக',
  recent_searches: 'சமீபத்திய தேடல்கள்',
  clear_history: 'வரலாற்றை அழிக்கவும்',
  expiring_soon: 'விரைவில் முடிவடைகிறது (≤ 30 நாட்கள்)',
  days_left: 'நாட்கள் மீதமுள்ளன'
};

const BASE_BN: TranslationDictionary = {
  ...BASE_EN,
  app_title: 'গভগাইড (GovGuide)',
  app_subtitle: 'সরকারি কল্যাণমূলক প্রকল্পের তথ্য পোর্টাল',
  tagline: 'কেন্দ্র ও রাজ্য সরকারের কল্যাণমূলক প্রকল্প খুঁজুন, যোগ্যতা যাচাই করুন এবং সরাসরি আবেদন করুন।',
  find_for_me: 'আমার যোগ্যতা যাচাই করুন',
  search_schemes: 'প্রকল্প খুঁজুন',
  browse_categories: 'বিভাগ অনুযায়ী দেখুন',
  scheme_comparison: 'প্রকল্প তুলনা',
  saved_schemes: 'সংরক্ষিত প্রকল্প',
  deadlines: 'আবেদনের সময়সীমা',
  benefits: 'প্রধান সুবিধা',
  eligibility_rules: 'যোগ্যতার নিয়মাবলী',
  documents_needed: 'প্রয়োজনীয় নথিপত্র',
  apply_official: 'অফিসিয়াল সরকারি পোর্টালে আবেদন করুন',
  verify_source: 'সরকারি নির্দেশিকা ও গেজেট',
  audio_listen: 'শুনুন (অডিও)',
  audio_stop: 'থামুন',
  recent_searches: 'সাম্প্রতিক অনুসন্ধান',
  clear_history: 'ইতিহাস মুছুন',
  expiring_soon: 'শীঘ্রই শেষ হবে (≤ ৩০ দিন)',
  days_left: 'দিন বাকি'
};

const BASE_MR: TranslationDictionary = {
  ...BASE_EN,
  app_title: 'गव्हगाईड (GovGuide)',
  app_subtitle: 'शासकीय कल्याणकारी योजना माहिती पोर्टल',
  tagline: 'केंद्र आणि राज्य सरकारच्या योजना शोधा, पात्रता तपासा आणि थेट अधिकृत पोर्टलवर अर्ज करा.',
  find_for_me: 'माझी पात्रता तपासा',
  search_schemes: 'योजना शोधा',
  browse_categories: 'वर्गवारीनुसार योजना',
  scheme_comparison: 'योजनांची तुलना',
  saved_schemes: 'जतन केलेल्या योजना',
  deadlines: 'अंतिम मुदत व चक्र',
  benefits: 'प्रमुख फायदे',
  eligibility_rules: 'पात्रतेचे निकष',
  documents_needed: 'आवश्यक कागदपत्रे',
  apply_official: 'अधिकृत सरकारी पोर्टलवर अर्ज करा',
  verify_source: 'अधिकृत शासन निर्णय व मार्गदर्शक तत्त्वे',
  audio_listen: 'माहिती ऐका (ऑडिओ)',
  audio_stop: 'थांबवा',
  recent_searches: 'अलीकडील शोध',
  clear_history: 'इतिहास हटवा',
  expiring_soon: 'लवकरच समाप्त (≤ ३० दिवस)',
  days_left: 'दिवस शिल्लक'
};

const BASE_GU: TranslationDictionary = {
  ...BASE_EN,
  app_title: 'ગવગાઈડ (GovGuide)',
  app_subtitle: 'સરકારી કલ્યાણકારી યોજનાઓનું માહિતી પોર્ટલ',
  tagline: 'કેન્દ્ર અને રાજ્ય સરકારની યોજનાઓ શોધો, યોગ્યતા ચકાસો અને સત્તાવાર પોર્ટલ પર અરજી કરો.',
  find_for_me: 'મારી યોગ્યતા ચકાસો',
  search_schemes: 'યોજનાઓ શોધો',
  browse_categories: 'શ્રેણી મુજબ જુઓ',
  scheme_comparison: 'યોજના સરખામણી',
  saved_schemes: 'સાચવેલી યોજનાઓ',
  deadlines: 'અરજીની અંતિમ તારીખ',
  benefits: 'મુખ્ય લાભો',
  eligibility_rules: 'પાત્રતા માપદંડ',
  documents_needed: 'જરૂરી દસ્તાવેજો',
  apply_official: 'સત્તાવાર સરકારી પોર્ટલ પર અરજી કરો',
  verify_source: 'સત્તાવાર સરકારી પરિપત્ર અને નિયમો',
  audio_listen: 'વિગતો સાંભળો (ઓડિયો)',
  audio_stop: 'બંધ કરો',
  recent_searches: 'તાજેતરની શોધ',
  clear_history: 'ઇતિહાસ સાફ કરો',
  expiring_soon: 'ટૂંક સમયમાં સમાપ્ત (≤ ૩૦ દિવસ)',
  days_left: 'દિવસ બાકી'
};

const BASE_KN: TranslationDictionary = {
  ...BASE_EN,
  app_title: 'ಗವ್‌ಗೈಡ್ (GovGuide)',
  app_subtitle: 'ಸರ್ಕಾರಿ ಕಲ್ಯಾಣ ಯೋಜನೆಗಳ ಮಾಹಿತಿ ಪೋರ್ಟಲ್',
  tagline: 'ಕೇಂದ್ರ ಮತ್ತು ರಾಜ್ಯ ಸರ್ಕಾರಿ ಯೋಜನೆಗಳನ್ನು ಅನ್ವೇಷಿಸಿ, ಅರ್ಹತೆಯನ್ನು ಪರಿಶೀಲಿಸಿ ಮತ್ತು ಅಧಿಕೃತವಾಗಿ ಅರ್ಜಿ ಸಲ್ಲಿಸಿ.',
  find_for_me: 'ನನ್ನ ಅರ್ಹತೆ ಪರಿಶೀಲಿಸಿ',
  search_schemes: 'ಯೋಜನೆಗಳನ್ನು ಹುಡುಕಿ',
  browse_categories: 'ವರ್ಗವಾರು ಯೋಜನೆಗಳು',
  scheme_comparison: 'ಯೋಜನೆಗಳ ಹೋಲಿಕೆ',
  saved_schemes: 'ಉಳಿಸಿದ ಯೋಜನೆಗಳು',
  deadlines: 'ಅರ್ಜಿ ಸಲ್ಲಿಸುವ ಗಡುವು',
  benefits: 'ಪ್ರಮುಖ ಪ್ರಯೋಜನಗಳು',
  eligibility_rules: 'ಅರ್ಹತಾ ನಿಯಮಗಳು',
  documents_needed: 'ಅಗತ್ಯವಿರುವ ದಾಖಲೆಗಳು',
  apply_official: 'ಅಧಿಕೃತ ಸರ್ಕಾರಿ ಪೋರ್ಟಲ್‌ನಲ್ಲಿ ಅರ್ಜಿ ಸಲ್ಲಿಸಿ',
  verify_source: 'ಅಧಿಕೃತ ಗೆಜೆಟ್ ಮತ್ತು ಮಾರ್ಗಸೂಚಿಗಳು',
  audio_listen: 'ಮಾಹಿತಿ ಆಲಿಸಿ (ಆಡಿಯೋ)',
  audio_stop: 'ನಿಲ್ಲಿಸಿ',
  recent_searches: 'ಇತ್ತೀಚಿನ ಹುಡುಕಾಟಗಳು',
  clear_history: 'ಇತಿಹಾಸ ತೆರವುಗೊಳಿಸಿ',
  expiring_soon: 'ಶೀಘ್ರದಲ್ಲೇ ಕೊನೆಗೊಳ್ಳಲಿದೆ (≤ ೩೦ ದಿನಗಳು)',
  days_left: 'ದಿನಗಳು ಬಾಕಿ'
};

const BASE_ML: TranslationDictionary = {
  ...BASE_EN,
  app_title: 'ഗവ്‌ഗൈഡ് (GovGuide)',
  app_subtitle: 'സർക്കാർ ക്ഷേമ പദ്ധതികളുടെ വിവര പോർട്ടൽ',
  tagline: 'കേന്ദ്ര, സംസ്ഥാന സർക്കാരുകളുടെ ക്ഷേമ പദ്ധതികൾ കണ്ടെത്തുക, അർഹത പരിശോധിക്കുക, ഔദ്യോഗികമായി അപേക്ഷിക്കുക.',
  find_for_me: 'അർഹത പരിശോധിക്കുക',
  search_schemes: 'പദ്ധതികൾ തിരയുക',
  browse_categories: 'വിഭാഗം തിരിച്ച് കാണുക',
  scheme_comparison: 'പദ്ധതികളുടെ താരതമ്യം',
  saved_schemes: 'സംരക്ഷിച്ച പദ്ധതികൾ',
  deadlines: 'അപേക്ഷാ അവസാന തീയതി',
  benefits: 'പ്രധാന ആനുകൂല്യങ്ങൾ',
  eligibility_rules: 'അർഹതാ മാനദണ്ഡങ്ങൾ',
  documents_needed: 'ആവശ്യമായ രേഖകൾ',
  apply_official: 'ഔദ്യോഗിക സർക്കാർ പോർട്ടലിൽ അപേക്ഷിക്കുക',
  verify_source: 'ഔദ്യോഗിക ഉത്തരവും മാർഗ്ഗനിർദ്ദേശങ്ങളും',
  audio_listen: 'വിവരങ്ങൾ കേൾക്കുക (ഓഡിയോ)',
  audio_stop: 'നിർത്തുക',
  recent_searches: 'സമീപകാല തിരച്ചിലുകൾ',
  clear_history: 'ചരിത്രം മായ്ക്കുക',
  expiring_soon: 'ഉടൻ അവസാനിക്കും (≤ 30 ദിവസം)',
  days_left: 'ദിവസങ്ങൾ ബാക്കി'
};

const BASE_PA: TranslationDictionary = {
  ...BASE_EN,
  app_title: 'ਗਵਗਾਈਡ (GovGuide)',
  app_subtitle: 'ਸਰਕਾਰੀ ਭਲਾਈ ਸਕੀਮਾਂ ਦਾ ਜਾਣਕਾਰੀ ਪੋਰਟਲ',
  tagline: 'ਕੇਂਦਰ ਅਤੇ ਰਾਜ ਸਰਕਾਰ ਦੀਆਂ ਸਕੀਮਾਂ ਲੱਭੋ, ਯੋਗਤਾ ਜਾਂਚੋ ਅਤੇ ਅਧਿਕਾਰਤ ਪੋਰਟਲ ਤੇ ਅਰਜ਼ੀ ਦਿਓ।',
  find_for_me: 'ਮੇਰੀ ਯੋਗਤਾ ਜਾਂਚੋ',
  search_schemes: 'ਸਕੀਮਾਂ ਲੱਭੋ',
  browse_categories: 'ਸ਼੍ਰੇਣੀ ਅਨੁਸਾਰ ਸਕੀਮਾਂ',
  scheme_comparison: 'ਸਕੀਮਾਂ ਦੀ ਤੁਲਨਾ',
  saved_schemes: 'ਸੰਭਾਲੀਆਂ ਸਕੀਮਾਂ',
  deadlines: 'ਆਖਰੀ ਮਿਤੀਆਂ',
  benefits: 'ਮੁੱਖ ਲਾਭ',
  eligibility_rules: 'ਯੋਗਤਾ ਦੇ ਨਿਯਮ',
  documents_needed: 'ਲੋੜੀਂਦੇ ਦਸਤਾਵੇਜ਼',
  apply_official: 'ਅਧਿਕਾਰਤ ਸਰਕਾਰੀ ਪੋਰਟਲ ਤੇ ਅਰਜ਼ੀ ਦਿਓ',
  verify_source: 'ਸਰਕਾਰੀ ਗਜ਼ਟ ਅਤੇ ਦਿਸ਼ਾ-ਨਿਰਦੇਸ਼',
  audio_listen: 'ਵੇਰਵੇ ਸੁਣੋ (ਆਡੀਓ)',
  audio_stop: 'ਰੋਕੋ',
  recent_searches: 'ਹਾਲੀਆ ਖੋਜਾਂ',
  clear_history: 'ਇਤਿਹਾਸ ਸਾਫ਼ ਕਰੋ',
  expiring_soon: 'ਜਲਦੀ ਸਮਾਪਤ (≤ 30 ਦਿਨ)',
  days_left: 'ਦਿਨ ਬਾਕੀ'
};

const BASE_OR: TranslationDictionary = {
  ...BASE_EN,
  app_title: 'ଗଭଗାଇଡ (GovGuide)',
  app_subtitle: 'ସରକାରୀ ଯୋଜନା ସୂଚନା ପୋର୍ଟାଲ',
  tagline: 'କେନ୍ଦ୍ର ଓ ରାଜ୍ୟ ସରକାରଙ୍କ କଲ୍ୟାଣକାରୀ ଯୋଜନା ଖୋଜନ୍ତୁ, ଯୋଗ୍ୟତା ଯାଞ୍ଚ କରନ୍ତୁ ଏବଂ ଆବେଦନ କରନ୍ତୁ।',
  find_for_me: 'ମୋର ଯୋଗ୍ୟତା ଯାଞ୍ଚ କରନ୍ତୁ',
  search_schemes: 'ଯୋଜନା ଖୋଜନ୍ତୁ',
  browse_categories: 'ବର୍ଗ ଅନୁଯାୟୀ ଦେଖନ୍ତୁ',
  scheme_comparison: 'ଯୋଜନା ତୁଳନା',
  saved_schemes: 'ସଂରକ୍ଷିତ ଯୋଜନା',
  deadlines: 'ଆବେଦନ ଶେଷ ତାରିଖ',
  benefits: 'ମୁଖ୍ୟ ସୁବିଧା',
  eligibility_rules: 'ଯୋଗ୍ୟତା ମାନଦଣ୍ଡ',
  documents_needed: 'ଆବଶ୍ୟକୀୟ କାଗଜପତ୍ର',
  apply_official: 'ଅଫିସିଆଲ ସରକାରୀ ପୋର୍ଟାଲରେ ଆବେଦନ କରନ୍ତୁ',
  verify_source: 'ସରକାରୀ ଗେଜେଟ୍ ଏବଂ ନିୟମାବଳୀ',
  audio_listen: 'ଶୁଣନ୍ତୁ (ଅଡିଓ)',
  audio_stop: 'ବନ୍ଦ କରନ୍ତୁ',
  recent_searches: 'ସାମ୍ପ୍ରତିକ ଅନୁସନ୍ଧାନ',
  clear_history: 'ଇତିହାସ ହଟାନ୍ତୁ',
  expiring_soon: 'ଶୀଘ୍ର ଶେଷ (≤ ୩୦ ଦିନ)',
  days_left: 'ଦିନ ବାକି'
};

const BASE_UR: TranslationDictionary = {
  ...BASE_EN,
  app_title: 'گو گائیڈ (GovGuide)',
  app_subtitle: 'سرکاری فلاحی اسکیموں کی معلومات کا پورٹل',
  tagline: 'مرکزی اور ریاستی اسکیمیں تلاش کریں، اہلیت چیک کریں اور براہ راست سرکاری پورٹل پر درخواست دیں۔',
  find_for_me: 'اپنی اہلیت چیک کریں',
  search_schemes: 'اسکیمیں تلاش کریں',
  browse_categories: 'شعبہ جات کے مطابق',
  scheme_comparison: 'اسکیموں کا موازنہ',
  saved_schemes: 'محفوظ شدہ اسکیمیں',
  deadlines: 'درخواست کی آخری تاریخ',
  benefits: 'اہم فوائد',
  eligibility_rules: 'اہلیت کے ضوابط',
  documents_needed: 'ضروری دستاویزات',
  apply_official: 'سرکاری پورٹل پر درخواست دیں',
  verify_source: 'سرکاری گزٹ اور رہنما خطوط',
  audio_listen: 'سنیں (آڈیو)',
  audio_stop: 'روکیں',
  recent_searches: 'حالیہ تلاش',
  clear_history: 'ہسٹری صاف کریں',
  expiring_soon: 'جلد ختم ہونے والی (≤ 30 دن)',
  days_left: 'دن باقی'
};

const BASE_AS: TranslationDictionary = {
  ...BASE_EN,
  app_title: 'গভগাইড (GovGuide)',
  app_subtitle: 'চৰকাৰী কল্যাণমূলক আঁচনিৰ তথ্য প\'ৰ্টেল',
  tagline: 'কেন্দ্ৰীয় আৰু ৰাজ্য চৰকাৰৰ আঁচনিসমূহ সন্ধান কৰক, যোগ্যতা পৰীক্ষা কৰক আৰু আবেদন কৰক।',
  find_for_me: 'মোৰ যোগ্যতা পৰীক্ষা কৰক',
  search_schemes: 'আঁচনি বিচাৰক',
  browse_categories: 'শ্ৰেণী অনুসৰি আঁচনি',
  scheme_comparison: 'আঁচনি তুলনা',
  saved_schemes: 'সংৰক্ষিত আঁচনি',
  deadlines: 'আবেদনৰ অন্তিম তাৰিখ',
  benefits: 'মুখ্য লাভালাভ',
  eligibility_rules: 'যোগ্যতাৰ মাপকাঠী',
  documents_needed: 'প্ৰয়োজনীয় নথিপত্ৰ',
  apply_official: 'অফিচিয়েল চৰকাৰী প\'ৰ্টেলত আবেদন কৰক',
  verify_source: 'চৰকাৰী নিৰ্দেশনা আৰু গেজেট',
  audio_listen: 'শুনক (অডিঅ\')',
  audio_stop: 'বন্ধ কৰক',
  recent_searches: 'শেহতীয়া সন্ধান',
  clear_history: 'ইতিহাস মচক',
  expiring_soon: 'শীঘ্ৰে শেষ হ\'ব (≤ ৩০ দিন)',
  days_left: 'দিন বাকী'
};

const BASE_SA: TranslationDictionary = {
  ...BASE_EN,
  app_title: 'गवगाइड् (GovGuide)',
  app_subtitle: 'शासकीय कल्याणकारी योजनानां सूचना-पोर्टलम्',
  tagline: 'केन्द्र-राज्यसर्वकारयोः कल्याणकारी योजनाः अन्विष्यन्तु, योग्यतां परीक्षन्तु, साक्षात् आवेदनं कुर्वन्तु।',
  find_for_me: 'मम योग्यतां परीक्षन्तु',
  search_schemes: 'योजनान् अन्विष्यन्तु',
  browse_categories: 'वर्गानुसारं योजनाः',
  scheme_comparison: 'योजनानां तुलना',
  saved_schemes: 'सुरक्षिताः योजनाः',
  deadlines: 'आवेदनस्य अन्तिमा तिथिः',
  benefits: 'मुख्याः लाभाः',
  eligibility_rules: 'योग्यतायाः नियमाः',
  documents_needed: 'आवश्यकानि प्रमाणपत्राणि',
  apply_official: 'आधिकारिके सर्वकार-पोर्टले आवेदनं कुर्वन्तु',
  verify_source: 'शासकीय राजपत्रम् एवं मार्गदर्शिका',
  audio_listen: 'शृण्वन्तु (ध्वनिः)',
  audio_stop: 'स्थगयन्तु',
  recent_searches: 'नूतनान्वेषणम्',
  clear_history: 'इतिहासम् अपसारयन्तु',
  expiring_soon: 'शीघ्रमेव समाप्यते (≤ ३० दिनानि)',
  days_left: 'दिनानि अवशिष्टानि'
};

const BASE_NE: TranslationDictionary = {
  ...BASE_EN,
  app_title: 'गभगाइड (GovGuide)',
  app_subtitle: 'सरकारी कल्याणकारी योजनाहरूको जानकारी पोर्टल',
  tagline: 'केन्द्र र राज्य सरकारका योजनाहरू खोज्नुहोस्, योग्यता जाँच्नुहोस् र आवेदन गर्नुहोस्।',
  find_for_me: 'मेरो योग्यता जाँच्नुहोस्',
  search_schemes: 'योजनाहरू खोज्नुहोस्',
  browse_categories: 'वर्ग अनुसार हेर्नुहोस्',
  scheme_comparison: 'योजना तुलना',
  saved_schemes: 'सुरक्षित गरिएका योजनाहरू',
  deadlines: 'आवेदनको अन्तिम मिति',
  benefits: 'मुख्य फाइदाहरू',
  eligibility_rules: 'योग्यताका नियमहरू',
  documents_needed: 'चाहिने कागजातहरू',
  apply_official: 'आधिकारिक सरकारी पोर्टलमा आवेदन दिनुहोस्',
  verify_source: 'सरकारी राजपत्र र दिशानिर्देश',
  audio_listen: 'सुन्नुहोस् (अडियो)',
  audio_stop: 'रोक्नुहोस्',
  recent_searches: 'हालैका खोजीहरू',
  clear_history: 'इतिहास मेटाउनुहोस्',
  expiring_soon: 'चाँडै समाप्त हुने (≤ ३० दिन)',
  days_left: 'दिन बाँकी'
};

const BASE_KOK: TranslationDictionary = {
  ...BASE_EN,
  app_title: 'गवगाइड (GovGuide)',
  app_subtitle: 'सरकारी कल्याणकारी येवजणांचें म्हायती पोर्टल',
  tagline: 'केंद्र आनी राज्य सरकाराच्यो येवजण्यो सोदात, पात्रताय तपासात आनी अर्ज करात।',
  find_for_me: 'माझी पात्रताय तपासात',
  search_schemes: 'येवजण्यो सोदात',
  browse_categories: 'विभागानुसार येवजण्यो',
  scheme_comparison: 'येवजणांची तुलना',
  saved_schemes: 'सांबाळिल्ल्यो येवजण्यो',
  deadlines: 'अर्जाची निमाणी तारीख',
  benefits: 'मुखेल फायदे',
  eligibility_rules: 'पात्रतायेचे नेम',
  documents_needed: 'गरजेचीं कागदपत्रां',
  apply_official: 'अधिकृत सरकारी पोर्टलाचेर अर्ज करात',
  verify_source: 'सरकारी राजपत्र आनी मार्गदर्शक तत्त्वां',
  audio_listen: 'आयकात (ऑडिओ)',
  audio_stop: 'रावयात',
  recent_searches: 'नुकतीच केल्ली सोद',
  clear_history: 'इतिहास पुसा',
  expiring_soon: 'रोखडेंच सोंपपी (≤ ३० दीस)',
  days_left: 'दीस उरले'
};

const BASE_MAI: TranslationDictionary = {
  ...BASE_EN,
  app_title: 'गवगाइड (GovGuide)',
  app_subtitle: 'सरकारी कल्याणकारी योजनाक जानकारी पोर्टल',
  tagline: 'केन्द्र ओ राज्य सरकारक योजना खोजू, पात्रता जाँचू ओ आधिकारिक पोर्टल पर आवेदन करू।',
  find_for_me: 'हमर पात्रता जाँचू',
  search_schemes: 'योजना खोजू',
  browse_categories: 'वर्गानुसार योजना',
  scheme_comparison: 'योजनाक तुलना',
  saved_schemes: 'सहेजल गेल योजना',
  deadlines: 'आवेदनक अंतिम तिथि',
  benefits: 'मुख्य लाभ',
  eligibility_rules: 'पात्रताक नियम',
  documents_needed: 'आवश्यक दस्तावेज',
  apply_official: 'आधिकारिक सरकारी पोर्टल पर आवेदन करू',
  verify_source: 'सरकारी गजट ओ मार्गदर्शिका',
  audio_listen: 'सुनू (ऑडियो)',
  audio_stop: 'रोकूँ',
  recent_searches: 'हालक खोज',
  clear_history: 'इतिहास मेटाउ',
  expiring_soon: 'शीघ्र समाप्त होय वला (≤ ३० दिन)',
  days_left: 'दिन बांकी'
};

const BASE_SAT: TranslationDictionary = {
  ...BASE_EN,
  app_title: 'ᱜᱚᱵᱷᱜᱟᱭᱤᱰ (GovGuide)',
  app_subtitle: 'ᱥᱚᱨᱠᱟᱨᱤ ᱠᱚᱞᱭᱟᱬ ᱡᱚᱡᱚᱱᱟ ᱥᱟᱹᱠᱷᱭᱟᱹᱛ ᱯᱳᱨᱴᱟᱞ',
  tagline: 'ᱛᱟᱞᱢᱟ ᱟᱨ ᱯᱚᱱᱚᱛ ᱥᱚᱨᱠᱟᱨᱟᱜ ᱡᱚᱡᱚᱱᱟ ᱠᱚ ᱯᱟᱸᱡᱟᱭ ᱢᱮ, ᱞᱟᱹᱠᱛᱤᱭᱟᱱ ᱜᱩᱬ ᱯᱚᱨᱠᱷᱟᱣ ᱢᱮ ᱟᱨ ᱟᱯᱞᱟᱭ ᱢᱮ᱾',
  find_for_me: 'ᱤᱧᱟᱜ ᱡᱚᱜᱽᱭᱚᱛᱟ ᱯᱚᱨᱠᱷᱟᱣ ᱢᱮ',
  search_schemes: 'ᱡᱚᱡᱚᱱᱟ ᱯᱟᱸᱡᱟᱭ ᱢᱮ',
  browse_categories: 'ᱛᱷᱚᱠ ᱞᱮᱠᱟᱛᱮ ᱡᱚᱡᱚᱱᱟ',
  scheme_comparison: 'ᱡᱚᱡᱚᱱᱟ ᱛᱩᱞᱟᱹᱡᱚᱠᱷᱟ',
  saved_schemes: 'ᱥᱟᱧᱪᱟᱣ ᱟᱠᱟᱱ ᱡᱚᱡᱚᱱᱟ',
  deadlines: 'ᱟᱨᱡᱤ ᱨᱮᱱᱟᱜ ᱢᱩᱪᱟᱹᱫ ᱢᱟᱦᱟᱸ',
  benefits: 'ᱢᱩᱬᱩᱛ ᱞᱟᱵᱷ',
  eligibility_rules: 'ᱡᱚᱜᱽᱭᱚᱛᱟ ᱨᱟᱭᱨᱤᱛ',
  documents_needed: 'ᱞᱟᱹᱠᱛᱤᱭᱟᱱ ᱠᱟᱜᱚᱡᱽ ᱠᱚ',
  apply_official: 'ᱚᱯᱷᱤᱥᱤᱭᱟᱞ ᱥᱚᱨᱠᱟᱨᱤ ᱯᱳᱨᱴᱟᱞ ᱨᱮ ᱟᱨᱡᱤ ᱢᱮ',
  verify_source: 'ᱥᱚᱨᱠᱟᱨᱤ ᱜᱮᱡᱮᱴ ᱟᱨ ᱫᱤᱥᱟᱹ-ᱩᱫᱩᱜ',
  audio_listen: 'ᱟᱸᱡᱚᱢ ᱢᱮ (ᱚᱰᱤᱭᱳ)',
  audio_stop: 'ᱛᱷᱟᱢᱵᱷᱟᱣ',
  recent_searches: 'ᱱᱤᱛᱚᱜᱟᱜ ᱯᱟᱸᱡᱟ',
  clear_history: 'ᱱᱟᱜᱟᱢ ᱜᱮᱫ ᱢᱮ',
  expiring_soon: 'ᱞᱚᱜᱚᱱ ᱜᱮ ᱪᱟᱵᱟᱜ-ᱟ (≤ ᱓᱐ ᱢᱟᱦᱟᱸ)',
  days_left: 'ᱢᱟᱦᱟᱸ ᱵᱟᱹᱠᱤ'
};

const BASE_KS: TranslationDictionary = {
  ...BASE_EN,
  app_title: 'گو گائیڈ (GovGuide)',
  app_subtitle: 'سرکٲرؠ فلاحی سکیٖمن ہُنٛد معلوماتی پورٹل',
  tagline: 'مرکزی تہٕ رِیاستی سکیٖمہٕ ژھارِو، اہلیت پَرکھِو تہٕ دَرخواست دِیو۔',
  find_for_me: 'اہلیت پَرکھِو',
  search_schemes: 'سکیٖمہٕ ژھارِو',
  browse_categories: 'شُعبہٕ وار سکیٖمہٕ',
  scheme_comparison: 'سکیٖمن ہُنٛد موازنہٕ',
  saved_schemes: 'محفوظ سکیٖمہٕ',
  deadlines: 'دَرخواستٕچ ٲخری تٲریخ',
  benefits: 'اہم فٲئدٕ',
  eligibility_rules: 'اہلیت قونوٗن',
  documents_needed: 'ضروری کاغزات',
  apply_official: 'باضابطہ سرکٲرؠ پورٹلس پؠٹھ دَرخواست دِیو',
  verify_source: 'سرکٲرؠ گزٹ تہٕ رَہنُمٲیی',
  audio_listen: 'بوٗزِو (آڈیو)',
  audio_stop: 'روٗکِو',
  recent_searches: 'حالیہ ژھانٛڈ',
  clear_history: 'تاریخ صاف کٔرِو',
  expiring_soon: 'جلدی خَتم گژھن وٲلؠ (≤ 30 دۄہ)',
  days_left: 'دۄہ باقی'
};

const BASE_SD: TranslationDictionary = {
  ...BASE_EN,
  app_title: 'گو گائيڊ (GovGuide)',
  app_subtitle: 'سرڪاري فلاحي رٿائن جي معلومات جو پورٽل',
  tagline: 'مرڪزي ۽ رياستي رٿائون ڳوليو، قابليت چڪاسيو ۽ درخواست ڏيو.',
  find_for_me: 'منهنجي قابليت چڪاسيو',
  search_schemes: 'رٿائون ڳوليو',
  browse_categories: 'درجا بندي مطابق',
  scheme_comparison: 'رٿائن جي ڀيٽ',
  saved_schemes: 'محفوظ رٿائون',
  deadlines: 'درخواست جي آخري تاريخ',
  benefits: 'مکيه فائدا',
  eligibility_rules: 'اهليت جا قاعدا',
  documents_needed: 'گهربل دستاويز',
  apply_official: 'سرڪاري پورٽل تي درخواست ڏيو',
  verify_source: 'سرڪاري گزيٽ ۽ هدايتون',
  audio_listen: 'ٻڌو (آڊيو)',
  audio_stop: 'روڪيو',
  recent_searches: 'تازيون ڳولائون',
  clear_history: 'تاريخ صاف ڪريو',
  expiring_soon: 'جلد ختم ٿيندڙ (≤ 30 ڏينهن)',
  days_left: 'ڏينهن باقي'
};

const BASE_DOI: TranslationDictionary = {
  ...BASE_EN,
  app_title: 'गवगाइड (GovGuide)',
  app_subtitle: 'सरकारी कल्याणकारी योजनाएं दा जानकारी पोर्टल',
  tagline: 'केन्द्र ते रियासती सरकार दियां योजना लब्भो, पात्रता जांचो ते दरखास्त देओ।',
  find_for_me: 'मेरी पात्रता जांचो',
  search_schemes: 'योजना लब्भो',
  browse_categories: 'वर्ग अनुसार योजना',
  scheme_comparison: 'योजनाएं दी तुलना',
  saved_schemes: 'संबहाली योजनाएं',
  deadlines: 'दरखास्त दी आखिरी तारीख',
  benefits: 'मुख्य फायदे',
  eligibility_rules: 'पात्रता दे नियम',
  documents_needed: 'लोड़वे दस्तावेज',
  apply_official: 'आधिकारिक सरकारी पोर्टल पर दरखास्त देओ',
  verify_source: 'सरकारी गजट ते दिशानिर्देश',
  audio_listen: 'सुणो (ऑडियो)',
  audio_stop: 'रोको',
  recent_searches: 'ताजा खोजां',
  clear_history: 'इतिहास साफ करो',
  expiring_soon: 'जल्दी मुक्कन आह्लियां (≤ ३० दिहाड़े)',
  days_left: 'दिहाड़े बाकी'
};

const BASE_MNI: TranslationDictionary = {
  ...BASE_EN,
  app_title: 'গভগাইদ (GovGuide)',
  app_subtitle: 'লৈঙাক্কী কাণ্ণরবা স্কিমশিংগী ইনফোর্মেসন পোর্তাল',
  tagline: 'কেন্দ্র অমসুং রাজ্য লৈঙাক্কী স্কিমশিং থিদোকউ, মতিক-ময়াই য়েংশিনবিউ অমসুং এপ্লাই তৌবিউ।',
  find_for_me: 'ঐহাক্কী মতিক-ময়াই য়েংশিনবিউ',
  search_schemes: 'স্কিমশিং থিদোকউ',
  browse_categories: 'কাংলুপ মতুং ইন্না',
  scheme_comparison: 'স্কিমশিং চাংদম্নবা',
  saved_schemes: 'শেভ তৌবা স্কিমশিং',
  deadlines: 'দরখাস্ত থাবগী অরোইবা তাং',
  benefits: 'মরুওইবা কান্নবশিং',
  eligibility_rules: 'মতিক-ময়াইগী নিয়মশিং',
  documents_needed: 'মথৌ তাবা চে-চাংশিং',
  apply_official: 'ওফিসিএল লৈঙাক্কী পোর্তালদা এপ্লাই তৌবিউ',
  verify_source: 'লৈঙাক্কী গেজেট অমসুং লমজিং-লমতাক',
  audio_listen: 'তাবিয়ু (ওদিও)',
  audio_stop: 'লেপউ',
  recent_searches: 'হৌজিক্কী থিবা',
  clear_history: 'পুয়ারি শেংদোকউ',
  expiring_soon: 'অথুবা মতমদা লোইশিনগদবা (≤ ৩০ নুমিৎ)',
  days_left: 'নুমিৎ ৱাৎলি'
};

const BASE_BRX: TranslationDictionary = {
  ...BASE_EN,
  app_title: 'गभगाइड (GovGuide)',
  app_subtitle: 'सोरखारि मोजां हाबाफारिनि खौरां पोर्टल',
  tagline: 'मिरु आरो राज्यो सोरखारनि हाबाफारिफोर नागिर, थाखो बिजिर आरो आरजि खालाम।',
  find_for_me: 'आंनि थाखो बिजिर',
  search_schemes: 'हाबाफारि नागिर',
  browse_categories: 'थाखो बादियै',
  scheme_comparison: 'हाबाफारि रुजुनाय',
  saved_schemes: 'थिनना दोननाय हाबाफारि',
  deadlines: 'आरजि हरनायनि जोबथा सान',
  benefits: 'गाहाय मोजांफोर',
  eligibility_rules: 'थाखोनि नेमोफोर',
  documents_needed: 'गोनां बिलाइफोर',
  apply_official: 'अफिसियेल सोरखारि पोर्टालाव आरजि खालाम',
  verify_source: 'सोरखारि गेजेट आरो बिथोन',
  audio_listen: 'खोनासंसुलु (अडियो)',
  audio_stop: 'थादों',
  recent_searches: 'दावबायनाय नागिरनाय',
  clear_history: 'जारिमिन साखोन',
  expiring_soon: 'थाबैनो जोबनो गोनां (≤ ३० सान)',
  days_left: 'सान थालां'
};

const DICTIONARY_MAP: Record<string, TranslationDictionary> = {
  en: BASE_EN,
  hi: BASE_HI,
  te: BASE_TE,
  ta: BASE_TA,
  bn: BASE_BN,
  mr: BASE_MR,
  gu: BASE_GU,
  kn: BASE_KN,
  ml: BASE_ML,
  pa: BASE_PA,
  or: BASE_OR,
  ur: BASE_UR,
  as: BASE_AS,
  sa: BASE_SA,
  ne: BASE_NE,
  kok: BASE_KOK,
  mai: BASE_MAI,
  sat: BASE_SAT,
  ks: BASE_KS,
  sd: BASE_SD,
  doi: BASE_DOI,
  mni: BASE_MNI,
  brx: BASE_BRX
};

/**
 * Proxy-based safe translation dictionary for all 22 Indian languages + English.
 * Guarantees zero missing keys or crashes for any language code.
 */
export const UI_STRINGS: Record<Language, TranslationDictionary> = new Proxy({} as Record<Language, TranslationDictionary>, {
  get: (_target, prop: string) => {
    const lang = prop as Language;
    if (DICTIONARY_MAP[lang]) {
      return DICTIONARY_MAP[lang];
    }
    return BASE_EN;
  }
});
