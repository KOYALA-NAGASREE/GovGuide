/**
 * Utility for parsing and formatting welfare scheme benefits
 * into structured, easy-to-understand highlight points.
 */

export interface FormattedBenefitPoint {
  id: string;
  raw: string;
  label?: string;
  detail: string;
  isFinancial: boolean;
  highlightTokens: string[];
}

/**
 * Strips leading list/bullet markers, markdown decorators, and section labels.
 */
function cleanBenefitItem(item: string): string {
  let text = item.trim();
  if (!text) return '';

  // Remove markdown bold/italic/strikethrough wrappers
  text = text.replace(/^[*_~`]+|[*_~`]+$/g, '').trim();

  // Remove leading bullets: -, *, •, ~, —, –, >, #
  text = text.replace(/^[•\-*~—–>#\s]+/g, '').trim();

  // Remove leading numbers like "1. ", "1) ", "(1) ", "a) ", "i. "
  // Be careful not to remove "6% " or "100% " or "₹500 "
  text = text.replace(/^(?:\(?\d+[\.\)\:\-]\s+|\(?[a-zA-Z][\.\)]\s+)/g, '').trim();

  // Remove redundant leading prefixes like "Benefits:", "Benefit:", "Key Benefits:"
  text = text.replace(/^(?:key\s+)?benefits?\s*:\s*/i, '').trim();

  return text;
}

/**
 * Intelligently parses raw benefit strings (paragraphs, pipe-separated, bullet-separated, 
 * or sentences) into an array of discrete highlight points.
 */
export function parseBenefitPoints(rawBenefits?: string): string[] {
  if (!rawBenefits || typeof rawBenefits !== 'string') {
    return [];
  }

  let text = rawBenefits.replace(/\t/g, ' ').replace(/\r/g, '').trim();
  if (!text) return [];

  let rawSegments: string[] = [];

  // 1. Pipe-separated (|)
  if (text.includes('|')) {
    rawSegments = text.split('|');
  }
  // 2. Newline-separated (\n)
  else if (text.includes('\n')) {
    rawSegments = text.split('\n');
  }
  // 3. Dash/bullet separated within sentence: e.g. "something.- Next point" or " - Point"
  else if (/(?:\.\s*-\s*|\s+-\s+|[•~])/.test(text)) {
    rawSegments = text.split(/(?:\.\s*-\s*|\s+-\s+|[•~])/);
  }
  // 4. Semicolon-separated (; ) if multiple distinct clauses
  else if (text.includes(';') && text.split(';').length >= 2) {
    rawSegments = text.split(';');
  }
  // 5. Numbered markers like "1. ... 2. ..." or "(1) ... (2) ..."
  else if (/(?:^|\s)(?:\d+[\.\)]|\([a-z0-9]+\))\s+[A-Z₹]/.test(text)) {
    rawSegments = text.split(/(?:^|\s)(?:\d+[\.\)]|\([a-z0-9]+\))\s+/);
  }
  // 6. Sentence boundary split (protect abbreviations like e.g., i.e., Rs., No., Dr., Mr., p.a., p.m.)
  else {
    const sentenceSplits = text.split(
      /(?<!\be\.g)(?<!\bi\.e)(?<!\bRs)(?<!\bNo)(?<!\bDr)(?<!\bMr)(?<!\bMrs)(?<!\bGovt)(?<!\bp\.a)(?<!\bp\.m)\.\s+(?=[A-Z0-9₹"'\(])/
    );
    rawSegments = sentenceSplits;
  }

  const results: string[] = [];
  const excludedHeaders = new Set([
    'note',
    'notes',
    'conditions',
    'condition',
    'guidelines',
    'eligibility',
    'component',
    'components',
    'standard of assistance',
    'details',
    'benefits'
  ]);

  for (const raw of rawSegments) {
    const cleaned = cleanBenefitItem(raw);
    if (!cleaned || cleaned.length < 3) continue;

    // Filter out pure header labels like "NOTE:", "Conditions"
    const lowerHeader = cleaned.toLowerCase().replace(/[:\-_]+$/, '').trim();
    if (excludedHeaders.has(lowerHeader)) continue;

    results.push(cleaned);
  }

  // Fallback: If nothing extracted but text existed, return the cleaned raw string
  if (results.length === 0 && text.length > 0) {
    results.push(cleanBenefitItem(text));
  }

  return results;
}

/**
 * Extracts key highlighted monetary amounts or percentages (e.g. ₹5,000, 100%, 6%)
 */
export function extractHighlightTokens(text: string): string[] {
  const matches: string[] = [];
  
  // Currency values: ₹5,000, Rs. 10,000, ₹ 6.25 lakhs, etc.
  const currencyRegex = /(?:₹|Rs\.?)\s*[\d,]+(?:\.\d+)?(?:\s*(?:lakh|crore|thousand|per\s+(?:month|year|annum|hectare|unit|family|student)))?/gi;
  let m;
  while ((m = currencyRegex.exec(text)) !== null) {
    matches.push(m[0].trim());
  }

  // Percentages: 100%, 50%, 6% p.a.
  const percentRegex = /\b\d+(?:\.\d+)?\s*%(?:\s*(?:subsidy|interest|waiver|cost|p\.a\.?))?/gi;
  while ((m = percentRegex.exec(text)) !== null) {
    matches.push(m[0].trim());
  }

  return Array.from(new Set(matches));
}

/**
 * Structures an individual benefit point for high-clarity presentation.
 */
export function formatBenefitPoint(rawPoint: string, index: number): FormattedBenefitPoint {
  const cleaned = cleanBenefitItem(rawPoint);

  // Check if string has "Label: Value" format (e.g., "Natural Death Benefit: ₹30,000 payable...")
  let label: string | undefined = undefined;
  let detail = cleaned;

  const colonMatch = cleaned.match(/^([A-Za-z0-9\s\(\)\/\-\&]{3,45})\s*:\s*(.+)$/);
  if (colonMatch) {
    const candidateLabel = colonMatch[1].trim();
    // Don't treat "Note: " or "e.g.: " as custom labels
    if (!/^(note|e\.g|i\.e)$/i.test(candidateLabel)) {
      label = candidateLabel;
      detail = colonMatch[2].trim();
    }
  }

  const isFinancial = /[₹$]|Rs\.?|INR|subsidy|stipend|grant|cash|pension|loan|lakh|crore|waive|disbursement|financial/i.test(
    cleaned
  );

  const highlightTokens = extractHighlightTokens(cleaned);

  return {
    id: `bp-${index}-${cleaned.slice(0, 15).replace(/\W+/g, '')}`,
    raw: cleaned,
    label,
    detail,
    isFinancial,
    highlightTokens
  };
}
