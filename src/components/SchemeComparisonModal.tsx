import React from 'react';
import { 
  Scale, 
  X, 
  ExternalLink, 
  CheckCircle2, 
  AlertCircle, 
  Building2, 
  FileText,
  Clock,
  ArrowRight
} from 'lucide-react';
import { Scheme, Language } from '../types';
import { UI_STRINGS } from '../utils/translations';
import { KeyBenefitsList } from './KeyBenefitsList';

interface SchemeComparisonModalProps {
  schemes: Scheme[];
  language: Language;
  onClose: () => void;
  onRemoveScheme: (id: string) => void;
  onSelectScheme: (scheme: Scheme) => void;
}

export const SchemeComparisonModal: React.FC<SchemeComparisonModalProps> = ({
  schemes,
  language,
  onClose,
  onRemoveScheme,
  onSelectScheme
}) => {
  const t = UI_STRINGS[language];

  if (schemes.length === 0) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
        <div className="bg-white rounded-2xl p-8 max-w-md w-full text-center shadow-xl border border-slate-200">
          <Scale className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-lg font-bold text-slate-900">No Schemes to Compare</h3>
          <p className="text-xs text-slate-500 mt-1">
            Click the "Compare" button on 2 or more scheme cards to evaluate benefits side-by-side.
          </p>
          <button
            onClick={onClose}
            className="mt-6 w-full py-2.5 bg-indigo-600 text-white rounded-xl font-semibold text-xs"
          >
            Back to Catalog
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start sm:items-center justify-center p-2 sm:p-4 bg-slate-900/70 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white w-full max-w-6xl rounded-2xl shadow-2xl border border-slate-200 overflow-hidden my-2 sm:my-8 max-h-[94dvh] flex flex-col">
        {/* Header */}
        <div className="p-4 sm:p-6 bg-slate-900 text-white flex items-start sm:items-center justify-between gap-3 border-b border-slate-800 shrink-0">
          <div className="flex items-start sm:items-center gap-2.5 min-w-0">
            <Scale className="w-5 h-5 text-indigo-400 shrink-0 mt-0.5 sm:mt-0" />
            <div className="min-w-0">
              <h2 className="text-base sm:text-xl font-bold">{t.comparing_title}</h2>
              <p className="text-xs text-slate-400">
                Factual matrix comparing benefits, eligibility, and procedural requirements without arbitrary ranking.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Matrix Table */}
        <div className="p-3 sm:p-6 overflow-x-auto overflow-y-auto flex-1 text-xs">
          <table className="w-full border-collapse">
            <thead>
              <tr className="border-b border-slate-200">
                <th className="p-2.5 sm:p-3 text-left font-bold text-slate-400 uppercase min-w-[125px] sm:w-48 bg-slate-50">
                  Feature / Parameter
                </th>
                {schemes.map((scheme) => (
                  <th key={scheme.scheme_id} className="p-2.5 sm:p-3 text-left font-bold text-slate-900 min-w-[205px] sm:min-w-[240px] max-w-[300px]">
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-sm font-bold text-indigo-900 block line-clamp-2">
                        {language !== 'en' ? scheme.translations?.[language]?.scheme_name || scheme.scheme_name : scheme.scheme_name}
                      </span>
                      <button
                        onClick={() => onRemoveScheme(scheme.scheme_id)}
                        className="text-slate-400 hover:text-rose-600 p-1"
                        title="Remove from comparison"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                    <span className="text-[10px] font-semibold text-slate-500 block mt-1">
                      {scheme.government_level} ({scheme.state})
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {/* Ministry */}
              <tr>
                <td className="p-3 font-semibold text-slate-600 bg-slate-50/70">
                  Nodal Ministry
                </td>
                {schemes.map((s) => (
                  <td key={s.scheme_id} className="p-3 text-slate-800 leading-relaxed font-medium">
                    {s.ministry}
                  </td>
                ))}
              </tr>

              {/* Benefits */}
              <tr>
                <td className="p-3 font-semibold text-slate-600 bg-slate-50/70 align-top">
                  Key Benefits & Assistance
                </td>
                {schemes.map((s) => (
                  <td key={s.scheme_id} className="p-3 bg-emerald-50/30 text-emerald-950 font-medium leading-relaxed align-top">
                    <KeyBenefitsList
                      benefitsText={language !== 'en' ? s.translations?.[language]?.benefits || s.benefits : s.benefits}
                      variant="table"
                    />
                  </td>
                ))}
              </tr>

              {/* Eligibility Criteria */}
              <tr>
                <td className="p-3 font-semibold text-slate-600 bg-slate-50/70">
                  Eligibility Criteria
                </td>
                {schemes.map((s) => (
                  <td key={s.scheme_id} className="p-3 text-slate-700 leading-relaxed space-y-1">
                    {s.rules && s.rules.length > 0 ? (
                      s.rules.map((r) => (
                        <div key={r.rule_id} className="flex items-start gap-1.5">
                          <span className="text-indigo-600 font-bold">•</span>
                          <span>{r.label?.[language] || r.label?.en || r.description?.[language] || r.description?.en || 'Eligibility guideline'}</span>
                        </div>
                      ))
                    ) : (
                      <p className="text-xs text-slate-600">{s.eligibility || 'Open to all eligible citizens'}</p>
                    )}
                  </td>
                ))}
              </tr>

              {/* Required Documents */}
              <tr>
                <td className="p-3 font-semibold text-slate-600 bg-slate-50/70">
                  Required Documents
                </td>
                {schemes.map((s) => (
                  <td key={s.scheme_id} className="p-3 text-slate-700 leading-relaxed space-y-1">
                    {s.documents && s.documents.length > 0 ? (
                      s.documents.map((d) => (
                        <div key={d.document_id} className="flex items-start gap-1.5">
                          <span className="text-slate-400">📄</span>
                          <span className="font-medium text-slate-800">
                            {d.document_name?.[language] || d.document_name?.en}
                          </span>
                        </div>
                      ))
                    ) : (
                      <p className="text-xs text-slate-600">
                        {Array.isArray(s.documents_required) ? s.documents_required.join(', ') : s.documents_required || 'Standard Identity & Resident Proof'}
                      </p>
                    )}
                  </td>
                ))}
              </tr>

              {/* Application Mode */}
              <tr>
                <td className="p-3 font-semibold text-slate-600 bg-slate-50/70">
                  Application Mode
                </td>
                {schemes.map((s) => (
                  <td key={s.scheme_id} className="p-3 text-slate-800 font-semibold">
                    {s.application_mode}
                  </td>
                ))}
              </tr>

              {/* Official Link */}
              <tr>
                <td className="p-3 font-semibold text-slate-600 bg-slate-50/70">
                  Direct Government Link
                </td>
                {schemes.map((s) => (
                  <td key={s.scheme_id} className="p-3">
                    <a
                      href={s.application_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-indigo-600 hover:text-indigo-800 font-bold underline"
                    >
                      <span>Official Portal</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 text-xs font-semibold bg-slate-900 hover:bg-slate-800 text-white rounded-lg"
          >
            Close Matrix
          </button>
        </div>
      </div>
    </div>
  );
};
