import { Scheme } from '../types';

export interface SearchFilters {
  query?: string;
  categoryId?: string;
  governmentLevel?: 'Central' | 'State' | 'All';
  state?: string;
  applicationMode?: string;
  dbtOnly?: boolean;
}

const STOP_WORDS = new Set([
  'a', 'about', 'an', 'and', 'are', 'as', 'at', 'be', 'by', 'for', 'from',
  'how', 'in', 'is', 'it', 'of', 'on', 'or', 'that', 'the', 'this', 'to',
  'was', 'what', 'when', 'where', 'who', 'will', 'with', 'scheme', 'yojana', 'schemes'
]);

/**
 * Tokenizes and normalizes text for search indexing and querying.
 */
export function tokenizeText(text: string): string[] {
  return (text || '')
    .toLowerCase()
    .replace(/[^\w\s]/g, ' ')
    .split(/\s+/)
    .filter(token => token.length > 1 && !STOP_WORDS.has(token));
}

/**
 * Computes a relevance score between a search query and a scheme.
 */
export function calculateRelevance(scheme: Scheme, query: string): number {
  if (!query || !query.trim()) return 1;

  const cleanQuery = query.toLowerCase().trim();
  const queryTokens = tokenizeText(cleanQuery);

  let score = 0;

  const nameLower = (scheme.scheme_name || '').toLowerCase();
  const shortNameLower = (scheme.short_title || scheme.short_name || '').toLowerCase();

  // Exact name or substring match
  if (nameLower.includes(cleanQuery) || shortNameLower.includes(cleanQuery)) {
    score += 30;
  }

  // Check regional translations (Telugu & Hindi) safely
  if (
    scheme.translations?.te?.scheme_name?.toLowerCase().includes(cleanQuery) ||
    scheme.translations?.hi?.scheme_name?.toLowerCase().includes(cleanQuery)
  ) {
    score += 25;
  }

  // Check state or ministry exact match
  if (scheme.state?.toLowerCase().includes(cleanQuery) || scheme.ministry?.toLowerCase().includes(cleanQuery)) {
    score += 15;
  }

  // Token matches across attributes
  for (const token of queryTokens) {
    if (shortNameLower.includes(token)) score += 10;
    if (nameLower.includes(token)) score += 8;
    
    if (scheme.tags && scheme.tags.some((t: string) => t.toLowerCase().includes(token))) {
      score += 6;
    }

    if (scheme.categories && scheme.categories.toLowerCase().includes(token)) {
      score += 5;
    }

    if (scheme.brief_description && scheme.brief_description.toLowerCase().includes(token)) {
      score += 3;
    }

    if (scheme.benefits && scheme.benefits.toLowerCase().includes(token)) {
      score += 3;
    }
  }

  return score;
}

/**
 * High-performance search and multi-facet filtering pipeline for 4,670 schemes.
 */
export function searchAndFilterSchemes(schemes: Scheme[], filters: SearchFilters): Scheme[] {
  return schemes
    .filter(scheme => {
      // Category filter
      if (filters.categoryId && filters.categoryId !== 'all') {
        const catFilter = filters.categoryId.toLowerCase();
        const catLower = (scheme.categories || '').toLowerCase();
        const catIdLower = (scheme.category_id || '').toLowerCase();

        let matchesCat = catIdLower === catFilter || catLower.includes(catFilter);

        if (!matchesCat) {
          if (catFilter === 'agri' && (catLower.includes('agri') || catLower.includes('farm') || catLower.includes('rural'))) matchesCat = true;
          else if (catFilter === 'edu' && (catLower.includes('edu') || catLower.includes('learn') || catLower.includes('scholarship'))) matchesCat = true;
          else if (catFilter === 'health' && (catLower.includes('health') || catLower.includes('well') || catLower.includes('medic'))) matchesCat = true;
          else if (catFilter === 'women' && (catLower.includes('women') || catLower.includes('child') || catLower.includes('matern'))) matchesCat = true;
          else if (catFilter === 'business' && (catLower.includes('business') || catLower.includes('entrepreneur') || catLower.includes('bank') || catLower.includes('financ'))) matchesCat = true;
          else if (catFilter === 'housing' && (catLower.includes('housing') || catLower.includes('shelter') || catLower.includes('urban'))) matchesCat = true;
          else if (catFilter === 'social' && (catLower.includes('social') || catLower.includes('pension') || catLower.includes('empower'))) matchesCat = true;
          else if (catFilter === 'skills' && (catLower.includes('skill') || catLower.includes('employ') || catLower.includes('job'))) matchesCat = true;
        }

        if (!matchesCat) return false;
      }

      // Government level filter
      if (filters.governmentLevel && filters.governmentLevel !== 'All') {
        const isCentral = scheme.level === 'Central' || scheme.government_level === 'Central';
        if (filters.governmentLevel === 'Central' && !isCentral) return false;
        if (filters.governmentLevel === 'State' && isCentral) return false;
      }

      // State filter
      if (filters.state && filters.state !== 'All') {
        const schemeState = (scheme.state || '').toLowerCase();
        const targetState = filters.state.toLowerCase();
        
        if (targetState === 'central' || targetState === 'all india') {
          if (scheme.level !== 'Central' && schemeState !== 'all india') return false;
        } else {
          if (schemeState !== targetState && schemeState !== 'all india') {
            return false;
          }
        }
      }

      // Direct Benefit Transfer (DBT) filter
      if (filters.dbtOnly) {
        if (!scheme.dbt_scheme) return false;
      }

      // Application mode filter
      if (filters.applicationMode && filters.applicationMode !== 'All') {
        const mode = (scheme.application_mode || '').toLowerCase();
        const targetMode = filters.applicationMode.toLowerCase();
        if (!mode.includes(targetMode)) return false;
      }

      // Query search filter
      if (filters.query && filters.query.trim()) {
        const relevance = calculateRelevance(scheme, filters.query);
        return relevance > 0;
      }

      return true;
    })
    .sort((a, b) => {
      if (filters.query && filters.query.trim()) {
        const scoreB = calculateRelevance(b, filters.query);
        const scoreA = calculateRelevance(a, filters.query);
        return scoreB - scoreA;
      }
      // Default: prioritize central and verified schemes
      return (b.dbt_scheme ? 1 : 0) - (a.dbt_scheme ? 1 : 0);
    });
}
