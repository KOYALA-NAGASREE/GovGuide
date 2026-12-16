import React, { useState } from 'react';
import { 
  ShieldCheck, 
  Plus, 
  Trash2, 
  CheckCircle2, 
  AlertTriangle, 
  FileText, 
  Layers, 
  History, 
  Download, 
  Upload, 
  Clock,
  Eye,
  Edit3
} from 'lucide-react';
import { Scheme, SchemeStatus, VerificationHistory, FeedbackReport } from '../types';
import { CATEGORIES } from '../data/categories';

interface AdminDashboardProps {
  schemes: Scheme[];
  onAddScheme: (newScheme: Scheme) => void;
  onUpdateScheme: (scheme: Scheme) => void;
  onDeleteScheme: (id: string) => void;
  feedbacks: FeedbackReport[];
  onUpdateFeedbackStatus: (id: string, status: FeedbackReport['status']) => void;
  auditLogs: VerificationHistory[];
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  schemes,
  onAddScheme,
  onUpdateScheme,
  onDeleteScheme,
  feedbacks,
  onUpdateFeedbackStatus,
  auditLogs
}) => {
  const [activeTab, setActiveTab] = useState<'schemes' | 'drafts' | 'feedback' | 'audit'>('schemes');
  const [showAddForm, setShowAddForm] = useState(false);

  // New Scheme Form State
  const [newSchemeName, setNewSchemeName] = useState('');
  const [newShortName, setNewShortName] = useState('');
  const [newGovLevel, setNewGovLevel] = useState<'Central' | 'State'>('Central');
  const [newState, setNewState] = useState('All India');
  const [newCategory, setNewCategory] = useState('agri');
  const [newMinistry, setNewMinistry] = useState('');
  const [newBenefits, setNewBenefits] = useState('');
  const [newSourceUrl, setNewSourceUrl] = useState('');
  const [newAppUrl, setNewAppUrl] = useState('');
  const [newHelpline, setNewHelpline] = useState('1800-111-999');

  const handleCreateScheme = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSchemeName || !newMinistry || !newBenefits) {
      alert('Please complete the mandatory fields.');
      return;
    }

    const schemeSlug = `scheme-${Date.now()}`;
    const schemeObj: Scheme = {
      slug: schemeSlug,
      scheme_id: schemeSlug,
      scheme_name: newSchemeName,
      short_title: newShortName || newSchemeName.slice(0, 20),
      short_name: newShortName || newSchemeName.slice(0, 20),
      level: newGovLevel,
      government_level: newGovLevel,
      state: newGovLevel === 'Central' ? 'All India' : newState,
      ministry: newMinistry,
      department: `${newMinistry} Division`,
      beneficiary_type: 'Individual',
      target_beneficiaries: 'Eligible citizens per guidelines',
      benefit_type: 'Financial & Technical Assistance',
      categories: newCategory,
      category_id: newCategory,
      brief_description: `${newSchemeName} sponsored by ${newMinistry}.`,
      description: `${newSchemeName} sponsored by ${newMinistry}.`,
      benefits: newBenefits,
      eligibility: 'Applicants meeting verification guidelines.',
      exclusions: '',
      application_mode: 'Online',
      application_process: 'Apply directly through the official nodal department website.',
      application_url: newAppUrl || 'https://india.gov.in',
      official_source_url: newSourceUrl || 'https://india.gov.in',
      source_url: newSourceUrl || 'https://www.myscheme.gov.in',
      helpline: newHelpline,
      status: 'Active',
      last_verified_at: new Date().toISOString().split('T')[0],
      verified_by: 'Project Admin',
      created_at: new Date().toISOString().split('T')[0],
      updated_at: new Date().toISOString().split('T')[0],
      dbt_scheme: false,
      faq_count: 0,
      faqs: [],
      tags: [newGovLevel.toLowerCase(), newCategory],
      rules: [
        {
          rule_id: `rule-${Date.now()}-1`,
          scheme_id: `custom-${Date.now()}`,
          field_name: 'age',
          operator: 'GREATER_EQUAL',
          expected_value: 18,
          logical_group: 1,
          is_mandatory: true,
          label: {
            en: 'Applicant must be at least 18 years of age',
            te: 'దరఖాస్తుదారుడికి కనీసం 18 సంవత్సరాలు ఉండాలి',
            hi: 'आवेदक की न्यूनतम आयु 18 वर्ष होनी चाहिए'
          }
        }
      ],
      documents: [
        {
          document_id: `doc-${Date.now()}-1`,
          scheme_id: `custom-${Date.now()}`,
          document_name: {
            en: 'Aadhaar Identity Proof',
            te: 'ఆధార్ కార్డు',
            hi: 'आधार कार्ड'
          },
          description: {
            en: 'Identity verification for government registry',
            te: 'గుర్తింపు ధృవీకరణ కోసం',
            hi: 'पहचान सत्यापन हेतु'
          },
          is_mandatory: true
        }
      ],
      sources: [
        {
          source_id: `src-${Date.now()}`,
          scheme_id: `custom-${Date.now()}`,
          source_url: newSourceUrl || 'https://india.gov.in',
          source_type: 'Ministry Portal',
          verified_by: 'Project Review Desk',
          verification_status: 'Verified',
          verified_at: new Date().toISOString().split('T')[0]
        }
      ],
      translations: {
        te: {
          scheme_name: newSchemeName,
          description: `${newSchemeName} - అధికారిక వివరాలు.`,
          benefits: newBenefits,
          application_procedure: 'అధికారిక వెబ్‌సైట్ ద్వారా ఆన్‌లైన్‌లో దరఖాస్తు చేయవచ్చు.',
          ministry: newMinistry
        },
        hi: {
          scheme_name: newSchemeName,
          description: `${newSchemeName} - आधिकारिक योजना विवरण।`,
          benefits: newBenefits,
          application_procedure: 'संबंधित आधिकारिक पोर्टल पर जाकर आवेदन करें।',
          ministry: newMinistry
        }
      }
    };

    onAddScheme(schemeObj);
    setShowAddForm(false);
    // Reset inputs
    setNewSchemeName('');
    setNewMinistry('');
    setNewBenefits('');
    setNewAppUrl('');
    setNewSourceUrl('');
  };

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      {/* Header */}
      <div className="bg-slate-900 text-white p-5 sm:p-8 rounded-2xl border border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-indigo-400 text-xs font-semibold uppercase tracking-wider mb-1">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>Scheme Reference &amp; Verification Workbench</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold">GovGuide Scheme Management CMS</h1>
          <p className="text-slate-400 text-xs mt-1">
            Manage scheme entries, review eligibility rules, audit edits, and triage user discrepancy reports.
          </p>
        </div>

        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="w-full sm:w-auto justify-center bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs px-4 py-2.5 rounded-xl flex items-center gap-1.5 shadow-sm transition-colors shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>{showAddForm ? 'Cancel Form' : 'Add New Government Scheme'}</span>
        </button>
      </div>

      {/* Add Scheme Modal Form */}
      {showAddForm && (
        <div className="bg-white rounded-2xl p-6 border border-indigo-200 shadow-md animate-fadeIn">
          <h3 className="text-base font-bold text-slate-900 mb-4 pb-2 border-b border-slate-100 flex items-center gap-2">
            <Plus className="w-4 h-4 text-indigo-600" />
            Create Structured Government Scheme
          </h3>

          <form onSubmit={handleCreateScheme} className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block font-bold text-slate-700 uppercase mb-1">Scheme Official Full Name *</label>
              <input
                type="text"
                required
                value={newSchemeName}
                onChange={(e) => setNewSchemeName(e.target.value)}
                placeholder="e.g. PM Surya Ghar: Muft Bijli Yojana"
                className="w-full p-2.5 rounded-lg border border-slate-300 text-xs font-medium"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 uppercase mb-1">Short / Acronym Name</label>
              <input
                type="text"
                value={newShortName}
                onChange={(e) => setNewShortName(e.target.value)}
                placeholder="e.g. PM Surya Ghar"
                className="w-full p-2.5 rounded-lg border border-slate-300 text-xs font-medium"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 uppercase mb-1">Government Level *</label>
              <select
                value={newGovLevel}
                onChange={(e) => {
                  const val = e.target.value as 'Central' | 'State';
                  setNewGovLevel(val);
                  if (val === 'Central') setNewState('All India');
                }}
                className="w-full p-2.5 rounded-lg border border-slate-300 text-xs font-medium bg-white"
              >
                <option value="Central">Central Government</option>
                <option value="State">State Government</option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-700 uppercase mb-1">State Domicile</label>
              <input
                type="text"
                disabled={newGovLevel === 'Central'}
                value={newState}
                onChange={(e) => setNewState(e.target.value)}
                placeholder="e.g. Telangana or Andhra Pradesh"
                className="w-full p-2.5 rounded-lg border border-slate-300 text-xs font-medium disabled:bg-slate-100"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 uppercase mb-1">Category *</label>
              <select
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
                className="w-full p-2.5 rounded-lg border border-slate-300 text-xs font-medium bg-white"
              >
                {CATEGORIES.map((c) => (
                  <option key={c.category_id} value={c.category_id}>{c.category_name.en}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-700 uppercase mb-1">Nodal Ministry / Department *</label>
              <input
                type="text"
                required
                value={newMinistry}
                onChange={(e) => setNewMinistry(e.target.value)}
                placeholder="e.g. Ministry of New and Renewable Energy"
                className="w-full p-2.5 rounded-lg border border-slate-300 text-xs font-medium"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block font-bold text-slate-700 uppercase mb-1">Key Benefits Description *</label>
              <textarea
                required
                rows={2}
                value={newBenefits}
                onChange={(e) => setNewBenefits(e.target.value)}
                placeholder="e.g. Free electricity up to 300 units per month and subsidy up to ₹78,000 for installing solar panels."
                className="w-full p-2.5 rounded-lg border border-slate-300 text-xs font-medium"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 uppercase mb-1">Official Application URL</label>
              <input
                type="url"
                value={newAppUrl}
                onChange={(e) => setNewAppUrl(e.target.value)}
                placeholder="https://pmsuryaghar.gov.in"
                className="w-full p-2.5 rounded-lg border border-slate-300 text-xs font-medium"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 uppercase mb-1">Official Source / Gazette URL</label>
              <input
                type="url"
                value={newSourceUrl}
                onChange={(e) => setNewSourceUrl(e.target.value)}
                placeholder="https://mnre.gov.in/surya-ghar"
                className="w-full p-2.5 rounded-lg border border-slate-300 text-xs font-medium"
              />
            </div>

            <div className="sm:col-span-2 pt-2 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="px-4 py-2 bg-slate-100 text-slate-700 font-semibold rounded-lg"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg shadow-sm"
              >
                Publish Scheme to Registry
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Admin Tabs */}
      <div className="flex border-b border-slate-200 gap-4 sm:gap-6 text-xs font-semibold overflow-x-auto scrollbar-none whitespace-nowrap">
        <button
          onClick={() => setActiveTab('schemes')}
          className={`pb-3 px-1 border-b-2 transition-colors shrink-0 ${
            activeTab === 'schemes'
              ? 'border-indigo-600 text-indigo-600 font-bold'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          Active Schemes ({schemes.length})
        </button>
        <button
          onClick={() => setActiveTab('feedback')}
          className={`pb-3 px-1 border-b-2 transition-colors flex items-center gap-1.5 shrink-0 ${
            activeTab === 'feedback'
              ? 'border-indigo-600 text-indigo-600 font-bold'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <span>User Discrepancy Reports</span>
          {feedbacks.length > 0 && (
            <span className="bg-rose-100 text-rose-800 text-[10px] px-1.5 py-0.2 rounded-full font-bold">
              {feedbacks.length}
            </span>
          )}
        </button>
        <button
          onClick={() => setActiveTab('audit')}
          className={`pb-3 px-1 border-b-2 transition-colors shrink-0 ${
            activeTab === 'audit'
              ? 'border-indigo-600 text-indigo-600 font-bold'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          Verification Audit Log ({auditLogs.length})
        </button>
      </div>

      {/* Tab Content: Active Schemes Table */}
      {activeTab === 'schemes' && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase font-bold">
                <tr>
                  <th className="p-3">Scheme Name</th>
                  <th className="p-3">Level & State</th>
                  <th className="p-3">Ministry</th>
                  <th className="p-3">Verified Date</th>
                  <th className="p-3">Status</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {schemes.map((s) => (
                  <tr key={s.scheme_id} className="hover:bg-slate-50/80">
                    <td className="p-3 font-semibold text-slate-900 max-w-xs">
                      {s.scheme_name}
                      <span className="block text-[10px] text-slate-400 font-normal">ID: {s.scheme_id}</span>
                    </td>
                    <td className="p-3 text-slate-700">
                      <span className="px-2 py-0.5 rounded bg-slate-100 font-medium">
                        {s.government_level} ({s.state})
                      </span>
                    </td>
                    <td className="p-3 text-slate-600 max-w-[200px] truncate">{s.ministry}</td>
                    <td className="p-3 text-slate-600">{s.last_verified_at}</td>
                    <td className="p-3">
                      <span className="inline-flex items-center gap-1 text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                        <CheckCircle2 className="w-3 h-3" />
                        {s.status}
                      </span>
                    </td>
                    <td className="p-3 text-right space-x-2">
                      <button
                        onClick={() => onDeleteScheme(s.scheme_id)}
                        className="text-rose-600 hover:text-rose-800 p-1 rounded hover:bg-rose-50"
                        title="Archive scheme"
                      >
                        <Trash2 className="w-4 h-4 inline" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab Content: Citizen Reports */}
      {activeTab === 'feedback' && (
        <div className="space-y-3">
          {feedbacks.length === 0 ? (
            <div className="bg-white p-8 rounded-xl border border-slate-200 text-center text-xs text-slate-500">
              No pending citizen reports at this moment.
            </div>
          ) : (
            feedbacks.map((f) => (
              <div key={f.feedback_id} className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-col sm:flex-row justify-between gap-3 text-xs">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <span className="font-bold text-rose-700 bg-rose-50 px-2 py-0.5 rounded border border-rose-200">
                      {f.feedback_type}
                    </span>
                    <span className="font-semibold text-slate-900 break-words">{f.scheme_name}</span>
                  </div>
                  <p className="text-slate-600 leading-relaxed break-words">{f.description}</p>
                  <span className="text-[10px] text-slate-400 mt-1 block">Reported on {f.created_at}</span>
                </div>
                <div className="flex flex-wrap items-center gap-2 self-start sm:self-center shrink-0">
                  <span className="text-[11px] font-bold text-amber-700 bg-amber-50 px-2 py-1 rounded">
                    {f.status}
                  </span>
                  <button
                    onClick={() => onUpdateFeedbackStatus(f.feedback_id, 'Resolved')}
                    className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg text-xs"
                  >
                    Mark Resolved
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Tab Content: Audit Logs */}
      {activeTab === 'audit' && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-3 sm:p-4 text-xs">
          <div className="space-y-3">
            {auditLogs.map((log) => (
              <div key={log.verification_id} className="p-3 bg-slate-50 rounded-lg border border-slate-100 flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-slate-900">{log.scheme_name}</span>
                    <span className="text-slate-500">changed field: <code className="break-all">{log.field_changed}</code></span>
                  </div>
                  <p className="text-slate-600 mt-1 break-words">Reason: {log.reason}</p>
                  <span className="text-[10px] text-slate-400">By {log.changed_by} on {log.changed_at}</span>
                </div>
                <span className="self-start text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded text-[10px] shrink-0">
                  Logged
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
