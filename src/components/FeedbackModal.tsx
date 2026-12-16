import React, { useState } from 'react';
import { Flag, X, Send, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { Scheme, FeedbackReport } from '../types';

interface FeedbackModalProps {
  scheme: Scheme | null;
  onClose: () => void;
  onSubmit: (report: Omit<FeedbackReport, 'feedback_id' | 'created_at' | 'status'>) => void;
}

export const FeedbackModal: React.FC<FeedbackModalProps> = ({
  scheme,
  onClose,
  onSubmit
}) => {
  const [feedbackType, setFeedbackType] = useState<FeedbackReport['feedback_type']>('Incorrect Information');
  const [description, setDescription] = useState('');
  const [userEmail, setUserEmail] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);

  if (!scheme) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim()) return;

    onSubmit({
      scheme_id: scheme.scheme_id,
      scheme_name: scheme.scheme_name,
      feedback_type: feedbackType,
      description: description.trim(),
      user_email: userEmail.trim() || undefined
    });

    setIsSubmitted(true);
    setTimeout(() => {
      onClose();
    }, 1500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto animate-fadeIn">
      <div className="bg-white w-full max-w-lg rounded-2xl shadow-xl border border-slate-200 p-5 sm:p-6 relative max-h-[92dvh] overflow-y-auto">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
        >
          <X className="w-5 h-5" />
        </button>

        {isSubmitted ? (
          <div className="text-center py-8">
            <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto mb-3" />
            <h3 className="text-lg font-bold text-slate-900">Report Submitted</h3>
            <p className="text-xs text-slate-500 mt-1">
              Thank you for helping keep GovGuide accurate. Our review team will check the updated government notification.
            </p>
          </div>
        ) : (
          <div>
            <div className="flex items-center gap-2 text-rose-600 font-bold text-xs uppercase mb-1">
              <Flag className="w-4 h-4" />
              <span>Citizen Discrepancy & Error Report</span>
            </div>
            <h3 className="text-lg font-bold text-slate-900">
              Report Issue for: {scheme.short_name || scheme.scheme_name}
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Help us maintain authentic government information by reporting dead portals, changed income ceilings, or translation defects.
            </p>

            <form onSubmit={handleSubmit} className="mt-4 space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 uppercase mb-1">
                  Issue Classification *
                </label>
                <select
                  value={feedbackType}
                  onChange={(e) => setFeedbackType(e.target.value as FeedbackReport['feedback_type'])}
                  className="w-full p-2.5 rounded-lg border border-slate-300 font-medium bg-white outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="Incorrect Information">Incorrect Eligibility / Benefits</option>
                  <option value="Broken Application Link">Broken Official Portal Link (404 Error)</option>
                  <option value="Outdated Scheme">Outdated Scheme or Modified Guidelines</option>
                  <option value="Missing Translation">Missing or Incorrect Telugu / Hindi Translation</option>
                  <option value="Eligibility Error">Eligibility Engine Calculation Discrepancy</option>
                  <option value="Other">Other Query / Suggestion</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 uppercase mb-1">
                  Detailed Description *
                </label>
                <textarea
                  required
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Explain what information is inaccurate or provide a link to the updated government gazette..."
                  className="w-full p-2.5 rounded-lg border border-slate-300 font-medium outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 uppercase mb-1">
                  Your Email (Optional, for resolution notice)
                </label>
                <input
                  type="email"
                  value={userEmail}
                  onChange={(e) => setUserEmail(e.target.value)}
                  placeholder="citizen@example.com"
                  className="w-full p-2.5 rounded-lg border border-slate-300 font-medium outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 bg-slate-100 text-slate-700 font-semibold rounded-lg hover:bg-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-lg flex items-center gap-1.5 shadow-sm"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Submit Discrepancy Report</span>
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};
