import React from 'react';
import { Bookmark, Building2, Trash2, ArrowRight } from 'lucide-react';
import { Scheme, Language } from '../types';
import { SchemeCard } from './SchemeCard';

interface SavedSchemesViewProps {
  schemes: Scheme[];
  savedIds: string[];
  language: Language;
  onSelectScheme: (scheme: Scheme) => void;
  onToggleSave: (id: string) => void;
  onToggleCompare: (scheme: Scheme) => void;
  comparedSchemes: Scheme[];
}

export const SavedSchemesView: React.FC<SavedSchemesViewProps> = ({
  schemes,
  savedIds,
  language,
  onSelectScheme,
  onToggleSave,
  onToggleCompare,
  comparedSchemes
}) => {
  const savedList = schemes.filter(s => savedIds.includes(s.scheme_id));

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      <div className="border-b border-slate-200 pb-4">
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 flex items-center gap-2">
          <Bookmark className="w-6 h-6 text-indigo-600" />
          Saved Schemes ({savedList.length})
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Review bookmarks, keep track of application procedures, and verify document requirements.
        </p>
      </div>

      {savedList.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
          <Bookmark className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-800">No Saved Schemes Yet</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            Click the bookmark icon on any scheme card in the catalog or eligibility engine to save it here for later review.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {savedList.map((scheme) => (
            <SchemeCard
              key={scheme.scheme_id}
              scheme={scheme}
              language={language}
              onSelect={onSelectScheme}
              isSaved={true}
              onToggleSave={onToggleSave}
              isCompared={comparedSchemes.some(s => s.scheme_id === scheme.scheme_id)}
              onToggleCompare={onToggleCompare}
            />
          ))}
        </div>
      )}
    </div>
  );
};
