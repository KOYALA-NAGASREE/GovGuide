import { Scheme } from '../types';

export interface SchemeDeadlineInfo {
  scheme: Scheme;
  deadlineDate: Date;
  deadlineString: string;
  daysRemaining: number;
  isExpiringSoon: boolean; // within next 30 days (0 to 30 days)
  isUrgent: boolean; // within 10 days
  isExpired: boolean;
  statusText: string;
}

/**
 * Calculates current days remaining from any valid application_deadline or scheme_close_date.
 */
export function getSchemeDeadlineInfo(scheme: Scheme): SchemeDeadlineInfo | null {
  const deadlineRaw = scheme.application_deadline || 
    (scheme.scheme_close_date && scheme.scheme_close_date !== 'Open Ended' ? scheme.scheme_close_date : null);

  if (!deadlineRaw) return null;

  const deadlineDate = new Date(deadlineRaw);
  if (isNaN(deadlineDate.getTime())) return null;

  const now = new Date();
  // Set both to start of day for accurate calendar day count
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const targetDay = new Date(deadlineDate.getFullYear(), deadlineDate.getMonth(), deadlineDate.getDate());

  const diffMs = targetDay.getTime() - startOfToday.getTime();
  const daysRemaining = Math.round(diffMs / (1000 * 60 * 60 * 24));

  const isExpired = daysRemaining < 0;
  const isExpiringSoon = daysRemaining >= 0 && daysRemaining <= 30;
  const isUrgent = daysRemaining >= 0 && daysRemaining <= 10;

  let statusText = `${daysRemaining} days remaining`;
  if (isExpired) {
    statusText = `Closed on ${deadlineDate.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}`;
  } else if (daysRemaining === 0) {
    statusText = 'Last day today!';
  } else if (daysRemaining === 1) {
    statusText = '1 day left - Closes tomorrow!';
  }

  const deadlineFormatted = deadlineDate.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });

  return {
    scheme,
    deadlineDate,
    deadlineString: deadlineFormatted,
    daysRemaining,
    isExpiringSoon,
    isUrgent,
    isExpired,
    statusText
  };
}

/**
 * Returns all schemes that have an application deadline, sorted with closest deadlines first.
 */
export function getAllSchemesWithDeadlines(schemes: Scheme[]): SchemeDeadlineInfo[] {
  const deadlineList: SchemeDeadlineInfo[] = [];

  for (const scheme of schemes) {
    const info = getSchemeDeadlineInfo(scheme);
    if (info) {
      deadlineList.push(info);
    }
  }

  // Sort by daysRemaining ascending (earliest expiring first)
  deadlineList.sort((a, b) => {
    // Put active before expired
    if (a.isExpired && !b.isExpired) return 1;
    if (!a.isExpired && b.isExpired) return -1;
    return a.daysRemaining - b.daysRemaining;
  });

  return deadlineList;
}
