import { Category } from '../types';

export const CATEGORIES: Category[] = [
  {
    category_id: 'agri',
    category_name: {
      en: 'Agriculture & Farmers',
      te: 'వ్యవసాయం & రైతులు',
      hi: 'कृषि और किसान कल्याण'
    },
    description: {
      en: 'Direct income support, crop insurance, fertilizer subsidies, and farm equipment.',
      te: 'ప్రత్యక్ష ఆదాయ మద్దతు, పంట బీమా, ఎరువుల రాయితీలు మరియు వ్యవసాయ పరికరాలు.',
      hi: 'प्रत्यक्ष आय सहायता, फसल बीमा, उर्वरक सब्सिडी और कृषि उपकरण।'
    },
    icon: 'Wheat',
    color: 'emerald'
  },
  {
    category_id: 'edu',
    category_name: {
      en: 'Education & Scholarships',
      te: 'విద్య & స్కాలర్‌షిప్‌లు',
      hi: 'शिक्षा और छात्रवृत्ति'
    },
    description: {
      en: 'Pre/post-matric scholarships, tuition fee waivers, fellowships, and study loans.',
      te: 'ప్రీ/పోస్ట్ మెట్రిక్ స్కాలర్‌షిప్‌లు, ఫీజు రీయింబర్స్‌మెంట్ మరియు విద్యా రుణాలు.',
      hi: 'छात्रवृत्ति, ट्यूशन फीस माफी, फेलोशिप और शिक्षा ऋण।'
    },
    icon: 'GraduationCap',
    color: 'blue'
  },
  {
    category_id: 'health',
    category_name: {
      en: 'Healthcare & Wellness',
      te: 'వైద్య ఆరోగ్యం',
      hi: 'स्वास्थ्य और चिकित्सा'
    },
    description: {
      en: 'Cashless hospital treatments, maternal health benefits, and subsidized medicine.',
      te: 'నగదు రహిత ఆసుపత్రి చికిత్సలు, ఆరోగ్య బీమా మరియు ఉచిత మందులు.',
      hi: 'कैशलेस अस्पताल उपचार, मातृ स्वास्थ्य लाभ और सस्ती दवाएं।'
    },
    icon: 'HeartPulse',
    color: 'rose'
  },
  {
    category_id: 'women',
    category_name: {
      en: 'Women & Child Development',
      te: 'మహిళా & శిశు సంక్షేమం',
      hi: 'महिला एवं बाल विकास'
    },
    description: {
      en: 'Maternity assistance, girl child financial protection, SHG bank linkage, and nutrition.',
      te: 'ప్రసూతి సహాయం, ఆడపిల్లల ఆర్థిక రక్షణ, స్వయం సహాయక సంఘాలు మరియు పోషకాహారం.',
      hi: 'मातृत्व सहायता, बालिका वित्तीय सुरक्षा, स्वयं सहायता समूह और पोषण।'
    },
    icon: 'UserCheck',
    color: 'pink'
  },
  {
    category_id: 'business',
    category_name: {
      en: 'Business & Entrepreneurship',
      te: 'వ్యాపారం & స్వయం ఉపాధి',
      hi: 'व्यापार और स्वरोजगार'
    },
    description: {
      en: 'Collateral-free MSME loans, subsidy for new units, and vendor micro-credits.',
      te: 'హామీ లేని ఎంఎస్ఎంఈ రుణాలు, కొత్త పరిశ్రమలకు సబ్సిడీ మరియు చిరువ్యాపారుల రుణాలు.',
      hi: 'कोलेटरल-मुक्त एमएसएमई ऋण, नई इकाइयों के लिए सब्सिडी और स्ट्रीट वेंडर्स सहायता।'
    },
    icon: 'Briefcase',
    color: 'amber'
  },
  {
    category_id: 'housing',
    category_name: {
      en: 'Housing & Urban Development',
      te: 'గృహ నిర్మాణం & పట్టణాభివృద్ధి',
      hi: 'आवास और शहरी विकास'
    },
    description: {
      en: 'Pucca houses for homeless, interest subsidies on home loans, and slum redevelopment.',
      te: 'నిరుపేదలకు పక్కా ఇళ్లు, గృహ రుణాలపై వడ్డీ రాయితీ మరియు మౌలిక సదుపాయాలు.',
      hi: 'कच्चे मकानों के बदले पक्का मकान, होम लोन पर ब्याज सब्सिडी और आवास योजनाएं।'
    },
    icon: 'Home',
    color: 'indigo'
  },
  {
    category_id: 'social',
    category_name: {
      en: 'Social Welfare & Pensions',
      te: 'సామాజిక సంక్షేమం & పింఛన్లు',
      hi: 'सामाजिक कल्याण और पेंशन'
    },
    description: {
      en: 'Old age pensions, widow support, disabled welfare, and destitute assistance.',
      te: 'వృద్ధాప్య పింఛన్లు, వితంతు సహాయం, దివ్యాంగుల సంక్షేమం మరియు ఆసరా భృతి.',
      hi: 'वृद्धावस्था पेंशन, विधवा सहायता, दिव्यांग कल्याण और सामाजिक सुरक्षा।'
    },
    icon: 'ShieldCheck',
    color: 'teal'
  },
  {
    category_id: 'skills',
    category_name: {
      en: 'Skill Development & Jobs',
      te: 'నైపుణ్యాభివృద్ధి & ఉద్యోగావకాశాలు',
      hi: 'कौशल विकास और रोजगार'
    },
    description: {
      en: 'Free vocational training courses, apprenticeship stipends, and placement support.',
      te: 'ఉచిత వృత్తి విద్యా కోర్సులు, అప్రెంటిస్‌షిప్ స్టైపెండ్ మరియు ఉద్యోగ తోడ్పాటు.',
      hi: 'निःशुल्क व्यावसायिक प्रशिक्षण, अप्रेंटिसशिप स्टाइपेंड और रोजगार मार्गदर्शन।'
    },
    icon: 'Sparkles',
    color: 'violet'
  }
];
