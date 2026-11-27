import React from 'react';
import {
  Activity,
  ArrowRight,
  Building2,
  CheckCircle2,
  Clock,
  FilePlus2,
  Layers,
  ShieldAlert,
  Wrench,
} from 'lucide-react';
import { useCampyx } from '@/src/context/CampyxContext';
import { AnimatedKpiCard } from '@/src/components/ui/AnimatedKpiCard';
import {
  formatShortDate,
  PriorityLabel,
  RiskLevelLabel,
  StatusLabel,
} from '@/src/components/ui/StatusIndicators';

export const StudentDashboardPage: React.FC = () => {
  const {
    currentUser,
    complaints,
    riskAssessments,
    navigate,
    setSelectedComplaintId,
  } = useCampyx();

  if (!currentUser) return null;

  const myComplaints = complaints.filter((c) => c.studentId === currentUser.id);
  const openMine = myComplaints.filter((c) => c.status !== 'Resolved');
  const resolvedMine = myComplaints.filter((c) => c.status === 'Resolved');

  const resolvedHours = resolvedMine
    .filter((c) => c.resolvedAt)
    .map(
      (c) =>
        (new Date(c.resolvedAt!).getTime() - new Date(c.createdAt).getTime()) /
        (1000 * 60 * 60)
    );
  const avgTurnaround =
    resolvedHours.length > 0
      ? Number(
          (resolvedHours.reduce((a, b) => a + b, 0) / resolvedHours.length).toFixed(1)
        )
      : 0;

  const recentReports = myComplaints.slice(0, 5);
  const buildingRisks = riskAssessments
    .filter(
      (r) =>
        r.building === currentUser.primaryBuilding ||
        r.riskLevel === 'Critical' ||
        r.riskLevel === 'High'
    )
    .slice(0, 3);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <section className="relative overflow-hidden enterprise-card glow-accent-blue rounded-2xl p-6">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 -right-16 w-60 h-60 rounded-full bg-[#4F8CFF]/15 blur-3xl"
        />
        <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-[#4F8CFF]">
              {currentUser.departmentOrProgram} · {currentUser.primaryBuilding}
            </p>
            <h1 className="mt-1 font-display text-2xl font-bold text-white tracking-tight">
              Welcome back, {currentUser.name}
            </h1>
            <p className="mt-1 text-sm text-slate-300">
              Submit infrastructure issues, attach evidence, and track dispatch milestones in real
              time.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('report-issue')}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-gradient-to-r from-[#4F8CFF] to-[#9270FF] hover:opacity-95 text-white text-xs font-semibold shadow-md shadow-[#4F8CFF]/20 transition-all whitespace-nowrap self-start sm:self-auto"
          >
            <FilePlus2 className="w-4 h-4" />
            <span>Report Campus Issue</span>
          </button>
        </div>
      </section>

      {/* Animated KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <AnimatedKpiCard
          label="My Submitted Reports"
          value={myComplaints.length}
          sublabel="Logged under your student ID"
          trendText="Active portal"
          trendTone="neutral"
          icon={<Layers className="w-4 h-4" />}
          accent="blue"
          delayIndex={0}
          onClick={() => navigate('my-complaints')}
        />
        <AnimatedKpiCard
          label="Active / In Progress"
          value={openMine.length}
          sublabel="Awaiting resolution or dispatch"
          trendText={openMine.length > 0 ? 'In queue' : 'All clear'}
          trendTone={openMine.length > 0 ? 'warning' : 'positive'}
          icon={<Wrench className="w-4 h-4" />}
          accent="amber"
          delayIndex={1}
          onClick={() => navigate('my-complaints')}
        />
        <AnimatedKpiCard
          label="Resolved Tickets"
          value={resolvedMine.length}
          sublabel="Verified completed repairs"
          trendText="Closed"
          trendTone="positive"
          icon={<CheckCircle2 className="w-4 h-4" />}
          accent="emerald"
          delayIndex={2}
          onClick={() => navigate('my-complaints')}
        />
        <AnimatedKpiCard
          label="Avg Resolution Time"
          value={avgTurnaround}
          suffix="h"
          decimals={1}
          sublabel={resolvedHours.length > 0 ? 'Across your closed tickets' : 'No closed tickets yet'}
          trendText="Turnaround"
          trendTone="neutral"
          icon={<Clock className="w-4 h-4" />}
          accent="violet"
          delayIndex={3}
        />
      </div>

      {/* Main Content Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Recent Reports */}
        <section className="lg:col-span-8 enterprise-card rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-lg font-semibold text-white">
                Recent Reports
              </h2>
              <p className="text-xs text-slate-400">
                Click any report to inspect status progression and technician notes.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('my-complaints')}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4F8CFF] hover:text-blue-300 whitespace-nowrap"
            >
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {recentReports.length === 0 ? (
            <div className="py-10 text-center border border-dashed border-slate-800 rounded-xl space-y-3">
              <CheckCircle2 className="w-8 h-8 text-slate-500 mx-auto" />
              <p className="text-sm text-slate-300 font-medium">
                You haven’t submitted any complaints yet.
              </p>
              <button
                type="button"
                onClick={() => navigate('report-issue')}
                className="px-4 py-2 rounded-lg bg-[#4F8CFF] hover:bg-blue-500 text-xs font-semibold text-white"
              >
                Submit First Issue
              </button>
            </div>
          ) : (
            <div className="divide-y divide-slate-800/80">
              {recentReports.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedComplaintId(item.id)}
                  className="w-full text-left py-4 first:pt-1 last:pb-1 hover:bg-slate-800/35 -mx-2 px-2 rounded-lg transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400 font-mono tabular-nums">
                      <span className="text-[#4F8CFF]">{item.ticketCode}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-sans">{item.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-sans">{item.building}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-sans">{formatShortDate(item.createdAt)}</span>
                    </div>
                    <p className="text-sm font-medium text-slate-100 truncate">
                      {item.title}
                    </p>
                  </div>
                  <div className="flex items-center gap-4 shrink-0">
                    <PriorityLabel priority={item.priority} />
                    <StatusLabel status={item.status} />
                  </div>
                </button>
              ))}
            </div>
          )}
        </section>

        {/* Campus Risk Watch Sidebar */}
        <aside className="lg:col-span-4 enterprise-card glow-accent-violet rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-lg font-semibold text-white">
              Campus Risk Watch
            </h2>
            <Activity className="w-4 h-4 text-[#9270FF] shrink-0" />
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            Illustrative PredictIQ advisories for high-recurrence campus infrastructure zones.
          </p>

          <div className="space-y-3">
            {buildingRisks.map((risk) => (
              <div
                key={risk.zoneId}
                className="p-4 rounded-xl border border-slate-800 bg-[#0B1220]/80 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2 text-xs text-slate-400">
                  <span className="inline-flex items-center gap-1.5 text-slate-200 font-medium">
                    <Building2 className="w-3.5 h-3.5 text-[#4F8CFF]" />
                    {risk.building}
                  </span>
                  <span>{risk.category}</span>
                </div>
                <RiskLevelLabel level={risk.riskLevel} score={risk.riskScore} />
                <div className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      risk.riskLevel === 'Critical'
                        ? 'bg-rose-500'
                        : risk.riskLevel === 'High'
                          ? 'bg-amber-500'
                          : 'bg-sky-500'
                    }`}
                    style={{ width: `${risk.riskScore}%` }}
                  />
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  {risk.unresolvedCount} open issue{risk.unresolvedCount === 1 ? '' : 's'} ·{' '}
                  {risk.recentComplaints21d} reports in last 21 days
                </p>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() => navigate('predictiq')}
            className="w-full py-2.5 px-4 rounded-lg border border-slate-700 hover:border-[#4F8CFF] text-xs font-semibold text-slate-200 hover:text-white transition-colors flex items-center justify-center gap-2"
          >
            <ShieldAlert className="w-4 h-4 text-[#4F8CFF]" />
            <span>Explore PredictIQ Heatmap</span>
          </button>

          <div className="pt-2 border-t border-slate-800/80 flex items-center gap-2 text-[11px] text-slate-500">
            <Clock className="w-3.5 h-3.5 shrink-0" />
            <span>Demo predictions are illustrative only.</span>
          </div>
        </aside>
      </div>
    </div>
  );
};
