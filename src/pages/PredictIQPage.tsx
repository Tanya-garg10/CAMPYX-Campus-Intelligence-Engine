import React, { useEffect, useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  ClipboardCheck,
  Info,
  ShieldAlert,
} from 'lucide-react';
import { useCampyx } from '@/src/context/CampyxContext';
import { AnimatedKpiCard } from '@/src/components/ui/AnimatedKpiCard';
import { PredictIQHeatmap } from '@/src/components/ui/PredictIQHeatmap';
import { RiskLevelLabel } from '@/src/components/ui/StatusIndicators';
import { CAMPUS_BUILDINGS, COMPLAINT_CATEGORIES } from '@/src/services/local/seedData';
import type { RiskLevel } from '@/src/types/campyx';

export const PredictIQPage: React.FC = () => {
  const { riskAssessments, weeklyTrends, complaints, setSelectedComplaintId } = useCampyx();

  const [buildingFilter, setBuildingFilter] = useState<string>('All');
  const [levelFilter, setLevelFilter] = useState<RiskLevel | 'All'>('All');
  const [selectedZoneId, setSelectedZoneId] = useState<string>('');
  const [showFormula, setShowFormula] = useState<boolean>(false);
  const [chartMode, setChartMode] = useState<'turnaround' | 'volume'>('turnaround');

  const filteredZones = useMemo(() => {
    return riskAssessments.filter((r) => {
      if (buildingFilter !== 'All' && r.building !== buildingFilter) return false;
      if (levelFilter !== 'All' && r.riskLevel !== levelFilter) return false;
      return true;
    });
  }, [riskAssessments, buildingFilter, levelFilter]);

  useEffect(() => {
    if (filteredZones.length > 0 && !filteredZones.some((z) => z.zoneId === selectedZoneId)) {
      setSelectedZoneId(filteredZones[0].zoneId);
    }
  }, [filteredZones, selectedZoneId]);

  const activeZone =
    filteredZones.find((z) => z.zoneId === selectedZoneId) ?? filteredZones[0] ?? null;

  const zoneTickets = useMemo(() => {
    if (!activeZone) return [];
    return complaints.filter(
      (c) => c.building === activeZone.building && c.category === activeZone.category
    );
  }, [complaints, activeZone]);

  const summaryCounts = useMemo(() => {
    return {
      Critical: riskAssessments.filter((r) => r.riskLevel === 'Critical').length,
      High: riskAssessments.filter((r) => r.riskLevel === 'High').length,
      Moderate: riskAssessments.filter((r) => r.riskLevel === 'Moderate').length,
      Low: riskAssessments.filter((r) => r.riskLevel === 'Low').length,
    };
  }, [riskAssessments]);

  const overviewStats = useMemo(() => {
    const peak = riskAssessments[0] ?? null;
    const meanRisk =
      riskAssessments.length > 0
        ? Math.round(
            riskAssessments.reduce((acc, r) => acc + r.riskScore, 0) / riskAssessments.length
          )
        : 0;
    return {
      peak,
      meanRisk,
      evaluatedZones: riskAssessments.length,
    };
  }, [riskAssessments]);

  const locationRiskComparison = useMemo(() => {
    return CAMPUS_BUILDINGS.map((building) => {
      const zones = riskAssessments.filter((r) => r.building === building);
      const maxRisk = zones.length > 0 ? Math.max(...zones.map((z) => z.riskScore)) : 0;
      const avgRisk =
        zones.length > 0
          ? Math.round(zones.reduce((sum, z) => sum + z.riskScore, 0) / zones.length)
          : 0;
      const shortName = building
        .replace(' Wing', '')
        .replace(' Complex', '')
        .replace(' Center', '')
        .replace('Engineering Block ', 'Eng ');
      return {
        building,
        shortName,
        maxRisk,
        avgRisk,
      };
    });
  }, [riskAssessments]);

  const categoryDistribution = useMemo(() => {
    return COMPLAINT_CATEGORIES.map((category) => {
      const items = complaints.filter((c) => c.category === category);
      const unresolved = items.filter((c) => c.status !== 'Resolved').length;
      return {
        category,
        total: items.length,
        unresolved,
        resolved: items.length - unresolved,
      };
    });
  }, [complaints]);

  const factorChartData = useMemo(() => {
    if (!activeZone) return [];
    return activeZone.factors.map((f) => ({
      name:
        f.key === 'frequency'
          ? 'Frequency (30%)'
          : f.key === 'recurrence'
            ? 'Recurrence (25%)'
            : f.key === 'deterioration'
              ? 'SLA Slowdown (25%)'
              : 'Unresolved (20%)',
      rawScore: f.rawScore,
      weighted: f.weightedContribution,
    }));
  }, [activeZone]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-white tracking-tight">
            PredictIQ Explainable Risk Analytics
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Interactive campus risk heatmap, location comparison, and deterministic 0–100 scoring
            computed from multi-week incident patterns.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowFormula((v) => !v)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-700 hover:border-[#4F8CFF] text-xs font-semibold text-slate-200 transition-colors self-start sm:self-auto whitespace-nowrap"
        >
          <Info className="w-4 h-4 text-[#4F8CFF]" />
          <span>{showFormula ? 'Hide Scoring Formula' : 'View Scoring Formula'}</span>
        </button>
      </div>

      {/* Campus Risk Overview + Illustrative Notice */}
      <section className="enterprise-card glow-accent-violet rounded-2xl p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#9270FF]">
              <Activity className="w-4 h-4" />
              <span>Campus Risk Overview · Illustrative Demo Predictions</span>
            </div>
            <h2 className="font-display text-lg font-semibold text-white">
              {overviewStats.peak
                ? `Peak Risk Zone: ${overviewStats.peak.building} (${overviewStats.peak.category}) — ${overviewStats.peak.riskScore}/100`
                : 'No evaluated infrastructure zones yet'}
            </h2>
            <p className="text-xs text-slate-300 max-w-3xl leading-relaxed">
              Risk scores, heatmaps, and inspection windows are computed locally in TypeScript from
              seeded multi-week campus demo records plus any tickets you log or update. They
              illustrate explainable scoring and are not verified real-world forecasts.
            </p>
          </div>

          <div className="flex items-center gap-6 shrink-0 border-t lg:border-t-0 lg:border-l border-slate-800 pt-3 lg:pt-0 lg:pl-6 tabular-nums">
            <div>
              <p className="text-[11px] text-slate-400">Mean Zone Risk</p>
              <p className="font-mono text-2xl font-bold text-white">
                {overviewStats.meanRisk}
                <span className="text-xs font-normal text-slate-400">/100</span>
              </p>
            </div>
            <div>
              <p className="text-[11px] text-slate-400">Active Zones</p>
              <p className="font-mono text-2xl font-bold text-[#4F8CFF]">
                {overviewStats.evaluatedZones}
              </p>
            </div>
          </div>
        </div>
      </section>

      {showFormula && (
        <div className="enterprise-card rounded-2xl p-6 space-y-3">
          <h2 className="font-display text-base font-semibold text-white">
            Transparent 4-Factor Risk Scoring Model (0–100)
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
            <div className="p-3.5 rounded-xl border border-slate-800 bg-[#0B1220]/80 space-y-1">
              <p className="font-semibold text-[#4F8CFF]">1. Normalised Frequency · 30%</p>
              <p className="text-slate-300 leading-relaxed">
                Weights recent 21-day incident count plus historical baseline, normalised against
                the highest-volume campus zone.
              </p>
            </div>
            <div className="p-3.5 rounded-xl border border-slate-800 bg-[#0B1220]/80 space-y-1">
              <p className="font-semibold text-[#9270FF]">2. Location Recurrence · 25%</p>
              <p className="text-slate-300 leading-relaxed">
                Measures persistence across distinct calendar weeks and rapid repeat bursts within
                7 days.
              </p>
            </div>
            <div className="p-3.5 rounded-xl border border-slate-800 bg-[#0B1220]/80 space-y-1">
              <p className="font-semibold text-amber-300">3. SLA Deterioration · 25%</p>
              <p className="text-slate-300 leading-relaxed">
                Compares recent 21-day resolution/open age hours against prior baseline turnaround.
              </p>
            </div>
            <div className="p-3.5 rounded-xl border border-slate-800 bg-[#0B1220]/80 space-y-1">
              <p className="font-semibold text-rose-300">4. Unresolved Ratio · 20%</p>
              <p className="text-slate-300 leading-relaxed">
                Penalizes zones with high open ticket shares, escalations, and High/Critical
                severity concentration.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Animated Tier KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <AnimatedKpiCard
          label="Critical Risk Zones"
          value={summaryCounts.Critical}
          sublabel="Score 75–100 · Immediate inspection"
          trendText="Priority 1"
          trendTone={summaryCounts.Critical > 0 ? 'warning' : 'positive'}
          icon={<ShieldAlert className="w-4 h-4" />}
          accent="rose"
          delayIndex={0}
          onClick={() => setLevelFilter(levelFilter === 'Critical' ? 'All' : 'Critical')}
        />
        <AnimatedKpiCard
          label="High Risk Zones"
          value={summaryCounts.High}
          sublabel="Score 50–74 · Schedule in 72h"
          trendText="Watchlist"
          trendTone="warning"
          icon={<AlertTriangle className="w-4 h-4" />}
          accent="amber"
          delayIndex={1}
          onClick={() => setLevelFilter(levelFilter === 'High' ? 'All' : 'High')}
        />
        <AnimatedKpiCard
          label="Moderate Risk Zones"
          value={summaryCounts.Moderate}
          sublabel="Score 25–49 · Preventive check"
          trendText="Scheduled"
          trendTone="neutral"
          icon={<Info className="w-4 h-4" />}
          accent="blue"
          delayIndex={2}
          onClick={() => setLevelFilter(levelFilter === 'Moderate' ? 'All' : 'Moderate')}
        />
        <AnimatedKpiCard
          label="Low Risk Zones"
          value={summaryCounts.Low}
          sublabel="Score 0–24 · Routine monitoring"
          trendText="Healthy"
          trendTone="positive"
          icon={<CheckCircle2 className="w-4 h-4" />}
          accent="emerald"
          delayIndex={3}
          onClick={() => setLevelFilter(levelFilter === 'Low' ? 'All' : 'Low')}
        />
      </div>

      {/* Location-Wise Risk Comparison & Category Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 min-w-0 enterprise-card rounded-2xl p-6 space-y-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-white">
              Location-Wise Risk Comparison
            </h2>
            <p className="text-xs text-slate-400">
              Peak infrastructure risk score compared against building average across all categories.
            </p>
          </div>
          <div className="h-60 w-full min-w-0">
            <ResponsiveContainer width="100%" height={240} minWidth={0}>
              <BarChart
                data={locationRiskComparison}
                margin={{ top: 10, right: 12, left: -16, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" />
                <XAxis dataKey="shortName" stroke="#94A3B8" fontSize={11} />
                <YAxis domain={[0, 100]} stroke="#94A3B8" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0B1220',
                    borderColor: 'rgba(79,140,255,0.3)',
                    borderRadius: '10px',
                    fontSize: '12px',
                    color: '#F1F5F9',
                  }}
                />
                <Bar dataKey="maxRisk" name="Peak Zone Risk" fill="#4F8CFF" radius={[4, 4, 0, 0]} />
                <Bar dataKey="avgRisk" name="Building Avg Risk" fill="#9270FF" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="lg:col-span-5 min-w-0 enterprise-card rounded-2xl p-6 space-y-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-white">
              Complaint Category Distribution
            </h2>
            <p className="text-xs text-slate-400">
              Resolved versus unresolved ticket density across infrastructure categories.
            </p>
          </div>
          <div className="h-60 w-full min-w-0">
            <ResponsiveContainer width="100%" height={240} minWidth={0}>
              <BarChart
                data={categoryDistribution}
                layout="vertical"
                margin={{ top: 6, right: 12, left: 6, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" />
                <XAxis type="number" allowDecimals={false} stroke="#94A3B8" fontSize={11} />
                <YAxis type="category" dataKey="category" width={88} stroke="#CBD5E1" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0B1220',
                    borderColor: 'rgba(146,112,255,0.3)',
                    borderRadius: '10px',
                    fontSize: '12px',
                    color: '#F1F5F9',
                  }}
                />
                <Bar dataKey="unresolved" name="Open" stackId="cat" fill="#F59E0B" />
                <Bar
                  dataKey="resolved"
                  name="Resolved"
                  stackId="cat"
                  fill="#4F8CFF"
                  radius={[0, 4, 4, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* Interactive PredictIQ Risk Heatmap */}
      <section className="enterprise-card glow-accent-blue rounded-2xl p-6 space-y-4">
        <div>
          <h2 className="font-display text-lg font-semibold text-white">
            Campus Infrastructure Risk Heatmap
          </h2>
          <p className="text-xs text-slate-400">
            Cross-building severity overview. Select any active cell to load its 4-factor
            explanation below.
          </p>
        </div>

        <PredictIQHeatmap
          assessments={riskAssessments}
          selectedZoneId={activeZone?.zoneId}
          onSelectZone={(zone) => {
            setBuildingFilter('All');
            setLevelFilter('All');
            setSelectedZoneId(zone.zoneId);
          }}
        />
      </section>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <select
            aria-label="Filter risk zones by building"
            value={buildingFilter}
            onChange={(e) => setBuildingFilter(e.target.value)}
            className="rounded-lg bg-[#111B2D] border border-slate-700 px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-[#4F8CFF]"
          >
            <option value="All">All Campus Buildings</option>
            {CAMPUS_BUILDINGS.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>

          <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#111B2D] border border-slate-800">
            {(['All', 'Critical', 'High', 'Moderate', 'Low'] as const).map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => setLevelFilter(lvl)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                  levelFilter === lvl
                    ? 'bg-[#4F8CFF] text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>
        </div>

        <span className="text-xs text-slate-400 font-mono tabular-nums">
          {filteredZones.length} evaluated zone{filteredZones.length === 1 ? '' : 's'}
        </span>
      </div>

      {/* Master-Detail Split: Top Emerging Problem Areas & Explainability */}
      {filteredZones.length === 0 ? (
        <div className="enterprise-card rounded-2xl p-10 text-center space-y-3">
          <ShieldAlert className="w-8 h-8 text-slate-500 mx-auto" />
          <p className="text-sm font-semibold text-slate-200">
            No risk zones match the selected filter
          </p>
          <button
            type="button"
            onClick={() => {
              setBuildingFilter('All');
              setLevelFilter('All');
            }}
            className="px-4 py-2 rounded-lg border border-slate-700 text-xs font-semibold text-slate-200"
          >
            Show All Zones
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Top Emerging Problem Areas */}
          <div className="lg:col-span-5 space-y-3">
            <h2 className="font-display text-sm font-semibold text-slate-300 px-1">
              Top Emerging Problem Areas
            </h2>
            {filteredZones.map((zone) => {
              const isSelected = activeZone?.zoneId === zone.zoneId;
              return (
                <button
                  key={zone.zoneId}
                  type="button"
                  onClick={() => setSelectedZoneId(zone.zoneId)}
                  className={`w-full text-left enterprise-card rounded-xl p-4 transition-all space-y-2 ${
                    isSelected
                      ? 'border-[#4F8CFF]/60 bg-[#4F8CFF]/12 glow-accent-blue'
                      : 'hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-400">
                    <span>{zone.category}</span>
                    <span className="font-mono tabular-nums">
                      {zone.totalComplaints} total · {zone.unresolvedCount} open
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="font-display text-base font-semibold text-white">
                      {zone.building}
                    </h3>
                    <RiskLevelLabel level={zone.riskLevel} score={zone.riskScore} />
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        zone.riskLevel === 'Critical'
                          ? 'bg-rose-500'
                          : zone.riskLevel === 'High'
                            ? 'bg-amber-500'
                            : zone.riskLevel === 'Moderate'
                              ? 'bg-sky-500'
                              : 'bg-emerald-500'
                      }`}
                      style={{ width: `${zone.riskScore}%` }}
                    />
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right: Active Zone Explainability & Inspection Plan */}
          {activeZone && (
            <div className="lg:col-span-7 min-w-0 enterprise-card glow-accent-violet rounded-2xl p-6 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-slate-800/80 pb-5">
                <div>
                  <p className="text-xs text-slate-400">
                    Illustrative Zone Assessment · {activeZone.category}
                  </p>
                  <h2 className="mt-1 font-display text-xl font-bold text-white">
                    {activeZone.building}
                  </h2>
                  <p className="mt-2 text-xs text-slate-300 leading-relaxed">
                    {activeZone.explanationSummary}
                  </p>
                </div>
                <div className="shrink-0 text-left sm:text-right">
                  <RiskLevelLabel level={activeZone.riskLevel} />
                  <p className="mt-1 font-mono text-3xl font-bold text-white tabular-nums">
                    {activeZone.riskScore}
                    <span className="text-sm font-normal text-slate-400">/100</span>
                  </p>
                </div>
              </div>

              {/* Factor Contributions Chart */}
              <div>
                <h3 className="text-xs font-semibold text-slate-300 mb-3">
                  Weighted Score Contribution Breakdown (Points Added to 0–100 Score)
                </h3>
                <div className="h-48 w-full min-w-0">
                  <ResponsiveContainer width="100%" height={192} minWidth={0}>
                    <BarChart
                      data={factorChartData}
                      layout="vertical"
                      margin={{ top: 0, right: 12, left: 4, bottom: 0 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" />
                      <XAxis type="number" domain={[0, 30]} stroke="#94A3B8" fontSize={11} />
                      <YAxis
                        type="category"
                        dataKey="name"
                        width={112}
                        stroke="#CBD5E1"
                        fontSize={11}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#0B1220',
                          borderColor: 'rgba(146,112,255,0.35)',
                          borderRadius: '10px',
                          fontSize: '12px',
                          color: '#F1F5F9',
                        }}
                      />
                      <Bar dataKey="weighted" name="Weighted Points" radius={[0, 4, 4, 0]}>
                        {factorChartData.map((entry, idx) => (
                          <Cell
                            key={entry.name}
                            fill={['#4F8CFF', '#9270FF', '#F59E0B', '#F43F5E'][idx % 4]}
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Factor Details List */}
              <div className="space-y-3">
                <h3 className="text-xs font-semibold text-slate-300">
                  Contributing Signal Explanations
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {activeZone.factors.map((factor) => (
                    <div
                      key={factor.key}
                      className="p-3.5 rounded-xl border border-slate-800 bg-[#0B1220]/80 space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-semibold text-slate-100">{factor.label}</span>
                        <span className="font-mono text-[#4F8CFF] tabular-nums">
                          +{factor.weightedContribution} pts
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400 leading-relaxed">
                        {factor.detail}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Recommended Inspection */}
              <div className="p-4 rounded-xl border border-[#4F8CFF]/30 bg-[#4F8CFF]/10 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2 text-xs font-semibold text-[#4F8CFF]">
                    <ClipboardCheck className="w-4 h-4" />
                    <span>Recommended Preventive Action</span>
                  </span>
                  <span className="font-mono text-xs text-slate-300 tabular-nums">
                    Target Window: Within {activeZone.inspectionHorizonDays} day
                    {activeZone.inspectionHorizonDays > 1 ? 's' : ''}
                  </span>
                </div>
                <p className="text-xs text-slate-200 leading-relaxed">
                  {activeZone.recommendedInspection}
                </p>
              </div>

              {/* Supporting Tickets */}
              <div className="space-y-2">
                <h3 className="text-xs font-semibold text-slate-300">
                  Underlying Incidents Feeding This Score ({zoneTickets.length})
                </h3>
                <div className="divide-y divide-slate-800/80 border border-slate-800 rounded-xl">
                  {zoneTickets.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setSelectedComplaintId(t.id)}
                      className="w-full text-left px-3.5 py-2.5 hover:bg-slate-800/40 transition-colors flex items-center justify-between gap-3 text-xs"
                    >
                      <span className="truncate text-slate-200">
                        <span className="font-mono text-slate-400 mr-2">{t.ticketCode}</span>
                        {t.title}
                      </span>
                      <span className="text-[#4F8CFF] shrink-0 font-medium">{t.status}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Campus-wide Interactive Trend Chart */}
      <section className="enterprise-card rounded-2xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-semibold text-white">
              8-Week Campus Deterioration & Backlog Trajectory
            </h2>
            <p className="text-xs text-slate-400">
              Switch between turnaround duration/carryover and weekly ticket throughput.
            </p>
          </div>
          <div className="flex items-center gap-1 p-1 rounded-lg bg-[#080D19] border border-slate-800">
            <button
              type="button"
              onClick={() => setChartMode('turnaround')}
              className={`px-3 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                chartMode === 'turnaround'
                  ? 'bg-[#4F8CFF] text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Turnaround & Carryover
            </button>
            <button
              type="button"
              onClick={() => setChartMode('volume')}
              className={`px-3 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                chartMode === 'volume'
                  ? 'bg-[#4F8CFF] text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Intake vs. Resolved
            </button>
          </div>
        </div>
        <div className="h-56 w-full min-w-0">
          <ResponsiveContainer width="100%" height={224} minWidth={0}>
            <ComposedChart data={weeklyTrends} margin={{ top: 10, right: 16, left: -16, bottom: 0 }}>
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
              {chartMode === 'turnaround' ? (
                <>
                  <Bar
                    dataKey="unresolvedCarryover"
                    name="Open Carryover"
                    fill="rgba(245, 158, 11, 0.55)"
                    radius={[4, 4, 0, 0]}
                  />
                  <Line
                    type="monotone"
                    dataKey="avgResolutionHours"
                    name="Avg Resolution (hrs)"
                    stroke="#4F8CFF"
                    strokeWidth={2.5}
                    dot={{ r: 3 }}
                  />
                </>
              ) : (
                <>
                  <Bar
                    dataKey="submitted"
                    name="Submitted"
                    fill="#4F8CFF"
                    radius={[4, 4, 0, 0]}
                  />
                  <Line
                    type="monotone"
                    dataKey="resolved"
                    name="Resolved"
                    stroke="#9270FF"
                    strokeWidth={2.5}
                    dot={{ r: 3 }}
                  />
                </>
              )}
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </section>
    </div>
  );
};
