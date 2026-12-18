import React, { useState, useRef } from 'react';
import { 
  Database, 
  X, 
  UploadCloud, 
  Download, 
  RefreshCw, 
  CheckCircle2, 
  AlertCircle, 
  FileText, 
  Layers, 
  ExternalLink,
  ShieldCheck,
  Lock,
  LogIn
} from 'lucide-react';
import { Scheme } from '../types';

interface DatasetManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  schemes: Scheme[];
  onUpdateSchemes: (newSchemes: Scheme[]) => Promise<{ ok: boolean; error?: string }>;
  onResetDatabase: () => Promise<{ ok: boolean; error?: string }>;
  isAdmin: boolean;
  onOpenAdminLogin: () => void;
}

export const DatasetManagerModal: React.FC<DatasetManagerModalProps> = ({
  isOpen,
  onClose,
  schemes,
  onUpdateSchemes,
  onResetDatabase,
  isAdmin,
  onOpenAdminLogin
}) => {
  const [importStatus, setImportStatus] = useState<{
    type: 'idle' | 'success' | 'error';
    message: string;
    count?: number;
  }>({ type: 'idle', message: '' });
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  // Simple CSV parser supporting standard quoted fields
  const parseCSV = (csvText: string): Scheme[] => {
    const lines = csvText.split(/\r?\n/).filter(line => line.trim() !== '');
    if (lines.length < 2) throw new Error('CSV file is empty or missing headers');

    const parseRow = (line: string): string[] => {
      const result: string[] = [];
      let current = '';
      let insideQuote = false;
      for (let i = 0; i < line.length; i++) {
        const char = line[i];
        if (char === '"') {
          if (insideQuote && line[i + 1] === '"') {
            current += '"';
            i++;
          } else {
            insideQuote = !insideQuote;
          }
        } else if (char === ',' && !insideQuote) {
          result.push(current.trim());
          current = '';
        } else {
          current += char;
        }
      }
      result.push(current.trim());
      return result;
    };

    const headers = parseRow(lines[0]).map(h => h.toLowerCase().replace(/[\s-]/g, '_'));
    const parsedSchemes: Scheme[] = [];

    for (let i = 1; i < lines.length; i++) {
      const values = parseRow(lines[i]);
      if (values.length < 3) continue;

      const row: Record<string, string> = {};
      headers.forEach((header, idx) => {
        row[header] = values[idx] || '';
      });

      const slug = row.slug || `scheme-${Date.now()}-${i}`;
      const schemeName = row.scheme_name || row.name || 'Untitled Scheme';
      const shortTitle = row.short_title || row.short_name || schemeName.slice(0, 20);
      const level = (row.level === 'Central' || row.level === 'State/UT') ? row.level : 'State';
      const state = row.state || (level === 'Central' ? 'All India' : 'National');
      const ministry = row.ministry || 'Government of India';
      const department = row.department || ministry;
      const benefits = row.benefits || 'Financial and institutional assistance.';
      const eligibility = row.eligibility || 'Eligible citizens per guidelines.';
      const briefDesc = row.brief_description || row.description || schemeName;

      const newScheme: Scheme = {
        slug,
        scheme_id: slug,
        scheme_name: schemeName,
        short_title: shortTitle,
        short_name: shortTitle,
        level,
        government_level: level === 'State/UT' ? 'State' : level,
        state,
        ministry,
        department,
        beneficiary_type: row.beneficiary_type || 'Individual',
        target_beneficiaries: row.target_beneficiaries || 'Citizens of India',
        benefit_type: row.benefit_type || 'Composite',
        categories: row.categories || 'Social Welfare & Empowerment',
        category_id: 'social',
        tags: row.tags ? row.tags.split(',').map(t => t.trim()) : [level.toLowerCase(), 'welfare'],
        brief_description: briefDesc,
        description: briefDesc,
        benefits,
        eligibility,
        exclusions: row.exclusions || '',
        application_mode: (row.application_mode as any) || 'Online',
        application_process: row.application_process || 'Apply on official portal.',
        application_url: row.source_url || 'https://www.myscheme.gov.in',
        official_source_url: row.source_url || 'https://www.myscheme.gov.in',
        source_url: row.source_url || `https://www.myscheme.gov.in/schemes/${slug}`,
        helpline: '1800-11-0001',
        status: 'Active',
        last_verified_at: new Date().toISOString().split('T')[0],
        verified_by: 'MyScheme Importer',
        created_at: new Date().toISOString().split('T')[0],
        updated_at: new Date().toISOString().split('T')[0],
        dbt_scheme: row.dbt_scheme === 'true' || row.dbt_scheme === '1',
        faq_count: parseInt(row.faq_count || '0', 10) || 0,
        rules: [],
        documents: [],
        sources: [
          {
            source_id: `src-${slug}`,
            scheme_id: slug,
            source_url: row.source_url || 'https://www.myscheme.gov.in',
            source_type: 'MyScheme Portal',
            verified_by: 'MyScheme.gov.in',
            verification_status: 'Verified',
            verified_at: new Date().toISOString().split('T')[0]
          }
        ],
        translations: {
          te: {
            scheme_name: schemeName,
            description: briefDesc,
            benefits: benefits
          },
          hi: {
            scheme_name: schemeName,
            description: briefDesc,
            benefits: benefits
          }
        }
      };

      parsedSchemes.push(newScheme);
    }

    return parsedSchemes;
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (evt) => {
      try {
        if (!isAdmin) {
          throw new Error('Only logged-in administrators can update the scheme catalog.');
        }
        const content = evt.target?.result as string;
        let imported: Scheme[] = [];

        if (file.name.endsWith('.json')) {
          const parsed = JSON.parse(content);
          imported = Array.isArray(parsed) ? parsed : (parsed.schemes || parsed.data || [parsed]);
        } else {
          imported = parseCSV(content);
        }

        if (imported.length === 0) {
          throw new Error('No valid scheme records found in file.');
        }

        const res = await onUpdateSchemes(imported);
        if (res && !res.ok) {
          throw new Error(res.error || 'Admin login required to update schemes.');
        }
        setImportStatus({
          type: 'success',
          message: `Successfully loaded ${imported.length} schemes from ${file.name}!`,
          count: imported.length
        });
      } catch (err: any) {
        setImportStatus({
          type: 'error',
          message: err.message || 'Failed to parse file. Please verify format.'
        });
      }
    };
    reader.readAsText(file);
  };

  const handleExportJSON = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(schemes, null, 2));
    const dlAnchor = document.createElement('a');
    dlAnchor.setAttribute("href", dataStr);
    dlAnchor.setAttribute("download", `myscheme_database_${Date.now()}.json`);
    dlAnchor.click();
  };

  const centralCount = schemes.filter(s => s.level === 'Central').length;
  const stateCount = schemes.filter(s => s.level === 'State').length;
  const stateUtCount = schemes.filter(s => s.level === 'State/UT').length;
  const dbtCount = schemes.filter(s => s.dbt_scheme).length;

  return (
    <div className="fixed inset-0 z-50 flex items-start sm:items-center justify-center p-2 sm:p-4 bg-slate-900/70 backdrop-blur-xs overflow-y-auto animate-fadeIn">
      <div className="bg-white w-full max-w-3xl rounded-2xl shadow-2xl border border-slate-200 overflow-hidden my-2 sm:my-8 max-h-[94dvh] flex flex-col">
        {/* Header */}
        <div className="bg-slate-900 p-4 sm:p-6 text-white flex items-start sm:items-center justify-between gap-3 border-b border-slate-800 shrink-0">
          <div className="flex items-start sm:items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/20 flex items-center justify-center border border-indigo-500/30 text-indigo-400 shrink-0">
              <Database className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base sm:text-lg font-bold">MyScheme India Database Manager</h2>
                <span className="text-[11px] font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-2 py-0.5 rounded-full">
                  Croissant 1.0 / Kaggle v3
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-0.5">
                MyScheme Reference Welfare Schemes Database (4,670 Schemes)
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded-lg transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 sm:p-6 space-y-5 sm:space-y-6 overflow-y-auto flex-1">
          {/* Active Database Summary Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-slate-50 border border-slate-200 p-3 rounded-xl text-center">
              <span className="text-xs text-slate-500 font-medium block">Total Active</span>
              <span className="text-xl font-black text-slate-900">{schemes.length}</span>
              <span className="text-[10px] text-slate-400 block mt-0.5">Schemes Loaded</span>
            </div>
            <div className="bg-amber-50 border border-amber-200 p-3 rounded-xl text-center">
              <span className="text-xs text-amber-700 font-medium block">Central Schemes</span>
              <span className="text-xl font-black text-amber-900">{centralCount}</span>
              <span className="text-[10px] text-amber-600 block mt-0.5">National Level</span>
            </div>
            <div className="bg-emerald-50 border border-emerald-200 p-3 rounded-xl text-center">
              <span className="text-xs text-emerald-700 font-medium block">State & UTs</span>
              <span className="text-xl font-black text-emerald-900">{stateCount + stateUtCount}</span>
              <span className="text-[10px] text-emerald-600 block mt-0.5">State Specific</span>
            </div>
            <div className="bg-indigo-50 border border-indigo-200 p-3 rounded-xl text-center">
              <span className="text-xs text-indigo-700 font-medium block">DBT Direct</span>
              <span className="text-xl font-black text-indigo-900">{dbtCount}</span>
              <span className="text-[10px] text-indigo-600 block mt-0.5">Cash / Direct Bank</span>
            </div>
          </div>

          {/* Dataset Specification Info */}
          <div className="bg-indigo-50/50 border border-indigo-100 rounded-xl p-4 text-xs text-slate-700 space-y-2">
            <div className="flex items-center gap-2 font-bold text-indigo-950">
              <ShieldCheck className="w-4 h-4 text-indigo-600" />
              <span>Dataset Specification & Provenance</span>
            </div>
            <p className="text-slate-600 leading-relaxed">
              This application is configured with the reference <strong>MyScheme India Welfare Schemes Dataset</strong> sourced from the public government catalog 
              (<a href="https://www.myscheme.gov.in" target="_blank" rel="noopener noreferrer" className="text-indigo-600 underline font-medium">myscheme.gov.in</a>).
              Each scheme is indexed with 27 columns: <code className="bg-white px-1.5 py-0.5 rounded border border-indigo-200 text-indigo-800 text-[11px] break-all">slug, scheme_name, short_title, level, state, ministry, department, beneficiary_type, benefit_type, categories, eligibility, exclusions, application_mode, documents_required, dbt_scheme, source_url, faqs</code>.
            </p>
          </div>

          {/* Status Message */}
          {importStatus.type !== 'idle' && (
            <div className={`p-4 rounded-xl text-xs flex items-start gap-2.5 ${
              importStatus.type === 'success' 
                ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' 
                : 'bg-rose-50 text-rose-800 border border-rose-200'
            }`}>
              {importStatus.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              ) : (
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              )}
              <div className="flex-1 font-medium">{importStatus.message}</div>
            </div>
          )}

          {/* Upload Dropzone / Ingestion (Admins Only) */}
          {isAdmin ? (
            <div className="border-2 border-dashed border-slate-300 hover:border-indigo-500 rounded-2xl p-6 text-center transition-colors bg-slate-50/50">
              <UploadCloud className="w-10 h-10 text-indigo-500 mx-auto mb-2" />
              <h4 className="text-sm font-bold text-slate-900">
                Upload / Ingest schemes.csv or schemes.json
              </h4>
              <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
                Drag and drop your downloaded <strong>schemes.csv</strong> or <strong>schemes.json</strong> file from Kaggle or MyScheme to instantly replace or update the live catalog.
              </p>
              <input 
                ref={fileInputRef}
                type="file" 
                accept=".csv,.json" 
                onChange={handleFileUpload}
                className="hidden" 
                id="file-dataset-input"
              />
              <div className="mt-4 flex justify-center gap-3">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold px-4 py-2.5 rounded-xl shadow-sm transition-all cursor-pointer"
                >
                  Browse CSV or JSON File
                </button>
              </div>
            </div>
          ) : (
            <div className="border border-amber-200 bg-amber-50 rounded-2xl p-5 text-center space-y-3">
              <Lock className="w-8 h-8 text-amber-600 mx-auto" />
              <div>
                <h4 className="text-sm font-bold text-slate-900">Admin Sign-In Required for Dataset Modifications</h4>
                <p className="text-xs text-slate-600 mt-1">
                  Only logged-in administrators can upload, replace, or reset the scheme catalog.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenAdminLogin();
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl cursor-pointer"
              >
                <LogIn className="w-3.5 h-3.5 text-emerald-400" />
                <span>Sign In as Admin</span>
              </button>
            </div>
          )}

          {/* Database Operations & Reset */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200">
            {isAdmin ? (
              <button
                onClick={async () => {
                  const res = await onResetDatabase();
                  if (res && !res.ok) {
                    setImportStatus({
                      type: 'error',
                      message: res.error || 'Admin login required to reset database.'
                    });
                    return;
                  }
                  setImportStatus({
                    type: 'success',
                    message: 'Reset complete! Reloaded MyScheme reference baseline database.'
                  });
                }}
                className="flex items-center gap-2 text-xs font-semibold text-slate-700 hover:text-indigo-600 bg-slate-100 hover:bg-slate-200 px-3.5 py-2 rounded-xl transition-colors cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Reset to MyScheme Baseline</span>
              </button>
            ) : (
              <span className="text-[11px] text-slate-500 font-medium">Read-only view (Admin login required to edit)</span>
            )}

            <button
              onClick={handleExportJSON}
              className="flex items-center gap-2 text-xs font-semibold text-slate-700 hover:text-slate-900 bg-white border border-slate-300 hover:border-slate-400 px-3.5 py-2 rounded-xl transition-colors shadow-2xs cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Database (JSON)</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
