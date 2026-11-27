import React, { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  Clock,
  Layers,
  ShieldCheck,
} from 'lucide-react';
import { useCampyx } from '@/src/context/CampyxContext';
import { AnimatedKpiCard } from '@/src/components/ui/AnimatedKpiCard';
import { PredictIQHeatmap } from '@/src/components/ui/PredictIQHeatmap';
import {
  formatShortDate,
  PriorityLabel,
  StatusLabel,
} from '@/src/components/ui/StatusIndicators';
import { COMPLAINT_CATEGORIES } from '@/src/services/local/seedData';

export const AdminDashboardPage: React.FC = () => {
  const {
    complaints,
    campusHealth,
    riskAssessments,
    weeklyTrends,
    navigate,
    setSelectedComplaintId,
  } = useCampyx();

  const [trendWindow, setTrendWindow] = useState<'4w' | '8w'>('8w');

  const visibleTrends = useMemo(() => {
    return trendWindow === '4w' ? weeklyTrends.slice(-4) : weeklyTrends;
  }, [weeklyTrends, trendWindow]);

  const categoryStats = useMemo(() => {
    return COMPLAINT_CATEGORIES.map((category) => {
      const items = complaints.filter((c) => c.category === category);
      return {
        category,
        open: items.filter((c) => c.status !== 'Resolved').length,
        resolved: items.filter((c) => c.status === 'Resolved').length,
      };
    });
  }, [complaints]);

  const urgentQueue = useMemo(() => {
    return complaints
      .filter((c) => c.status !== 'Resolved')
      .sort((a, b) => {
        const order = { Critical: 0, High: 1, Medium: 2, Low: 3 };
        return order[a.priority] - order[b.priority];
      })
      .slice(0, 5);
  }, [complaints]);

  const recentActivity = useMemo(() => {
    return complaints
      .flatMap((ticket) =>
        ticket.notes.map((note) => ({
          id: `${ticket.id}-${note.id}`,
          complaintId: ticket.id,
          ticketCode: ticket.ticketCode,
          building: ticket.building,
          status: ticket.status,
          author: note.authorName,
          role: note.authorRole,
          message: note.message,
          timestamp: note.createdAt,
        }))
      )
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .slice(0, 6);
  }, [complaints]);

  const criticalZonesCount = riskAssessments.filter(
    (r) => r.riskLevel === 'Critical' || r.riskLevel === 'High'
  ).length;

  const gaugeRadius = 42;
  const gaugeCircumference = 2 * Math.PI * gaugeRadius;
  const gaugeOffset =
    gaugeCircumference - (campusHealth.campusHealthScore / 100) * gaugeCircumference;

  return (
    <div className="space-y-6">
      {/* Command Center Hero Banner */}
      <section className="relative overflow-hidden enterprise-card glow-accent-blue rounded-2xl p-6 sm:p-7">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-[#9270FF]/15 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 left-12 w-72 h-72 rounded-full bg-[#4F8CFF]/15 blur-3xl"
        />

        <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-medium text-[#4F8CFF]">
              Campus Operations Command Center · Illustrative Demo Telemetry
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
              Infrastructure Health & Live Triage
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed">
              Monitor campus-wide ticket velocity, SLA compliance across five maintenance units,
              and PredictIQ early-warning hotspots across academic and residential buildings.
            </p>
            <div className="pt-2 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => navigate('complaint-management')}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#4F8CFF] hover:bg-blue-500 text-xs font-semibold text-white transition-colors whitespace-nowrap"
              >
                <ClipboardList className="w-4 h-4" />
                <span>Open Triage Queue</span>
              </button>
              <button
                type="button"
                onClick={() => navigate('predictiq')}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-700 hover:border-[#9270FF]/60 bg-[#0B1220]/80 text-xs font-semibold text-slate-200 hover:text-white transition-colors whitespace-nowrap"
              >
                <Activity className="w-4 h-4 text-[#9270FF]" />
                <span>Inspect PredictIQ Engine</span>
              </button>
            </div>
          </div>

          {/* Campus Health Precision Gauge */}
          <div className="flex items-center gap-5 p-4 sm:p-5 rounded-2xl border border-slate-800/90 bg-[#080D19]/80 shrink-0">
            <div className="relative w-24 h-24 flex items-center justify-center shrink-0">
              <svg className="w-24 h-24 -rotate-90" viewBox="0 0 100 100" aria-hidden="true">
                <circle
                  cx="50"
                  cy="50"
                  r={gaugeRadius}
                  stroke="rgba(148,163,184,0.16)"
                  strokeWidth="8"
                  fill="none"
                />
                <circle
                  cx="50"
                  cy="50"
                  r={gaugeRadius}
                  stroke="url(#campyxHealthGradient)"
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={gaugeCircumference}
                  strokeDashoffset={gaugeOffset}
                  fill="none"
                />
                <defs>
                  <linearGradient id="campyxHealthGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#4F8CFF" />
                    <stop offset="100%" stopColor="#9270FF" />
                  </linearGradient>
                </defs>
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-mono text-xl font-bold text-white tabular-nums">
                  {campusHealth.campusHealthScore}
                </span>
                <span className="text-[10px] text-slate-400">/ 100</span>
              </div>
            </div>

            <div className="space-y-1 text-xs">
              <div className="flex items-center gap-1.5 text-slate-200 font-semibold">
                <ShieldCheck className="w-4 h-4 text-[#4F8CFF]" />
                <span>Campus Health: {campusHealth.healthStatusLabel}</span>
              </div>
              <p className="text-slate-400 font-mono tabular-nums">
                {campusHealth.slaCompliancePercent}% Dept SLA Adherence
              </p>
              <p className="text-slate-400 font-mono tabular-nums">
                {criticalZonesCount} High/Critical PredictIQ Zones
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5 Animated Enterprise KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
        <AnimatedKpiCard
          label="Total Complaints"
          value={campusHealth.totalComplaints}
          sublabel="8-week multi-building log"
          trendText="All buildings"
          trendTone="neutral"
          icon={<Layers className="w-4 h-4" />}
          accent="blue"
          delayIndex={0}
          onClick={() => navigate('complaint-management')}
        />
        <AnimatedKpiCard
          label="Open Issues"
          value={campusHealth.openIssues}
          sublabel={`${campusHealth.escalatedIssues} escalated · ${campusHealth.inProgressIssues} active`}
          trendText={campusHealth.escalatedIssues > 0 ? `${campusHealth.escalatedIssues} urgent` : 'Normal'}
          trendTone={campusHealth.escalatedIssues > 0 ? 'warning' : 'positive'}
          icon={<AlertTriangle className="w-4 h-4" />}
          accent="amber"
          delayIndex={1}
          onClick={() => navigate('complaint-management')}
        />
        <AnimatedKpiCard
          label="Resolved Issues"
          value={campusHealth.resolvedIssues}
          sublabel="Verified completed work"
          trendText={`${campusHealth.slaCompliancePercent}% SLA`}
          trendTone="positive"
          icon={<CheckCircle2 className="w-4 h-4" />}
          accent="emerald"
          delayIndex={2}
          onClick={() => navigate('departments')}
        />
        <AnimatedKpiCard
          label="Avg Resolution Time"
          value={campusHealth.avgResolutionHours}
          suffix="h"
          decimals={1}
          sublabel="Mean time to closure"
          trendText="SLA target 24h"
          trendTone={campusHealth.avgResolutionHours <= 24 ? 'positive' : 'warning'}
          icon={<Clock className="w-4 h-4" />}
          accent="violet"
          delayIndex={3}
          onClick={() => navigate('departments')}
        />
        <AnimatedKpiCard
          label="Campus Health Score"
          value={campusHealth.campusHealthScore}
          suffix="/100"
          sublabel="Composite index"
          trendText={campusHealth.healthStatusLabel}
          trendTone={campusHealth.campusHealthScore >= 75 ? 'positive' : 'warning'}
          icon={<ShieldCheck className="w-4 h-4" />}
          accent="blue"
          delayIndex={4}
          onClick={() => navigate('predictiq')}
        />
      </div>

      {/* Interactive Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 min-w-0 enterprise-card rounded-2xl p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-semibold text-white">
                Complaint Intake vs. Resolutions
              </h2>
              <p className="text-xs text-slate-400">
                Weekly submission volume compared against resolved tickets.
              </p>
            </div>
            <div className="flex items-center gap-1 p-1 rounded-lg bg-[#080D19] border border-slate-800">
              <button
                type="button"
                onClick={() => setTrendWindow('4w')}
                className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                  trendWindow === '4w'
                    ? 'bg-[#4F8CFF] text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                4 Weeks
              </button>
              <button
                type="button"
                onClick={() => setTrendWindow('8w')}
                className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                  trendWindow === '8w'
                    ? 'bg-[#4F8CFF] text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                8 Weeks
              </button>
            </div>
          </div>

          <div className="h-64 w-full min-w-0">
            <ResponsiveContainer width="100%" height={256} minWidth={0}>
              <AreaChart data={visibleTrends} margin={{ top: 10, right: 10, left: -16, bottom: 0 }}>
                <defs>
                  <linearGradient id="gradSubmitted" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4F8CFF" stopOpacity={0.38} />
                    <stop offset="95%" stopColor="#4F8CFF" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="gradResolved" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#9270FF" stopOpacity={0.32} />
                    <stop offset="95%" stopColor="#9270FF" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" />
                <XAxis dataKey="weekLabel" stroke="#94A3B8" fontSize={11} />
                <YAxis stroke="#94A3B8" fontSize={11} allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0B1220',
                    borderColor: 'rgba(79,140,255,0.3)',
                    borderRadius: '10px',
                    fontSize: '12px',
                    color: '#F1F5F9',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="submitted"
                  name="Submitted"
                  stroke="#4F8CFF"
                  strokeWidth={2.2}
                  fill="url(#gradSubmitted)"
                />
                <Area
                  type="monotone"
                  dataKey="resolved"
                  name="Resolved"
                  stroke="#9270FF"
                  strokeWidth={2.2}
                  fill="url(#gradResolved)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="lg:col-span-5 min-w-0 enterprise-card rounded-2xl p-6 space-y-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-white">
              Complaints by Category
            </h2>
            <p className="text-xs text-slate-400">
              Open backlog versus resolved volume across campus systems.
            </p>
          </div>

          <div className="h-64 w-full min-w-0">
            <ResponsiveContainer width="100%" height={256} minWidth={0}>
              <BarChart data={categoryStats} margin={{ top: 10, right: 10, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" />
                <XAxis dataKey="category" stroke="#94A3B8" fontSize={11} />
                <YAxis stroke="#94A3B8" fontSize={11} allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0B1220',
                    borderColor: 'rgba(146,112,255,0.3)',
                    borderRadius: '10px',
                    fontSize: '12px',
                    color: '#F1F5F9',
                  }}
                />
                <Bar dataKey="open" name="Open" stackId="a" fill="#F59E0B" />
                <Bar
                  dataKey="resolved"
                  name="Resolved"
                  stackId="a"
                  fill="#4F8CFF"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* Embedded PredictIQ Campus Risk Heatmap */}
      <section className="enterprise-card glow-accent-violet rounded-2xl p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-semibold text-white">
              PredictIQ Building × Category Risk Heatmap
            </h2>
            <p className="text-xs text-slate-400">
              Illustrative 0–100 risk matrix across all campus zones. Click any cell to explore
              contributing factors.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('predictiq')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4F8CFF] hover:text-blue-300 whitespace-nowrap self-start sm:self-auto"
          >
            <span>Full PredictIQ Breakdown</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <PredictIQHeatmap
          assessments={riskAssessments}
          compact
          onSelectZone={() => navigate('predictiq')}
        />
      </section>

      {/* Bottom Split: Priority Open Queue + Recent Activity Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 enterprise-card rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-semibold text-white">
                Priority Open Triage Queue
              </h2>
              <p className="text-xs text-slate-400">
                Highest-severity unresolved complaints requiring dispatch or escalation review.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('complaint-management')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#4F8CFF] hover:text-blue-300 whitespace-nowrap"
            >
              <span>Manage All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {urgentQueue.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-400">
              All campus complaints are currently resolved.
            </p>
          ) : (
            <div className="divide-y divide-slate-800/80">
              {urgentQueue.map((ticket) => (
                <button
                  key={ticket.id}
                  type="button"
                  onClick={() => setSelectedComplaintId(ticket.id)}
                  className="w-full text-left py-3.5 first:pt-1 last:pb-1 hover:bg-slate-800/35 -mx-2 px-2 rounded-lg transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400 font-mono tabular-nums">
                      <span className="text-[#4F8CFF]">{ticket.ticketCode}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-sans">{ticket.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-sans">{ticket.building}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-sans">{formatShortDate(ticket.createdAt)}</span>
                    </div>
                    <p className="mt-0.5 text-sm font-medium text-slate-100 truncate">
                      {ticket.title}
                    </p>
                  </div>
                  <div className="flex items-center gap-4 shrink-0">
                    <PriorityLabel priority={ticket.priority} />
                    <StatusLabel status={ticket.status} />
                  </div>
                </button>
              ))}
            </div>
          )}
        </section>

        <section className="lg:col-span-5 enterprise-card rounded-2xl p-6 space-y-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-white">
              Recent Activity Feed
            </h2>
            <p className="text-xs text-slate-400">
              Latest field updates, escalations, and student follow-ups.
            </p>
          </div>

          <div className="divide-y divide-slate-800/80">
            {recentActivity.map((event) => (
              <button
                key={event.id}
                type="button"
                onClick={() => setSelectedComplaintId(event.complaintId)}
                className="w-full text-left py-3 first:pt-1 last:pb-1 hover:bg-slate-800/35 -mx-2 px-2 rounded-lg transition-colors space-y-1"
              >
                <div className="flex items-center justify-between gap-2 text-[11px] text-slate-400">
                  <span className="font-mono text-[#9270FF] tabular-nums">
                    {event.ticketCode} · {event.building}
                  </span>
                  <span className="shrink-0">{formatShortDate(event.timestamp)}</span>
                </div>
                <p className="text-xs text-slate-200 line-clamp-2 leading-relaxed">
                  {event.message}
                </p>
                <p className="text-[11px] text-slate-400">
                  {event.author} · {event.role === 'admin' ? 'Operations' : 'Student'}
                </p>
              </button>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
