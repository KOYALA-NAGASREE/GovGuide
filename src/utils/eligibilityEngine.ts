import { Scheme, UserProfile, RuleEvaluationDetail, SchemeEligibilityResult, EligibilityRule } from '../types';

/**
 * Evaluates a single rule condition against the given user profile.
 * Deterministic relational evaluation without AI hallucination.
 */
export function evaluateSingleRule(rule: EligibilityRule, profile: UserProfile): RuleEvaluationDetail {
  const userVal = (profile as Record<string, unknown>)[rule.field_name];

  // If user has not provided this attribute yet
  if (userVal === undefined || userVal === null || userVal === '') {
    return {
      rule,
      user_value: undefined,
      satisfied: false,
      is_missing_info: true,
      message: 'Information not yet provided by applicant'
    };
  }

  let isSatisfied = false;

  switch (rule.operator) {
    case 'EQUALS':
      isSatisfied = String(userVal).toLowerCase() === String(rule.expected_value).toLowerCase();
      break;

    case 'NOT_EQUALS':
      isSatisfied = String(userVal).toLowerCase() !== String(rule.expected_value).toLowerCase();
      break;

    case 'GREATER_THAN':
      isSatisfied = Number(userVal) > Number(rule.expected_value);
      break;

    case 'LESS_THAN':
      isSatisfied = Number(userVal) < Number(rule.expected_value);
      break;

    case 'GREATER_EQUAL':
      isSatisfied = Number(userVal) >= Number(rule.expected_value);
      break;

    case 'LESS_EQUAL':
      isSatisfied = Number(userVal) <= Number(rule.expected_value);
      break;

    case 'IN_LIST':
      if (Array.isArray(rule.expected_value)) {
        isSatisfied = rule.expected_value.some(
          v => String(v).toLowerCase() === String(userVal).toLowerCase()
        );
      }
      break;

    case 'NOT_IN_LIST':
      if (Array.isArray(rule.expected_value)) {
        isSatisfied = !rule.expected_value.some(
          v => String(v).toLowerCase() === String(userVal).toLowerCase()
        );
      }
      break;

    case 'CONTAINS':
      if (typeof userVal === 'string' && typeof rule.expected_value === 'string') {
        isSatisfied = userVal.toLowerCase().includes(rule.expected_value.toLowerCase());
      }
      break;

    default:
      isSatisfied = false;
  }

  return {
    rule,
    user_value: userVal,
    satisfied: isSatisfied,
    is_missing_info: false,
    message: isSatisfied
      ? 'Condition successfully met'
      : rule.failure_reason?.en || 'Does not satisfy the required threshold'
  };
}

/**
 * Derives rules for a scheme if not explicitly defined in the catalog entry.
 */
function getEffectiveRules(scheme: Scheme): EligibilityRule[] {
  if (scheme.rules && scheme.rules.length > 0) {
    return scheme.rules;
  }

  const generatedRules: EligibilityRule[] = [];

  // State / Domicile Rule
  if (scheme.level === 'Central' || scheme.state === 'All India' || !scheme.state) {
    generatedRules.push({
      rule_id: `rule-nat-${scheme.slug}`,
      scheme_id: scheme.scheme_id,
      field_name: 'state',
      operator: 'NOT_EQUALS',
      expected_value: '',
      is_mandatory: false,
      description: {
        en: 'Available to residents across all Indian States & Union Territories (Central Scheme)',
        hi: 'सभी भारतीय राज्यों और केंद्र शासित प्रदेशों के निवासियों के लिए उपलब्ध',
        te: 'అన్ని భారతీయ రాష్ట్రాలు మరియు కేంద్రపాలిత ప్రాంతాల నివాసితులకు అందుబాటులో ఉంది'
      }
    });
  } else {
    generatedRules.push({
      rule_id: `rule-st-${scheme.slug}`,
      scheme_id: scheme.scheme_id,
      field_name: 'state',
      operator: 'EQUALS',
      expected_value: scheme.state,
      is_mandatory: true,
      description: {
        en: `Must be a domicile / resident of ${scheme.state}`,
        hi: `${scheme.state} का मूल निवासी होना चाहिए`,
        te: `${scheme.state} స్థానిక నివాసి అయి ఉండాలి`
      },
      failure_reason: {
        en: `Scheme is exclusively notified for residents of ${scheme.state}`,
        hi: `यह योजना विशेष रूप से ${scheme.state} के निवासियों के लिए है`,
        te: `ఈ పథకం ప్రత్యేకంగా ${scheme.state} నివాసితులకు మాత్రమే వర్తిస్తుంది`
      }
    });
  }

  // Beneficiary Target Rule (e.g. Farmers, Women, Students)
  const combinedText = `${scheme.beneficiary_type || ''} ${scheme.target_beneficiaries || ''} ${scheme.eligibility || ''} ${scheme.scheme_name || ''}`.toLowerCase();

  if (combinedText.includes('farmer') || combinedText.includes('agriculture') || combinedText.includes('kisan')) {
    generatedRules.push({
      rule_id: `rule-farmer-${scheme.slug}`,
      scheme_id: scheme.scheme_id,
      field_name: 'is_farmer',
      operator: 'EQUALS',
      expected_value: true,
      is_mandatory: true,
      description: {
        en: 'Applicant or household must be actively engaged in farming / agriculture',
        hi: 'आवेदक या परिवार सक्रिय रूप से कृषि कार्य में लगा होना चाहिए',
        te: 'దరఖాస్తుదారు లేదా కుటుంబం వ్యవసాయంలో నిమగ్నమై ఉండాలి'
      },
      failure_reason: {
        en: 'Scheme intended specifically for agricultural landholders / cultivators',
        hi: 'योजना विशेष रूप से किसानों के लिए बनाई गई है',
        te: 'ఈ పథకం ప్రత్యేకంగా రైతులకు మాత్రమే నిర్దేశించబడింది'
      }
    });
  }

  if (combinedText.includes('woman') || combinedText.includes('women') || combinedText.includes('girl') || combinedText.includes('widow') || combinedText.includes('maternity')) {
    generatedRules.push({
      rule_id: `rule-gender-${scheme.slug}`,
      scheme_id: scheme.scheme_id,
      field_name: 'gender',
      operator: 'EQUALS',
      expected_value: 'Female',
      is_mandatory: true,
      description: {
        en: 'Targeted welfare support for women and female beneficiaries',
        hi: 'महिला लाभार्थियों के लिए लक्षित कल्याणकारी सहायता',
        te: 'మహిళా లబ్ధిదారుల కోసం సంక్షేమ పథకం'
      },
      failure_reason: {
        en: 'Scheme provides exclusive benefits for female applicants',
        hi: 'यह योजना केवल महिला आवेदकों के लिए है',
        te: 'ఈ పథకం మహిళా దరఖాస్తుదారులకు మాత్రమే వర్తిస్తుంది'
      }
    });
  }

  if (combinedText.includes('student') || combinedText.includes('scholarship') || combinedText.includes('education')) {
    generatedRules.push({
      rule_id: `rule-edu-${scheme.slug}`,
      scheme_id: scheme.scheme_id,
      field_name: 'occupation',
      operator: 'EQUALS',
      expected_value: 'Student',
      is_mandatory: false,
      description: {
        en: 'Enrolled student pursuing recognized primary, secondary, or higher education',
        hi: 'मान्यता प्राप्त प्राथमिक, माध्यमिक या उच्च शिक्षा प्राप्त कर रहा छात्र',
        te: 'గుర్తింపు పొందిన విద్యాసంస్థలో చదువుతున్న విద్యార్థి'
      }
    });
  }

  if (combinedText.includes('bpl') || combinedText.includes('below poverty line') || combinedText.includes('antodaya') || combinedText.includes('ration card')) {
    generatedRules.push({
      rule_id: `rule-bpl-${scheme.slug}`,
      scheme_id: scheme.scheme_id,
      field_name: 'is_bpl_card_holder',
      operator: 'EQUALS',
      expected_value: true,
      is_mandatory: true,
      description: {
        en: 'Household holds a valid Below Poverty Line (BPL) or Antyodaya ration card',
        hi: 'परिवार के पास वैध बीपीएल या अंत्योदय राशन कार्ड होना चाहिए',
        te: 'కుటుంబానికి చెల్లుబాటు అయ్యే బిపిఎల్ లేదా అంత్యోదయ రేషన్ కార్డు ఉండాలి'
      },
      failure_reason: {
        en: 'Requires verified BPL status per civil supplies registry',
        hi: 'बीपीएल स्थिति का सत्यापन आवश्यक है',
        te: 'ధృవీకరించబడిన బిపిఎల్ స్థితి అవసరం'
      }
    });
  }

  return generatedRules;
}

/**
 * Evaluates all rules of a scheme against an applicant profile.
 * Supports logical AND groups and transparent scoring.
 */
export function evaluateSchemeEligibility(scheme: Scheme, profile: UserProfile): SchemeEligibilityResult {
  const satisfied: RuleEvaluationDetail[] = [];
  const unsatisfied: RuleEvaluationDetail[] = [];
  const missingInfo: RuleEvaluationDetail[] = [];

  let mandatoryCount = 0;
  let mandatorySatisfiedCount = 0;
  let optionalCount = 0;
  let optionalSatisfiedCount = 0;

  const rules = getEffectiveRules(scheme);

  for (const rule of rules) {
    const evalRes = evaluateSingleRule(rule, profile);

    if (evalRes.is_missing_info) {
      missingInfo.push(evalRes);
      if (rule.is_mandatory) mandatoryCount++;
      else optionalCount++;
    } else if (evalRes.satisfied) {
      satisfied.push(evalRes);
      if (rule.is_mandatory) {
        mandatoryCount++;
        mandatorySatisfiedCount++;
      } else {
        optionalCount++;
        optionalSatisfiedCount++;
      }
    } else {
      unsatisfied.push(evalRes);
      if (rule.is_mandatory) mandatoryCount++;
      else optionalCount++;
    }
  }

  // Scheme is eligible only if ALL evaluated mandatory conditions are met and none failed
  const hasMandatoryFailure = unsatisfied.some(r => r.rule.is_mandatory);
  const isEligible = !hasMandatoryFailure && mandatorySatisfiedCount === mandatoryCount && mandatoryCount > 0;

  // Calculate transparent matching score
  const totalWeight = (mandatoryCount * 2) + (optionalCount * 1);
  const earnedWeight = (mandatorySatisfiedCount * 2) + (optionalSatisfiedCount * 1);

  const rawScore = totalWeight > 0 ? (earnedWeight / totalWeight) * 100 : 75;
  const matchingScore = Math.round(rawScore);

  let verdictSummary = '';
  if (isEligible) {
    verdictSummary = 'Appears eligible based on matching structured criteria.';
  } else if (hasMandatoryFailure) {
    verdictSummary = 'Does not meet one or more mandatory eligibility requirements.';
  } else if (missingInfo.length > 0) {
    verdictSummary = `Potentially eligible; requires confirmation of ${missingInfo.length} detail(s).`;
  } else {
    verdictSummary = 'Criteria criteria partially matched.';
  }

  return {
    scheme,
    is_eligible: isEligible,
    matching_score: matchingScore,
    satisfied_rules: satisfied,
    unsatisfied_rules: unsatisfied,
    missing_info_rules: missingInfo,
    verdict_summary: verdictSummary,
    recommendation_rank: matchingScore
  };
}

/**
 * Runs the eligibility engine across all active schemes and sorts them by recommendation rank.
 */
export function rankSchemesForProfile(schemes: Scheme[], profile: UserProfile): SchemeEligibilityResult[] {
  const results = schemes
    .filter(s => s.status === 'Active' || !s.status)
    .map(s => evaluateSchemeEligibility(s, profile));

  // Sort: Eligible first, then descending by matching score, then by benefits
  return results.sort((a, b) => {
    if (a.is_eligible && !b.is_eligible) return -1;
    if (!a.is_eligible && b.is_eligible) return 1;
    if (b.matching_score !== a.matching_score) {
      return b.matching_score - a.matching_score;
    }
    return (b.scheme.financial_benefit_amount || 0) - (a.scheme.financial_benefit_amount || 0);
  });
}
