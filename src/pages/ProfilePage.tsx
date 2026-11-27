import React, { useEffect, useState } from 'react';
import {
  ArrowLeftRight,
  CheckCircle2,
  CloudOff,
  Download,
  RotateCcw,
} from 'lucide-react';
import { useCampyx } from '@/src/context/CampyxContext';
import { campyxServices } from '@/src/services';
import { CAMPUS_BUILDINGS } from '@/src/services/local/seedData';

export const ProfilePage: React.FC = () => {
  const {
    currentUser,
    updateUserProfile,
    signInDemoRole,
    resetDemoDataset,
    readinessStatus,
  } = useCampyx();

  const [name, setName] = useState(currentUser?.name ?? '');
  const [building, setBuilding] = useState(currentUser?.primaryBuilding ?? CAMPUS_BUILDINGS[0]);
  const [program, setProgram] = useState(currentUser?.departmentOrProgram ?? '');
  const [notificationsEnabled, setNotificationsEnabled] = useState(
    currentUser?.notificationsEnabled ?? true
  );
  const [digestFrequency, setDigestFrequency] = useState<'realtime' | 'daily' | 'weekly'>(
    currentUser?.digestFrequency ?? 'realtime'
  );
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [resetting, setResetting] = useState(false);

  useEffect(() => {
    if (!currentUser) return;
    setName(currentUser.name);
    setBuilding(currentUser.primaryBuilding);
    setProgram(currentUser.departmentOrProgram);
    setNotificationsEnabled(currentUser.notificationsEnabled);
    setDigestFrequency(currentUser.digestFrequency);
  }, [currentUser]);

  if (!currentUser) return null;

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      await updateUserProfile({
        name: name.trim() || currentUser.name,
        primaryBuilding: building,
        departmentOrProgram: program.trim() || currentUser.departmentOrProgram,
        notificationsEnabled,
        digestFrequency,
      });
      setFeedback('Profile settings saved to local session.');
    } finally {
      setSaving(false);
    }
  };

  const handleSwitchRole = async () => {
    const nextRole = currentUser.role === 'student' ? 'admin' : 'student';
    await signInDemoRole(nextRole);
  };

  const handleResetDemo = async () => {
    setResetting(true);
    setFeedback(null);
    try {
      await resetDemoDataset();
      setFeedback('Demo complaint records restored to the initial 8-week seed dataset.');
    } finally {
      setResetting(false);
    }
  };

  const handleExportSnapshot = async () => {
    const json = await campyxServices.complaints.exportSnapshotJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `campyx-demo-snapshot-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    setFeedback('Exported campus complaint snapshot as JSON.');
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-white tracking-tight">
            Account Profile & AWS Deployment Readiness
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Manage demo workspace preferences, switch roles, or inspect service provider adapters.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void handleSwitchRole()}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#4F8CFF]/40 bg-[#4F8CFF]/15 hover:bg-[#4F8CFF]/25 text-[#9CC0FF] text-xs font-semibold transition-colors whitespace-nowrap self-start sm:self-auto"
        >
          <ArrowLeftRight className="w-4 h-4" />
          <span>
            Switch to {currentUser.role === 'student' ? 'Admin View' : 'Student View'}
          </span>
        </button>
      </div>

      {feedback && (
        <div className="p-3.5 rounded-xl border border-emerald-500/35 bg-emerald-950/30 text-emerald-200 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{feedback}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Profile Form */}
        <form
          onSubmit={handleSaveProfile}
          className="lg:col-span-7 enterprise-card rounded-2xl p-6 space-y-5"
        >
          <div className="flex items-center gap-4 pb-4 border-b border-slate-800/80">
            <img
              src={currentUser.avatarUrl}
              alt={currentUser.name}
              referrerPolicy="no-referrer"
              className="w-14 h-14 rounded-full object-cover border border-slate-700"
            />
            <div>
              <h2 className="font-display text-lg font-semibold text-white">
                {currentUser.name}
              </h2>
              <p className="text-xs text-slate-400">
                {currentUser.email} · ID: <span className="font-mono">{currentUser.studentOrStaffId}</span>
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Full Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-lg bg-[#080D19] border border-slate-700 px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Primary Building
              </label>
              <select
                value={building}
                onChange={(e) => setBuilding(e.target.value)}
                className="w-full rounded-lg bg-[#080D19] border border-slate-700 px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-blue-500"
              >
                {CAMPUS_BUILDINGS.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Department / Academic Program
            </label>
            <input
              type="text"
              value={program}
              onChange={(e) => setProgram(e.target.value)}
              className="w-full rounded-lg bg-[#080D19] border border-slate-700 px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-blue-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
            <label className="flex items-center gap-3 p-3 rounded-lg border border-slate-800/80 bg-[#0B1220]/80 cursor-pointer">
              <input
                type="checkbox"
                checked={notificationsEnabled}
                onChange={(e) => setNotificationsEnabled(e.target.checked)}
                className="rounded border-slate-600 bg-[#080D19] text-[#4F8CFF]"
              />
              <span className="text-xs text-slate-200">Enable ticket status alerts</span>
            </label>

            <div>
              <select
                aria-label="Digest frequency"
                value={digestFrequency}
                onChange={(e) =>
                  setDigestFrequency(e.target.value as 'realtime' | 'daily' | 'weekly')
                }
                className="w-full h-full rounded-lg bg-[#080D19] border border-slate-700 px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-[#4F8CFF]"
              >
                <option value="realtime">Alert Cadence: Real-time</option>
                <option value="daily">Alert Cadence: Daily Summary</option>
                <option value="weekly">Alert Cadence: Weekly Digest</option>
              </select>
            </div>
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2.5 rounded-lg bg-[#4F8CFF] hover:bg-[#3B7BFA] disabled:opacity-50 text-xs font-semibold text-white transition-colors shadow-lg shadow-[#4F8CFF]/20"
            >
              {saving ? 'Saving...' : 'Save Profile Changes'}
            </button>
          </div>
        </form>

        {/* Demo Dataset & AWS Readiness */}
        <div className="lg:col-span-5 space-y-6">
          <section className="enterprise-card rounded-2xl p-6 space-y-4">
            <h2 className="font-display text-base font-semibold text-white">
              Demo Data Persistence
            </h2>
            <p className="text-xs text-slate-400 leading-relaxed">
              Complaints created or updated in this session persist in browser localStorage. Reset
              anytime to restore the original 8-week seeded dataset.
            </p>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => void handleExportSnapshot()}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-slate-700 hover:border-blue-500 text-xs font-semibold text-slate-200 transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export JSON</span>
              </button>
              <button
                type="button"
                onClick={() => void handleResetDemo()}
                disabled={resetting}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-rose-500/40 hover:bg-rose-950/40 text-xs font-semibold text-rose-300 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{resetting ? 'Resetting...' : 'Reset Demo Data'}</span>
              </button>
            </div>
          </section>

          <section className="enterprise-card rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-base font-semibold text-white">
                AWS Integration Status
              </h2>
              <span className="inline-flex items-center gap-1.5 text-xs text-amber-300">
                <CloudOff className="w-3.5 h-3.5" />
                <span>Local Demo Mode</span>
              </span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Service interfaces are decoupled for AWS Amplify Gen 2. AWS credentials and endpoints
              are not configured in this demo build.
            </p>
            <div className="space-y-2.5 text-xs">
              {Object.entries(readinessStatus.services).map(([key, svc]) => (
                <div
                  key={key}
                  className="p-3 rounded-lg border border-slate-800/80 bg-[#0B1220]/80 space-y-0.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-slate-200">{svc.targetAwsService}</span>
                    <span className="font-mono text-[11px] text-slate-400">
                      {svc.configured ? 'Ready' : 'Not Connected'}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400">{svc.statusText}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
