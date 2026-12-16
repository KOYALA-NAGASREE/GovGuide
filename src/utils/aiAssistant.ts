import { Scheme, UserProfile, Language, Category } from '../types';
import { CATEGORIES } from '../data/categories';
import { evaluateSchemeEligibility } from './eligibilityEngine';
import { searchAndFilterSchemes } from './searchEngine';

export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
  schemes?: Scheme[];
  categories?: Category[];
  showProfileWidget?: boolean;
  comparisonSchemes?: Scheme[];
  quickActions?: Array<{
    label: string;
    query: string;
    icon?: string;
  }>;
}

// Generate an intelligent grounded response for the chatbot
export async function processChatQuery({
  query,
  conversationHistory,
  schemes,
  userProfile,
  language,
  onProfileUpdate
}: {
  query: string;
  conversationHistory: ChatMessage[];
  schemes: Scheme[];
  userProfile: UserProfile;
  language: Language;
  onProfileUpdate?: (profile: Partial<UserProfile>) => void;
}): Promise<{
  text: string;
  matchedSchemes?: Scheme[];
  categories?: Category[];
  showProfileWidget?: boolean;
  comparisonSchemes?: Scheme[];
  quickActions?: Array<{ label: string; query: string; icon?: string }>;
}> {
  const normalizedQuery = query.toLowerCase().trim();

  // 1. Identify category matches
  const matchedCategory = CATEGORIES.find(c => {
    const en = c.category_name.en.toLowerCase();
    const te = (c.category_name.te || '').toLowerCase();
    const hi = (c.category_name.hi || '').toLowerCase();
    return normalizedQuery.includes(c.category_id) ||
           normalizedQuery.includes(en) ||
           (c.category_id === 'agri' && (normalizedQuery.includes('farm') || normalizedQuery.includes('kisan') || normalizedQuery.includes('crop') || normalizedQuery.includes('రైతు') || normalizedQuery.includes('किसान'))) ||
           (c.category_id === 'edu' && (normalizedQuery.includes('scholarship') || normalizedQuery.includes('student') || normalizedQuery.includes('college') || normalizedQuery.includes('school') || normalizedQuery.includes('fee') || normalizedQuery.includes('విద్య') || normalizedQuery.includes('छात्रवृत्ति'))) ||
           (c.category_id === 'health' && (normalizedQuery.includes('health') || normalizedQuery.includes('hospital') || normalizedQuery.includes('ayushman') || normalizedQuery.includes('arogyasri') || normalizedQuery.includes('medical') || normalizedQuery.includes('వైద్య') || normalizedQuery.includes('स्वास्थ्य'))) ||
           (c.category_id === 'women' && (normalizedQuery.includes('women') || normalizedQuery.includes('woman') || normalizedQuery.includes('girl') || normalizedQuery.includes('mother') || normalizedQuery.includes('maternity') || normalizedQuery.includes('మహిళ') || normalizedQuery.includes('महिला'))) ||
           (c.category_id === 'housing' && (normalizedQuery.includes('house') || normalizedQuery.includes('home') || normalizedQuery.includes('awas') || normalizedQuery.includes('housing') || normalizedQuery.includes('ఇల్లు') || normalizedQuery.includes('आवास'))) ||
           (c.category_id === 'business' && (normalizedQuery.includes('loan') || normalizedQuery.includes('business') || normalizedQuery.includes('mudra') || normalizedQuery.includes('msme') || normalizedQuery.includes('startup') || normalizedQuery.includes('వ్యాపార') || normalizedQuery.includes('ऋण'))) ||
           (c.category_id === 'social' && (normalizedQuery.includes('pension') || normalizedQuery.includes('old age') || normalizedQuery.includes('widow') || normalizedQuery.includes('disabled') || normalizedQuery.includes('divyang') || normalizedQuery.includes('పింఛను') || normalizedQuery.includes('पेंशन'))) ||
           (c.category_id === 'skills' && (normalizedQuery.includes('skill') || normalizedQuery.includes('training') || normalizedQuery.includes('job') || normalizedQuery.includes('rozgar') || normalizedQuery.includes('నైపుణ్య') || normalizedQuery.includes('कौशल')));
  });

  // 2. Check if user wants eligibility checking
  const isEligibilityIntent = 
    normalizedQuery.includes('eligible') ||
    normalizedQuery.includes('eligibility') ||
    normalizedQuery.includes('qualify') ||
    normalizedQuery.includes('check my') ||
    normalizedQuery.includes('find for me') ||
    normalizedQuery.includes('what can i get') ||
    normalizedQuery.includes('నాకు ఏ పథకాలు') ||
    normalizedQuery.includes('मेरी पात्रता') ||
    normalizedQuery.includes('अहर्ता');

  // 3. Check if user wants comparison
  const isCompareIntent = 
    normalizedQuery.includes('compare') || 
    normalizedQuery.includes('versus') || 
    normalizedQuery.includes(' vs ') ||
    normalizedQuery.includes('పోల్చండి') ||
    normalizedQuery.includes('तुलना');

  // 4. Try server Gemini endpoint first for deep conversational reasoning
  let geminiText: string | null = null;
  let relevantSchemesForContext: Scheme[] = [];

  // Search candidate schemes from local catalog to provide as grounding
  if (matchedCategory) {
    relevantSchemesForContext = schemes.filter(s => s.category_id === matchedCategory.category_id).slice(0, 8);
  } else {
    relevantSchemesForContext = searchAndFilterSchemes(schemes, { query }).slice(0, 8);
  }

  if (relevantSchemesForContext.length === 0) {
    relevantSchemesForContext = schemes.slice(0, 6);
  }

  try {
    const apiRes = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: query,
        conversationHistory: conversationHistory.slice(-4).map(m => ({
          role: m.sender === 'user' ? 'user' : 'model',
          text: m.text
        })),
        userProfile,
        language,
        contextSchemes: relevantSchemesForContext
      })
    });

    if (apiRes.ok) {
      const data = await apiRes.json();
      if (data.response && typeof data.response === 'string') {
        geminiText = data.response;
      }
    }
  } catch {
    // Gracefully continue to structured response generator
  }

  // If user asked to check eligibility:
  if (isEligibilityIntent) {
    const evaluated = schemes.map(s => ({
      scheme: s,
      result: evaluateSchemeEligibility(s, userProfile)
    })).sort((a, b) => b.result.matching_score - a.result.matching_score);

    const eligibleSchemes = evaluated.filter(e => e.result.is_eligible || e.result.matching_score >= 70).slice(0, 6).map(e => e.scheme);

    const formattedIncome = (userProfile.annual_income ?? 0).toLocaleString();
    const introText = geminiText || (
      language === 'te'
        ? `మీ యాక్టివ్ ప్రొఫైల్ (వయస్సు: ${userProfile.age}, రాష్ట్రం: ${userProfile.state}, వర్గం: ${userProfile.social_category}, వార్షిక ఆదాయం: ₹${formattedIncome}) ఆధారంగా, మీరు అర్హత సాధించిన టాప్ పథకాలను విశ్లేషించాను.`
        : language === 'hi'
        ? `आपकी सक्रिय प्रोफ़ाइल (आयु: ${userProfile.age}, राज्य: ${userProfile.state}, श्रेणी: ${userProfile.social_category}, आय: ₹${formattedIncome}) के अनुसार, आपके लिए उपयुक्त कल्याणकारी योजनाओं का मूल्यांकन प्रस्तुत है:`
        : `Based on your active profile (${userProfile.age} yrs, ${userProfile.state}, ${userProfile.occupation || 'Citizen'}, ₹${formattedIncome} income, ${userProfile.social_category}), I evaluated ${schemes.length} schemes against structured eligibility rules. Here are the top compatible programs for you:`
    );

    return {
      text: introText,
      matchedSchemes: eligibleSchemes.length > 0 ? eligibleSchemes : schemes.slice(0, 4),
      showProfileWidget: true,
      quickActions: [
        { label: '🌾 Farmer Schemes', query: 'Show agricultural schemes for farmers' },
        { label: '🎓 Scholarships', query: 'What scholarships am I eligible for?' },
        { label: '🏥 Healthcare', query: 'Show free health coverage and insurance schemes' },
        { label: '💰 DBT Schemes', query: 'Show direct cash transfer DBT schemes' }
      ]
    };
  }

  // If user wants comparison:
  if (isCompareIntent) {
    const searchResults = searchAndFilterSchemes(schemes, { query }).slice(0, 3);
    const toCompare = searchResults.length >= 2 ? searchResults.slice(0, 2) : schemes.slice(0, 2);

    const compareText = geminiText || (
      language === 'te'
        ? `ఎంపిక చేసిన పథకాల ముఖ్యాంశాలు మరియు ప్రయోజనాల పోలిక:`
        : language === 'hi'
        ? `चयनित योजनाओं के मुख्य लाभ, पात्रता और आवेदन माध्यम की तुलना:`
        : `Here is a side-by-side comparison of the relevant government welfare programs:`
    );

    return {
      text: compareText,
      comparisonSchemes: toCompare,
      matchedSchemes: toCompare,
      quickActions: [
        { label: '🎯 Check My Eligibility', query: 'Check my eligibility for these schemes' },
        { label: '📋 Required Documents', query: `What documents are needed for ${toCompare[0]?.scheme_name || 'these schemes'}?` }
      ]
    };
  }

  // If user asked about a specific category:
  if (matchedCategory) {
    const catSchemes = schemes.filter(s => s.category_id === matchedCategory.category_id).slice(0, 5);
    const catName = matchedCategory.category_name[language] || matchedCategory.category_name.en;

    const catText = geminiText || (
      language === 'te'
        ? `"${catName}" విభాగంలో ${schemes.filter(s => s.category_id === matchedCategory.category_id).length} ప్రభుత్వ పథకాలు అందుబాటులో ఉన్నాయి. ముఖ్యమైన పథకాలు క్రింద చూడవచ్చు:`
        : language === 'hi'
        ? `"${catName}" श्रेणी में कुल ${schemes.filter(s => s.category_id === matchedCategory.category_id).length} योजनाएं उपलब्ध हैं। यहां मुख्य योजनाएं दी गई हैं:`
        : `Found ${schemes.filter(s => s.category_id === matchedCategory.category_id).length} government welfare schemes under "${catName}". Here are the most prominent programs:`
    );

    return {
      text: catText,
      matchedSchemes: catSchemes,
      categories: CATEGORIES,
      quickActions: [
        { label: '🎯 Check My Eligibility', query: `Check my eligibility for ${catName}` },
        { label: '🏛️ Central Schemes Only', query: `Central government schemes in ${catName}` },
        { label: '📍 State Schemes', query: `${userProfile.state} state schemes in ${catName}` }
      ]
    };
  }

  // General search or greeting query:
  const searchResults = searchAndFilterSchemes(schemes, { query }).slice(0, 5);

  const defaultText = geminiText || (
    searchResults.length > 0
      ? (language === 'te'
          ? `మీ శోధనకు సంబంధించిన ప్రభుత్వ పథకాలు లభించాయి:`
          : language === 'hi'
          ? `आपके अनुरोध से संबंधित मुख्य सरकारी योजनाएं:`
          : `I found ${searchResults.length} relevant government welfare schemes matching your request:`)
      : (language === 'te'
          ? `నేను మీకు ప్రభుత్వ సంక్షేమ పథకాలు, అర్హతల పరిశీలన మరియు దరఖాస్తు మార్గదర్శకత్వంలో సహాయపడగలను. దయచేసి క్రింది ఆప్షన్లను ఎంచుకోండి:`
          : language === 'hi'
          ? `मैं सरकारी योजनाओं, पात्रता सत्यापन और आवेदन में आपकी सहायता कर सकता हूं। कृपया नीचे दिए गए विकल्पों में से चुनें:`
          : `I am your GovGuide AI Assistant. I can help you discover welfare schemes, check your personalized eligibility, compare benefits, or find application portals. How can I assist you?`)
  );

  return {
    text: defaultText,
    matchedSchemes: searchResults.length > 0 ? searchResults : schemes.slice(0, 4),
    categories: CATEGORIES,
    quickActions: [
      { label: '🎯 Check My Eligibility', query: 'Check my eligibility for government schemes' },
      { label: '🌾 Agriculture & Farmers', query: 'Show agricultural schemes for farmers' },
      { label: '🎓 Education & Scholarships', query: 'Show scholarships and student welfare schemes' },
      { label: '🏥 Healthcare & Insurance', query: 'Show health coverage and medical schemes' },
      { label: '👩 Women & Child Welfare', query: 'Show schemes for women and girl children' }
    ]
  };
}
