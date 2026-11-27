import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, GraduationCap, ShieldCheck } from 'lucide-react';
import { useCampyx } from '@/src/context/CampyxContext';
import { CAMPUS_BUILDINGS } from '@/src/services/local/seedData';
import type { UserRole } from '@/src/types/campyx';

export const LoginPage: React.FC = () => {
  const { navigate, signInDemoRole, readinessStatus } = useCampyx();
  const [selectedRole, setSelectedRole] = useState<UserRole>('student');
  const [customName, setCustomName] = useState('');
  const [customBuilding, setCustomBuilding] = useState(CAMPUS_BUILDINGS[0]);
  const [submitting, setSubmitting] = useState(false);

  const handleLaunch = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await signInDemoRole(selectedRole, {
        name: customName.trim() || undefined,
        primaryBuilding: customBuilding,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#080D19] command-ambient-canvas text-slate-100 flex flex-col justify-center px-6 py-12">
      <div className="max-w-3xl w-full mx-auto space-y-6">
        <button
          type="button"
          onClick={() => navigate('landing')}
          className="inline-flex items-center gap-2 text-xs font-medium text-slate-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to CAMPYX Overview</span>
        </button>

        <div className="enterprise-card glow-accent-blue rounded-2xl p-6 sm:p-10 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800/80 pb-6">
            <div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
                Select Demo Workspace Role
              </h1>
              <p className="mt-1.5 text-sm text-slate-300">
                Choose a persona to evaluate CAMPYX. Session and records persist locally in your
                browser.
              </p>
            </div>
            <div className="text-xs text-slate-400 shrink-0">
              Auth Provider: {readinessStatus.services.auth.provider}
            </div>
          </div>

          <form onSubmit={handleLaunch} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => {
                  setSelectedRole('student');
                  setCustomBuilding('North Hostel Wing');
                }}
                className={`text-left p-5 rounded-xl border transition-colors ${
                  selectedRole === 'student'
                    ? 'border-[#4F8CFF] bg-[#4F8CFF]/10 shadow-lg shadow-[#4F8CFF]/10'
                    : 'border-slate-800 bg-[#0B1220]/80 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <GraduationCap
                    className={`w-6 h-6 ${
                      selectedRole === 'student' ? 'text-[#4F8CFF]' : 'text-slate-400'
                    }`}
                  />
                  <span className="text-xs font-medium text-slate-400">
                    {selectedRole === 'student' ? 'Selected' : 'Role 01'}
                  </span>
                </div>
                <h2 className="font-display text-lg font-semibold text-white">
                  Student Portal
                </h2>
                <p className="mt-1 text-xs text-slate-300 leading-relaxed">
                  Aarav Mehta · B.Tech CS. Submit infrastructure complaints with photo previews and
                  track real-time status updates.
                </p>
              </button>

              <button
                type="button"
                onClick={() => {
                  setSelectedRole('admin');
                  setCustomBuilding('Engineering Block A');
                }}
                className={`text-left p-5 rounded-xl border transition-colors ${
                  selectedRole === 'admin'
                    ? 'border-[#9270FF] bg-[#9270FF]/10 shadow-lg shadow-[#9270FF]/10'
                    : 'border-slate-800 bg-[#0B1220]/80 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <ShieldCheck
                    className={`w-6 h-6 ${
                      selectedRole === 'admin' ? 'text-[#9270FF]' : 'text-slate-400'
                    }`}
                  />
                  <span className="text-xs font-medium text-slate-400">
                    {selectedRole === 'admin' ? 'Selected' : 'Role 02'}
                  </span>
                </div>
                <h2 className="font-display text-lg font-semibold text-white">
                  Campus Operations Admin
                </h2>
                <p className="mt-1 text-xs text-slate-300 leading-relaxed">
                  Dr. Vikram Nair · Operations Directorate. Triage complaints, assign departments,
                  inspect PredictIQ risk zones, and audit SLAs.
                </p>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Display Name (optional override)
                </label>
                <input
                  type="text"
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  placeholder={
                    selectedRole === 'student' ? 'Aarav Mehta (Default)' : 'Dr. Vikram Nair (Default)'
                  }
                  className="w-full rounded-lg bg-[#080D19] border border-slate-700 px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Primary Campus Building
                </label>
                <select
                  value={customBuilding}
                  onChange={(e) => setCustomBuilding(e.target.value)}
                  className="w-full rounded-lg bg-[#080D19] border border-slate-700 px-3.5 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-blue-500"
                >
                  {CAMPUS_BUILDINGS.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
              <p className="text-xs text-slate-400">
                Amazon Cognito is not configured in local demo mode. You can switch roles anytime
                from Profile.
              </p>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-gradient-to-r from-[#4F8CFF] to-[#9270FF] hover:brightness-110 disabled:opacity-50 text-white text-sm font-semibold transition-all shadow-lg shadow-[#4F8CFF]/20 whitespace-nowrap shrink-0"
              >
                <span>
                  {submitting
                    ? 'Entering Workspace...'
                    : selectedRole === 'admin'
                      ? 'Continue as Operations Admin'
                      : 'Continue as Student'}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
