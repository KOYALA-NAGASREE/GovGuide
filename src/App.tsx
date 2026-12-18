import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { SchemeCatalog } from './components/SchemeCatalog';
import { EligibilityWizard } from './components/EligibilityWizard';
import { SchemeDetailsModal } from './components/SchemeDetailsModal';
import { SchemeComparisonModal } from './components/SchemeComparisonModal';
import { CategoriesBrowser } from './components/CategoriesBrowser';
import { SavedSchemesView } from './components/SavedSchemesView';
import { AdminDashboard } from './components/AdminDashboard';
import { FeedbackModal } from './components/FeedbackModal';
import { AuthModal } from './components/AuthModal';
import { DatasetManagerModal } from './components/DatasetManagerModal';
import { ChatbotDrawer } from './components/ChatbotDrawer';
import { ChatbotFullView } from './components/ChatbotFullView';
import { DeadlinesView } from './components/DeadlinesView';

import { Scheme, Language, UserProfile, UserAccount, FeedbackReport, VerificationHistory } from './types';
import { INITIAL_SCHEMES } from './data/schemes';
import { CATEGORIES } from './data/categories';
import { ShieldCheck, Bot, Headphones } from 'lucide-react';

export default function App() {
  // Application Data States (MyScheme India Dataset)
  const [schemes, setSchemes] = useState<Scheme[]>(INITIAL_SCHEMES);
  const [isLoadingSchemes, setIsLoadingSchemes] = useState<boolean>(true);

  // Load welfare schemes from static catalog and merge server-side admin updates
  useEffect(() => {
    try {
      localStorage.removeItem('govguide_user');
    } catch {
      // ignore storage errors
    }

    async function loadOfficialCatalog() {
      try {
        const [catalogRes, stateRes] = await Promise.all([
          fetch('/data/schemes_catalog.json'),
          fetch('/api/schemes/state').catch(() => null)
        ]);

        let baseSchemes: Scheme[] = INITIAL_SCHEMES;
        if (catalogRes.ok) {
          const data = await catalogRes.json();
          if (Array.isArray(data) && data.length > 0) {
            baseSchemes = data;
          }
        }

        if (stateRes && stateRes.ok) {
          const state = await stateRes.json();
          const deletedSet = new Set<string>(
            Array.isArray(state.deletedSchemeIds) ? state.deletedSchemeIds : []
          );
          const added: Scheme[] = Array.isArray(state.addedSchemes) ? state.addedSchemes : [];
          const catalogSource: Scheme[] =
            Array.isArray(state.replacedCatalog) && state.replacedCatalog.length > 0
              ? state.replacedCatalog
              : baseSchemes;

          const addedIds = new Set(added.map((s) => s.scheme_id));
          const merged = [
            ...added.filter((s) => !deletedSet.has(s.scheme_id) && !deletedSet.has(s.slug)),
            ...catalogSource.filter(
              (s) => !addedIds.has(s.scheme_id) && !deletedSet.has(s.scheme_id) && !deletedSet.has(s.slug)
            )
          ];
          setSchemes(merged);

          if (Array.isArray(state.auditLogs) && state.auditLogs.length > 0) {
            setAuditLogs(state.auditLogs);
          }
        } else {
          setSchemes(baseSchemes);
        }
      } catch (err) {
        console.error('Failed to load schemes catalog:', err);
      } finally {
        setIsLoadingSchemes(false);
      }
    }
    loadOfficialCatalog();
  }, []);

  const handleResetToOfficial = async (): Promise<{ ok: boolean; error?: string }> => {
    if (!isAdmin || !authToken) {
      return { ok: false, error: 'Admin sign-in is required to reset the database.' };
    }
    setIsLoadingSchemes(true);
    try {
      const resetRes = await fetch('/api/schemes/reset', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${authToken}`
        }
      });
      const resetData = await resetRes.json().catch(() => ({}));
      if (!resetRes.ok) {
        return { ok: false, error: resetData.error || 'Failed to reset database.' };
      }

      const response = await fetch('/data/schemes_catalog.json');
      if (response.ok) {
        const data = await response.json();
        setSchemes(data);
      } else {
        setSchemes(INITIAL_SCHEMES);
      }
      if (resetData.auditLog) {
        setAuditLogs(prev => [resetData.auditLog, ...prev]);
      }
      return { ok: true };
    } catch {
      return { ok: false, error: 'Network error while resetting database.' };
    } finally {
      setIsLoadingSchemes(false);
    }
  };

  const handleSelectScheme = async (scheme: Scheme) => {
    setSelectedSchemeForModal(scheme);
    // Asynchronously fetch complete details and FAQs if not already populated
    if (!scheme.faqs || scheme.faqs.length === 0) {
      try {
        const res = await fetch(`/data/details/${scheme.slug}.json`);
        if (res.ok) {
          const detail = await res.json();
          setSelectedSchemeForModal(prev => (prev && prev.slug === scheme.slug ? { ...prev, ...detail } : prev));
        }
      } catch (e) {
        console.error('Failed to load details for scheme:', scheme.slug, e);
      }
    }
  };

  const [language, setLanguage] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem('govguide_language');
      return (saved as Language) || 'en';
    } catch {
      return 'en';
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('govguide_language', language);
      document.documentElement.lang = language;
      const rtlLangs = ['ur', 'ks', 'sd'];
      document.documentElement.dir = rtlLangs.includes(language) ? 'rtl' : 'ltr';
    } catch (e) {
      console.error('Failed to persist language preference:', e);
    }
  }, [language]);

  const [activeTab, setActiveTab] = useState('home');

  // Interactive Query States
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  // User Profile (for Eligibility evaluation)
  const [userProfile, setUserProfile] = useState<UserProfile>(() => {
    const saved = localStorage.getItem('govguide_profile');
    return saved ? JSON.parse(saved) : {
      age: 28,
      state: 'Telangana',
      occupation: 'Farmer',
      annual_income: 180000,
      gender: 'Male',
      social_category: 'OBC',
      is_bpl_card_holder: true,
      is_farmer: true,
      land_ownership_acres: 2.5
    };
  });

  // Saved / Bookmarked Schemes
  const [savedSchemeIds, setSavedSchemeIds] = useState<string[]>(() => {
    const saved = localStorage.getItem('govguide_saved_ids');
    return saved ? JSON.parse(saved) : ['pm-kisan-2024'];
  });

  // Scheme Comparison Queue (up to 4 schemes)
  const [comparedSchemes, setComparedSchemes] = useState<Scheme[]>([]);

  // Modals
  const [selectedSchemeForModal, setSelectedSchemeForModal] = useState<Scheme | null>(null);
  const [isCompareModalOpen, setIsCompareModalOpen] = useState(false);
  const [reportScheme, setReportScheme] = useState<Scheme | null>(null);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [authInitialTab, setAuthInitialTab] = useState<'citizen' | 'admin'>('citizen');
  const [isDatasetModalOpen, setIsDatasetModalOpen] = useState(false);
  const [isChatbotOpen, setIsChatbotOpen] = useState(false);
  const [isChatbotFullScreen, setIsChatbotFullScreen] = useState(false);
  const [assistantInitialMode, setAssistantInitialMode] = useState<'text' | 'voice'>('text');

  // Authenticated User State (memory-only, verified by backend token)
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(null);
  const [authToken, setAuthToken] = useState<string | null>(null);
  const isAdmin = currentUser?.role === 'admin' && Boolean(authToken);

  // Feedbacks / Discrepancy Reports
  const [feedbacks, setFeedbacks] = useState<FeedbackReport[]>(() => {
    const saved = localStorage.getItem('govguide_feedbacks');
    return saved ? JSON.parse(saved) : [
      {
        feedback_id: 'fb-1',
        scheme_id: 'pm-kisan-2024',
        scheme_name: 'Pradhan Mantri Kisan Samman Nidhi (PM-KISAN)',
        feedback_type: 'Incorrect Information',
        description: 'New installment eKYC deadline extended by ministry until end of month.',
        status: 'Pending Review',
        created_at: '2026-08-19'
      }
    ];
  });

  // Audit Logs
  const [auditLogs, setAuditLogs] = useState<VerificationHistory[]>([
    {
      verification_id: 'v-1',
      scheme_id: 'pm-kisan-2024',
      scheme_name: 'PM-KISAN',
      field_changed: 'last_verified_at',
      old_value: '2026-07-01',
      new_value: '2026-08-15',
      changed_by: 'GovGuide Review Team',
      reason: 'Periodic quarterly guideline synchronization',
      changed_at: '2026-08-15'
    }
  ]);

  // Persist State in LocalStorage (only lightweight preferences)
  useEffect(() => {
    localStorage.setItem('govguide_profile', JSON.stringify(userProfile));
  }, [userProfile]);

  useEffect(() => {
    localStorage.setItem('govguide_saved_ids', JSON.stringify(savedSchemeIds));
  }, [savedSchemeIds]);

  useEffect(() => {
    localStorage.setItem('govguide_feedbacks', JSON.stringify(feedbacks));
  }, [feedbacks]);

  // Handlers
  const handleToggleSave = (schemeId: string) => {
    setSavedSchemeIds(prev => 
      prev.includes(schemeId) ? prev.filter(id => id !== schemeId) : [...prev, schemeId]
    );
  };

  const handleToggleCompare = (scheme: Scheme) => {
    setComparedSchemes(prev => {
      const exists = prev.some(s => s.scheme_id === scheme.scheme_id);
      if (exists) {
        return prev.filter(s => s.scheme_id !== scheme.scheme_id);
      }
      if (prev.length >= 4) {
        return prev;
      }
      return [...prev, scheme];
    });
  };

  const handleRemoveCompare = (schemeId: string) => {
    setComparedSchemes(prev => prev.filter(s => s.scheme_id !== schemeId));
  };

  const handleAddScheme = async (newScheme: Scheme): Promise<{ ok: boolean; error?: string }> => {
    if (!isAdmin || !authToken) {
      return { ok: false, error: 'Only logged-in administrators can add schemes.' };
    }
    try {
      const res = await fetch('/api/schemes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`
        },
        body: JSON.stringify({ scheme: newScheme })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        return { ok: false, error: data.error || 'Failed to add scheme.' };
      }
      const createdScheme: Scheme = data.scheme || newScheme;
      setSchemes(prev => [createdScheme, ...prev]);
      if (data.auditLog) {
        setAuditLogs(prev => [data.auditLog, ...prev]);
      }
      return { ok: true };
    } catch {
      return { ok: false, error: 'Network error while adding scheme.' };
    }
  };

  const handleDeleteScheme = async (schemeId: string): Promise<{ ok: boolean; error?: string }> => {
    if (!isAdmin || !authToken) {
      return { ok: false, error: 'Only logged-in administrators can remove schemes.' };
    }
    try {
      const res = await fetch(`/api/schemes/${encodeURIComponent(schemeId)}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${authToken}`
        }
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        return { ok: false, error: data.error || 'Failed to remove scheme.' };
      }
      setSchemes(prev => prev.filter(s => s.scheme_id !== schemeId && s.slug !== schemeId));
      if (data.auditLog) {
        setAuditLogs(prev => [data.auditLog, ...prev]);
      }
      return { ok: true };
    } catch {
      return { ok: false, error: 'Network error while removing scheme.' };
    }
  };

  const handleUpdateCatalog = async (newSchemes: Scheme[]): Promise<{ ok: boolean; error?: string }> => {
    if (!isAdmin || !authToken) {
      return { ok: false, error: 'Only logged-in administrators can update the dataset.' };
    }
    try {
      const res = await fetch('/api/schemes/catalog', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`
        },
        body: JSON.stringify({ schemes: newSchemes })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        return { ok: false, error: data.error || 'Failed to update dataset.' };
      }
      setSchemes(newSchemes);
      if (data.auditLog) {
        setAuditLogs(prev => [data.auditLog, ...prev]);
      }
      return { ok: true };
    } catch {
      return { ok: false, error: 'Network error while updating dataset.' };
    }
  };

  const handleSubmitFeedback = (report: Omit<FeedbackReport, 'feedback_id' | 'created_at' | 'status'>) => {
    const fullReport: FeedbackReport = {
      ...report,
      feedback_id: `fb-${Date.now()}`,
      status: 'Pending Review',
      created_at: new Date().toISOString().split('T')[0]
    };
    setFeedbacks(prev => [fullReport, ...prev]);
  };

  const handleUpdateFeedbackStatus = (id: string, status: FeedbackReport['status']) => {
    setFeedbacks(prev => prev.map(f => f.feedback_id === id ? { ...f, status } : f));
  };

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col font-sans text-slate-800">
      {/* Top Universal Navbar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={(tab) => {
          if (tab === 'compare') {
            setIsCompareModalOpen(true);
          } else if (tab === 'voice') {
            setAssistantInitialMode('voice');
            setActiveTab('assistant');
          } else {
            if (tab === 'assistant') {
              setAssistantInitialMode('text');
            }
            setActiveTab(tab);
          }
        }}
        language={language}
        setLanguage={setLanguage}
        savedCount={savedSchemeIds.length}
        compareCount={comparedSchemes.length}
        user={currentUser}
        onOpenAuth={() => {
          setAuthInitialTab('citizen');
          setIsAuthOpen(true);
        }}
        onLogout={() => {
          setCurrentUser(null);
          setAuthToken(null);
        }}
        onOpenDataset={() => setIsDatasetModalOpen(true)}
      />

      {/* Main Content View Switcher */}
      <main className="flex-1 w-full min-w-0">
        {activeTab === 'home' && (
          <SchemeCatalog
            schemes={schemes}
            language={language}
            onSelectScheme={handleSelectScheme}
            savedSchemeIds={savedSchemeIds}
            onToggleSave={handleToggleSave}
            comparedSchemes={comparedSchemes}
            onToggleCompare={handleToggleCompare}
            onOpenEligibility={() => setActiveTab('eligibility')}
            onOpenDeadlines={() => setActiveTab('deadlines')}
            onOpenVoiceAssistant={() => {
              setAssistantInitialMode('voice');
              setIsChatbotOpen(true);
            }}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            selectedCategory={selectedCategory}
            setSelectedCategory={setSelectedCategory}
            isLoading={isLoadingSchemes}
          />
        )}

        {activeTab === 'assistant' && (
          <ChatbotFullView
            schemes={schemes}
            language={language}
            onChangeLanguage={setLanguage}
            userProfile={userProfile}
            setUserProfile={setUserProfile}
            onSelectScheme={handleSelectScheme}
            savedSchemeIds={savedSchemeIds}
            onToggleSave={handleToggleSave}
            comparedSchemes={comparedSchemes}
            onToggleCompare={handleToggleCompare}
            onNavigateTab={(tab) => setActiveTab(tab)}
            initialMode={assistantInitialMode}
          />
        )}

        {activeTab === 'deadlines' && (
          <DeadlinesView
            schemes={schemes}
            language={language}
            onSelectScheme={handleSelectScheme}
            savedSchemeIds={savedSchemeIds}
            onToggleSave={handleToggleSave}
            comparedSchemes={comparedSchemes}
            onToggleCompare={handleToggleCompare}
          />
        )}

        {activeTab === 'eligibility' && (
          <EligibilityWizard
            schemes={schemes}
            language={language}
            onSelectScheme={handleSelectScheme}
            savedSchemeIds={savedSchemeIds}
            onToggleSave={handleToggleSave}
            comparedSchemes={comparedSchemes}
            onToggleCompare={handleToggleCompare}
            userProfile={userProfile}
            setUserProfile={setUserProfile}
          />
        )}

        {activeTab === 'categories' && (
          <CategoriesBrowser
            categories={CATEGORIES}
            schemes={schemes}
            language={language}
            onSelectCategory={(catId) => {
              setSelectedCategory(catId);
              setActiveTab('home');
            }}
          />
        )}

        {activeTab === 'saved' && (
          <SavedSchemesView
            schemes={schemes}
            savedIds={savedSchemeIds}
            language={language}
            onSelectScheme={handleSelectScheme}
            onToggleSave={handleToggleSave}
            onToggleCompare={handleToggleCompare}
            comparedSchemes={comparedSchemes}
          />
        )}

        {activeTab === 'admin' && (
          <AdminDashboard
            schemes={schemes}
            onAddScheme={handleAddScheme}
            onUpdateScheme={(s) => setSchemes(prev => prev.map(old => old.scheme_id === s.scheme_id ? s : old))}
            onDeleteScheme={handleDeleteScheme}
            feedbacks={feedbacks}
            onUpdateFeedbackStatus={handleUpdateFeedbackStatus}
            auditLogs={auditLogs}
            isAdmin={isAdmin}
            user={currentUser}
            onOpenAdminLogin={() => {
              setAuthInitialTab('admin');
              setIsAuthOpen(true);
            }}
          />
        )}
      </main>

      {/* Details View Modal */}
      {selectedSchemeForModal && (
        <SchemeDetailsModal
          scheme={selectedSchemeForModal}
          language={language}
          onClose={() => setSelectedSchemeForModal(null)}
          userProfile={userProfile}
          isSaved={savedSchemeIds.includes(selectedSchemeForModal.scheme_id)}
          onToggleSave={handleToggleSave}
          isCompared={comparedSchemes.some(s => s.scheme_id === selectedSchemeForModal.scheme_id)}
          onToggleCompare={handleToggleCompare}
          onOpenReportModal={(s) => setReportScheme(s)}
        />
      )}

      {/* Comparison Matrix Modal */}
      {isCompareModalOpen && (
        <SchemeComparisonModal
          schemes={comparedSchemes}
          language={language}
          onClose={() => setIsCompareModalOpen(false)}
          onRemoveScheme={handleRemoveCompare}
          onSelectScheme={(scheme) => {
            setIsCompareModalOpen(false);
            handleSelectScheme(scheme);
          }}
        />
      )}

      {/* Citizen Error Reporting Modal */}
      {reportScheme && (
        <FeedbackModal
          scheme={reportScheme}
          onClose={() => setReportScheme(null)}
          onSubmit={handleSubmitFeedback}
        />
      )}

      {/* Authentication Modal */}
      {isAuthOpen && (
        <AuthModal
          isOpen={isAuthOpen}
          onClose={() => setIsAuthOpen(false)}
          onLogin={(user, token) => {
            setCurrentUser(user);
            setAuthToken(token);
          }}
          language={language}
          initialTab={authInitialTab}
        />
      )}

      {/* MyScheme India Dataset & CSV Manager Modal */}
      {isDatasetModalOpen && (
        <DatasetManagerModal
          isOpen={isDatasetModalOpen}
          onClose={() => setIsDatasetModalOpen(false)}
          schemes={schemes}
          onUpdateSchemes={handleUpdateCatalog}
          onResetDatabase={handleResetToOfficial}
          isAdmin={isAdmin}
          onOpenAdminLogin={() => {
            setIsDatasetModalOpen(false);
            setAuthInitialTab('admin');
            setIsAuthOpen(true);
          }}
        />
      )}

      {/* Floating GovGuide Voice & AI Assistant Launcher Buttons */}
      {activeTab !== 'assistant' && !isChatbotOpen && (
        <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 flex flex-col sm:flex-row items-end sm:items-center gap-2.5">
          <button
            id="floating-voice-assistant-btn"
            onClick={() => {
              setAssistantInitialMode('voice');
              setIsChatbotOpen(true);
            }}
            className="bg-emerald-600 hover:bg-emerald-700 text-white rounded-full p-3.5 sm:px-4 sm:py-3.5 shadow-xl hover:shadow-2xl flex items-center gap-2 transition-all transform hover:scale-105 border-2 border-white/20 cursor-pointer"
            title="Talk to GovGuide Voice Assistant"
            aria-label="Open Voice Assistant"
          >
            <Headphones className="w-5 h-5" />
            <span className="hidden sm:inline font-bold text-xs tracking-wide">
              Talk to GovGuide
            </span>
          </button>

          <button
            id="floating-ai-assistant-btn"
            onClick={() => {
              setAssistantInitialMode('text');
              setIsChatbotOpen(true);
            }}
            className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-full p-3.5 sm:px-5 sm:py-3.5 shadow-xl hover:shadow-2xl flex items-center gap-2.5 transition-all transform hover:scale-105 group border-2 border-white/20 cursor-pointer"
            title="Ask GovGuide AI Assistant"
            aria-label="Open AI Welfare Assistant"
          >
            <div className="relative">
              <Bot className="w-5 h-5 group-hover:rotate-12 transition-transform" />
              <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-emerald-400 rounded-full border border-indigo-900 animate-ping"></span>
              <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-emerald-400 rounded-full border border-indigo-900"></span>
            </div>
            <span className="hidden sm:inline font-bold text-xs tracking-wide">
              Ask GovGuide AI
            </span>
            <span className="text-[10px] bg-indigo-800 text-indigo-200 px-1.5 py-0.5 rounded-full font-semibold hidden md:inline">
              4.6K+ Schemes
            </span>
          </button>
        </div>
      )}

      {/* Slide-over / Modal Chatbot Drawer */}
      <ChatbotDrawer
        isOpen={isChatbotOpen}
        onClose={() => setIsChatbotOpen(false)}
        schemes={schemes}
        language={language}
        onChangeLanguage={setLanguage}
        userProfile={userProfile}
        setUserProfile={setUserProfile}
        onSelectScheme={handleSelectScheme}
        savedSchemeIds={savedSchemeIds}
        onToggleSave={handleToggleSave}
        comparedSchemes={comparedSchemes}
        onToggleCompare={handleToggleCompare}
        isFullScreenMode={isChatbotFullScreen}
        onToggleFullScreen={() => setIsChatbotFullScreen(prev => !prev)}
        initialMode={assistantInitialMode}
        onNavigateTab={(tab) => {
          setIsChatbotOpen(false);
          setActiveTab(tab);
        }}
      />

      {/* Accessible Citizen Information Portal Footer */}
      <footer className="bg-slate-900 text-slate-400 text-xs border-t border-slate-800 py-10 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2 space-y-3">
            <div className="flex items-center space-x-2 text-white font-bold text-base">
              <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0" />
              <span>GovGuide – Smart Government Scheme Finder</span>
            </div>
            <p className="text-slate-400 text-xs leading-relaxed max-w-md">
              A transparent, rule-driven citizen utility built as a student-developed academic project. Employs deterministic Boolean relational evaluation for welfare discovery across Central and State Government portals.
            </p>
            <p className="text-[11px] text-slate-300 bg-slate-800/70 border border-slate-700/80 rounded-xl p-3 leading-relaxed">
              GovGuide is an independent student-developed information platform. Scheme information is provided for awareness and guidance. Final eligibility verification and benefit approval are determined by the concerned government authorities.
            </p>
          </div>

          <div>
            <h4 className="text-slate-200 font-bold uppercase text-[11px] tracking-wider mb-3">Key Modules</h4>
            <ul className="space-y-2 text-xs">
              <li><button onClick={() => setActiveTab('assistant')} className="text-indigo-400 hover:text-indigo-300 font-semibold flex items-center gap-1"><span>GovGuide AI Assistant</span><span className="text-[9px] bg-indigo-900/80 px-1 py-0.2 rounded">Bot</span></button></li>
              <li><button onClick={() => setActiveTab('eligibility')} className="hover:text-white">Rule-Based Eligibility Checker</button></li>
              <li><button onClick={() => setActiveTab('home')} className="hover:text-white">Central & State Scheme Catalog</button></li>
              <li><button onClick={() => setIsCompareModalOpen(true)} className="hover:text-white">Side-by-Side Scheme Comparison</button></li>
              <li><button onClick={() => setActiveTab('categories')} className="hover:text-white">Browse by Welfare Category</button></li>
              <li><button onClick={() => setActiveTab('admin')} className="hover:text-white">Admin Verification Dashboard</button></li>
              {isAdmin && (
                <li><button onClick={() => setIsDatasetModalOpen(true)} className="text-emerald-400 hover:text-emerald-300 font-medium">MyScheme Dataset & Ingestion</button></li>
              )}
            </ul>
          </div>

          <div>
            <h4 className="text-slate-200 font-bold uppercase text-[11px] tracking-wider mb-3">Accessibility & Standards</h4>
            <p className="text-xs text-slate-400 leading-relaxed mb-3">
              Complies with WCAG 2.1 AA accessibility guidelines, screen-reader semantic tags, and multi-lingual voice synthesis in English, Telugu, and Hindi.
            </p>
            <div className="flex items-center gap-2 text-emerald-400 font-medium text-xs">
              <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
              <span>Central & State Direct Benefit Transfer (DBT) Ready</span>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 pt-6 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between text-[11px] text-slate-500 gap-2">
          <span>© {new Date().getFullYear()} GovGuide Project. Designed for College Demonstration & Viva Defense.</span>
          <span>Zero Hallucination Rule Engine • Web Speech TTS & Voice Enabled</span>
        </div>
      </footer>
    </div>
  );
}
