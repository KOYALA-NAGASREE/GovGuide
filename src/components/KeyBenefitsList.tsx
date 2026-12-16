import React, { useMemo } from 'react';
import { CheckCircle2, IndianRupee, Sparkles, TrendingUp } from 'lucide-react';
import { parseBenefitPoints, formatBenefitPoint } from '../utils/benefitFormatter';

interface KeyBenefitsListProps {
  benefitsText?: string;
  variant?: 'full' | 'compact' | 'table';
  maxItems?: number;
  highlightAmounts?: boolean;
  className?: string;
}

/**
 * Highlights monetary figures, percentages, and key metrics in text for effortless scanning.
 */
function renderHighlightedText(text: string) {
  // Regex to match Indian currency amounts, percentages, and major terms
  const tokenRegex = /((?:₹|Rs\.?)\s*[\d,]+(?:\.\d+)?(?:\s*(?:lakhs?|crores?|thousand))?|\b\d+(?:\.\d+)?%|DBT|Direct Benefit Transfer)/gi;

  const parts = text.split(tokenRegex);
  if (parts.length <= 1) {
    return text;
  }

  return parts.map((part, i) => {
    if (!part) return null;
    const isToken = tokenRegex.test(part);
    tokenRegex.lastIndex = 0; // reset regex state

    if (isToken) {
      return (
        <span
          key={i}
          className="font-bold text-emerald-950 bg-emerald-100/90 px-1.5 py-0.5 rounded text-[11px] sm:text-xs border border-emerald-300/80 inline-block my-0.5 tracking-tight"
        >
          {part}
        </span>
      );
    }
    return <span key={i}>{part}</span>;
  });
}

export const KeyBenefitsList: React.FC<KeyBenefitsListProps> = ({
  benefitsText,
  variant = 'full',
  maxItems,
  className = ''
}) => {
  const points = useMemo(() => {
    const rawPoints = parseBenefitPoints(benefitsText);
    return rawPoints.map((pt, idx) => formatBenefitPoint(pt, idx));
  }, [benefitsText]);

  if (!points || points.length === 0) {
    return (
      <div className="text-xs text-slate-500 italic py-1">
        Benefits provided per official department guidelines.
      </div>
    );
  }

  // Determine display points
  const displayPoints = maxItems ? points.slice(0, maxItems) : points;
  const remainingCount = maxItems && points.length > maxItems ? points.length - maxItems : 0;

  // COMPACT VARIANT (Used inside SchemeCard)
  if (variant === 'compact') {
    return (
      <div className={`space-y-1.5 ${className}`}>
        {displayPoints.map((item) => (
          <div key={item.id} className="flex items-start gap-1.5 text-xs text-slate-800 leading-snug">
            <span className="w-4 h-4 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center flex-shrink-0 mt-0.5">
              {item.isFinancial ? (
                <IndianRupee className="w-2.5 h-2.5 text-emerald-700" />
              ) : (
                <CheckCircle2 className="w-2.5 h-2.5 text-emerald-700" />
              )}
            </span>
            <div className="flex-1 font-medium line-clamp-2">
              {item.label && (
                <span className="font-bold text-slate-900 mr-1">
                  {item.label}:
                </span>
              )}
              <span>{item.detail}</span>
            </div>
          </div>
        ))}

        {remainingCount > 0 && (
          <p className="text-[11px] font-semibold text-indigo-700 pl-5 pt-0.5">
            +{remainingCount} more benefit highlight{remainingCount > 1 ? 's' : ''}
          </p>
        )}
      </div>
    );
  }

  // TABLE VARIANT (Used inside SchemeComparisonModal)
  if (variant === 'table') {
    return (
      <ul className={`space-y-2 text-xs leading-relaxed ${className}`}>
        {displayPoints.map((item) => (
          <li
            key={item.id}
            className="flex items-start gap-2 bg-emerald-50/50 p-2 rounded-lg border border-emerald-100/80"
          >
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0 mt-0.5" />
            <div className="flex-1 text-slate-800">
              {item.label && (
                <strong className="text-emerald-950 font-bold block mb-0.5">
                  {item.label}
                </strong>
              )}
              <span>{renderHighlightedText(item.detail)}</span>
            </div>
          </li>
        ))}
      </ul>
    );
  }

  // FULL VARIANT (Used inside SchemeDetailsModal)
  return (
    <div className={`space-y-2.5 ${className}`}>
      {displayPoints.map((item, index) => (
        <div
          key={item.id}
          className="p-3.5 bg-emerald-50/70 border border-emerald-200/90 rounded-xl flex items-start gap-3 transition-colors hover:bg-emerald-50 hover:border-emerald-300"
        >
          {/* Status / Type Icon */}
          <div
            className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 font-bold text-xs shadow-xs ${
              item.isFinancial
                ? 'bg-emerald-600 text-white'
                : 'bg-indigo-600 text-white'
            }`}
          >
            {item.isFinancial ? (
              <IndianRupee className="w-4 h-4 text-white" />
            ) : index === 0 ? (
              <Sparkles className="w-4 h-4 text-white" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-white" />
            )}
          </div>

          {/* Highlight Point Content */}
          <div className="flex-1 min-w-0">
            {item.label ? (
              <div>
                <span className="font-bold text-slate-900 text-xs sm:text-sm tracking-tight block text-emerald-950">
                  {item.label}
                </span>
                <p className="text-xs sm:text-sm text-slate-800 mt-1 leading-relaxed">
                  {renderHighlightedText(item.detail)}
                </p>
              </div>
            ) : (
              <p className="text-xs sm:text-sm text-slate-800 font-medium leading-relaxed">
                {renderHighlightedText(item.detail)}
              </p>
            )}

            {/* If there are extracted highlight tags, display them as quick badges */}
            {item.highlightTokens.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 mt-2">
                {item.highlightTokens.map((token, tIdx) => (
                  <span
                    key={tIdx}
                    className="inline-flex items-center gap-1 text-[11px] font-bold bg-white text-emerald-800 border border-emerald-300 px-2 py-0.5 rounded-md shadow-2xs"
                  >
                    <TrendingUp className="w-3 h-3 text-emerald-600" />
                    {token}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
};
