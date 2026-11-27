import React, { useMemo, useState } from 'react';
import {
  Activity,
  ArrowRight,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  CloudCog,
  Cpu,
  Layers,
  Radar,
  ShieldAlert,
  Workflow,
} from 'lucide-react';
import { useCampyx } from '@/src/context/CampyxContext';
import { CAMPUS_BUILDINGS } from '@/src/services/local/seedData';

const NODE_COORDS: Array<{ x: number; y: number; shortLabel: string }> = [
  { x: 96, y: 78, shortLabel: 'North Hostel' },
  { x: 384, y: 78, shortLabel: 'Central Library' },
  { x: 64, y: 200, shortLabel: 'Engineering A' },
  { x: 416, y: 200, shortLabel: 'Science Lab' },
  { x: 112, y: 318, shortLabel: 'Student Union' },
  { x: 368, y: 318, shortLabel: 'Sports Complex' },
];

export const LandingPage: React.FC = () => {
  const { navigate, currentUser, riskAssessments, campusHealth, signInDemoRole } = useCampyx();
  const [activeBuildingIndex, setActiveBuildingIndex] = useState(0);

  const topRiskZones = riskAssessments.slice(0, 3);

  const buildingSummaries = useMemo(() => {
    return CAMPUS_BUILDINGS.map((building, idx) => {
      const zones = riskAssessments.filter((r) => r.building === building);
      const peak = zones[0] ?? null;
      return {
        building,
        shortLabel: NODE_COORDS[idx]?.shortLabel ?? building,
        coords: NODE_COORDS[idx] ?? { x: 240, y: 200 },
        peakScore: peak?.riskScore ?? 0,
        peakLevel: peak?.riskLevel ?? 'Low',
        peakCategory: peak?.category ?? 'Maintenance',
        unresolvedCount: zones.reduce((acc, z) => acc + z.unresolvedCount, 0),
      };
    });
  }, [riskAssessments]);

  const activeNode = buildingSummaries[activeBuildingIndex] ?? buildingSummaries[0];

  const handlePrimaryEntry = () => {
    if (currentUser) {
      navigate(currentUser.role === 'admin' ? 'admin-dashboard' : 'student-dashboard');
    } else {
      navigate('login');
    }
  };

  return (
    <div className="min-h-screen bg-[#080D19] command-ambient-canvas text-slate-100 flex flex-col">
      {/* Top Navigation Bar — 3-Zone Contract */}
      <header className="sticky top-0 z-40 bg-[#080D19]/88 backdrop-blur-md border-b border-slate-800/80">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="inline-flex items-center gap-2.5 font-display text-xl font-bold tracking-tight text-white whitespace-nowrap shrink-0"
          >
            <span className="w-7 h-7 rounded-lg bg-gradient-to-br from-[#4F8CFF] to-[#9270FF] flex items-center justify-center text-white text-xs font-bold shadow-md shadow-[#4F8CFF]/25">
              C
            </span>
            <span>CAMPYX</span>
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-300">
            <a
              href="#capabilities"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Capabilities
            </a>
            <a
              href="#how-it-works"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              How It Works
            </a>
            <a
              href="#predictiq"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              PredictIQ
            </a>
            <a
              href="#architecture"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Architecture
            </a>
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={handlePrimaryEntry}
              className="px-4 py-2 rounded-lg bg-gradient-to-r from-[#4F8CFF] to-[#9270FF] hover:opacity-95 text-white text-xs font-semibold shadow-md shadow-[#4F8CFF]/20 transition-all whitespace-nowrap shrink-0"
            >
              Explore Dashboard
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="flex-1">
        {/* Hero Section */}
        <section className="max-w-7xl mx-auto px-6 pt-12 pb-16 lg:pt-16 lg:pb-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
              <p className="text-xs font-medium tracking-wide text-[#4F8CFF]">
                CAMPYX · From Campus Problems to Predictive Solutions
              </p>

              <h1
                className="font-display font-bold tracking-tight text-white leading-[1.1]"
                style={{ fontSize: 'clamp(2.25rem, 4vw, 3.6rem)', textWrap: 'balance' }}
              >
                Your Campus. One Intelligent System.
              </h1>

              <p className="text-base text-slate-300 leading-relaxed max-w-xl">
                CAMPYX converts student facility reports into structured operations triage and
                explainable risk forecasting. Spot recurring Wi-Fi, water, electrical, and
                maintenance failures across buildings before they disrupt campus life.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <button
                  type="button"
                  onClick={handlePrimaryEntry}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-gradient-to-r from-[#4F8CFF] to-[#9270FF] hover:opacity-95 text-white text-sm font-semibold shadow-lg shadow-[#4F8CFF]/25 transition-all whitespace-nowrap"
                >
                  <span>Explore Dashboard</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <a
                  href="#predictiq"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-lg border border-slate-700 hover:border-[#9270FF]/60 bg-[#111B2D]/70 text-sm font-semibold text-slate-200 hover:text-white transition-colors whitespace-nowrap"
                >
                  <Activity className="w-4 h-4 text-[#9270FF]" />
                  <span>Discover PredictIQ</span>
                </a>
              </div>
            </div>

            {/* Abstract Campus Intelligence Signal Visual */}
            <div className="lg:col-span-6">
              <div className="relative h-full min-h-[380px] enterprise-card glow-accent-blue rounded-2xl p-5 sm:p-6 flex flex-col justify-between overflow-hidden">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-[#4F8CFF]/12 blur-3xl"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-[#9270FF]/12 blur-3xl"
                />

                <div className="relative flex items-center justify-between gap-4 border-b border-slate-800/80 pb-3.5">
                  <div>
                    <p className="text-xs font-semibold text-white">
                      Campus Signal Topology
                    </p>
                    <p className="text-[11px] text-slate-400">
                      Click any campus building node to inspect illustrative risk signals
                    </p>
                  </div>
                  <div className="text-right tabular-nums">
                    <p className="text-[11px] text-slate-400">Demo Health</p>
                    <p className="font-mono text-base font-bold text-[#4F8CFF]">
                      {campusHealth.campusHealthScore}/100
                    </p>
                  </div>
                </div>

                {/* Connected Nodes SVG Canvas */}
                <div className="relative my-2 flex-1 flex items-center justify-center">
                  <svg
                    viewBox="0 0 480 390"
                    className="w-full max-w-[480px] h-auto"
                    role="img"
                    aria-label="Interactive diagram of six campus buildings connected to the PredictIQ engine"
                  >
                    <defs>
                      <radialGradient id="coreGlow" cx="50%" cy="50%" r="50%">
                        <stop offset="0%" stopColor="#4F8CFF" stopOpacity="0.35" />
                        <stop offset="65%" stopColor="#9270FF" stopOpacity="0.14" />
                        <stop offset="100%" stopColor="#080D19" stopOpacity="0" />
                      </radialGradient>
                      <linearGradient id="signalGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#4F8CFF" />
                        <stop offset="100%" stopColor="#9270FF" />
                      </linearGradient>
                    </defs>

                    {/* Subtle Grid Rings */}
                    <circle
                      cx="240"
                      cy="198"
                      r="142"
                      fill="none"
                      stroke="rgba(148,163,184,0.1)"
                      strokeDasharray="4 6"
                    />
                    <circle
                      cx="240"
                      cy="198"
                      r="92"
                      fill="none"
                      stroke="rgba(79,140,255,0.14)"
                    />
                    <circle cx="240" cy="198" r="82" fill="url(#coreGlow)" />

                    {/* Signal Paths */}
                    {buildingSummaries.map((item, idx) => {
                      const isActive = idx === activeBuildingIndex;
                      const strokeColor =
                        item.peakLevel === 'Critical'
                          ? '#F43F5E'
                          : item.peakLevel === 'High'
                            ? '#F59E0B'
                            : '#4F8CFF';

                      return (
                        <g key={item.building}>
                          <line
                            x1={item.coords.x}
                            y1={item.coords.y}
                            x2={240}
                            y2={198}
                            stroke={isActive ? strokeColor : 'rgba(148,163,184,0.22)'}
                            strokeWidth={isActive ? 2.2 : 1.2}
                          />
                          <line
                            x1={item.coords.x}
                            y1={item.coords.y}
                            x2={240}
                            y2={198}
                            stroke={strokeColor}
                            strokeWidth={isActive ? 2.2 : 1.4}
                            strokeOpacity={isActive ? 0.95 : 0.45}
                            className="animate-signal-flow"
                          />
                        </g>
                      );
                    })}

                    {/* Center PredictIQ Core */}
                    <g>
                      <circle
                        cx="240"
                        cy="198"
                        r="42"
                        fill="#0B1220"
                        stroke="url(#signalGrad)"
                        strokeWidth="2.5"
                      />
                      <text
                        x="240"
                        y="193"
                        textAnchor="middle"
                        fill="#F8FAFC"
                        fontSize="12"
                        fontWeight="700"
                        fontFamily="Plus Jakarta Sans, sans-serif"
                      >
                        PredictIQ
                      </text>
                      <text
                        x="240"
                        y="211"
                        textAnchor="middle"
                        fill="#94A3B8"
                        fontSize="10"
                        fontFamily="JetBrains Mono, monospace"
                      >
                        4-Factor Core
                      </text>
                    </g>

                    {/* Interactive Building Nodes */}
                    {buildingSummaries.map((item, idx) => {
                      const isActive = idx === activeBuildingIndex;
                      const accent =
                        item.peakLevel === 'Critical'
                          ? '#FB7185'
                          : item.peakLevel === 'High'
                            ? '#FBBF24'
                            : item.peakLevel === 'Moderate'
                              ? '#38BDF8'
                              : '#34D399';
                      return (
                        <g
                          key={item.building}
                          onClick={() => setActiveBuildingIndex(idx)}
                          className="cursor-pointer"
                          role="button"
                          tabIndex={0}
                          aria-label={`Inspect ${item.building}`}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              setActiveBuildingIndex(idx);
                            }
                          }}
                        >
                          <rect
                            x={item.coords.x - 56}
                            y={item.coords.y - 24}
                            width="112"
                            height="48"
                            rx="10"
                            fill={isActive ? '#16243D' : '#111B2D'}
                            stroke={isActive ? '#4F8CFF' : 'rgba(148,163,184,0.24)'}
                            strokeWidth={isActive ? 1.8 : 1}
                          />
                          <text
                            x={item.coords.x}
                            y={item.coords.y - 4}
                            textAnchor="middle"
                            fill="#F1F5F9"
                            fontSize="10.5"
                            fontWeight="600"
                            fontFamily="DM Sans, sans-serif"
                          >
                            {item.shortLabel}
                          </text>
                          <text
                            x={item.coords.x}
                            y={item.coords.y + 13}
                            textAnchor="middle"
                            fill={accent}
                            fontSize="10"
                            fontWeight="700"
                            fontFamily="JetBrains Mono, monospace"
                          >
                            Risk {item.peakScore} · {item.peakLevel}
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                </div>

                {/* Selected Building Readout Footer */}
                {activeNode && (
                  <div className="relative pt-3.5 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-3 text-xs">
                    <div>
                      <p className="text-slate-400">
                        Selected Zone · {activeNode.peakCategory}
                      </p>
                      <p className="font-semibold text-white">
                        {activeNode.building}
                      </p>
                    </div>
                    <div className="text-right font-mono tabular-nums">
                      <p className="text-slate-400">
                        {activeNode.unresolvedCount} open issues
                      </p>
                      <p className="text-[#4F8CFF] font-semibold">
                        Peak Score {activeNode.peakScore}/100 ({activeNode.peakLevel})
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Impact Metrics Strip (Illustrative Demo Figures) */}
          <div className="mt-10 space-y-2.5">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Platform Impact & Telemetry Summary</span>
              <span>Illustrative Demo Figures</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="enterprise-card rounded-xl p-5">
                <p className="text-xs text-slate-400">Campus Health Score</p>
                <p className="mt-1 font-mono text-2xl font-semibold text-white tabular-nums">
                  {campusHealth.campusHealthScore}/100
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  {campusHealth.healthStatusLabel} infrastructure posture
                </p>
              </div>
              <div className="enterprise-card rounded-xl p-5">
                <p className="text-xs text-slate-400">Tracked Demo Incidents</p>
                <p className="mt-1 font-mono text-2xl font-semibold text-white tabular-nums">
                  {campusHealth.totalComplaints}
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  {campusHealth.openIssues} open · {campusHealth.resolvedIssues} resolved
                </p>
              </div>
              <div className="enterprise-card rounded-xl p-5">
                <p className="text-xs text-slate-400">Avg Resolution Time</p>
                <p className="mt-1 font-mono text-2xl font-semibold text-[#4F8CFF] tabular-nums">
                  {campusHealth.avgResolutionHours}h
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  {campusHealth.slaCompliancePercent}% SLA target adherence
                </p>
              </div>
              <div className="enterprise-card rounded-xl p-5">
                <p className="text-xs text-slate-400">PredictIQ Model</p>
                <p className="mt-1 font-mono text-2xl font-semibold text-[#9270FF] tabular-nums">
                  4 Factors
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  Transparent 0–100 TypeScript risk engine
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Core Product Modules: SmartSense, AutoResolve, CampusPulse, PredictIQ */}
        <section id="capabilities" className="max-w-7xl mx-auto px-6 py-16 border-t border-slate-800/70">
          <div className="max-w-2xl mb-10">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
              Four Integrated Modules Across the Campus Lifecycle
            </h2>
            <p className="mt-3 text-sm sm:text-base text-slate-300 leading-relaxed">
              Unify student issue capture, maintenance routing, live health telemetry, and
              preventive risk intelligence in a single command plane.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="enterprise-card rounded-2xl p-7 flex flex-col justify-between space-y-5">
              <div className="space-y-3">
                <div className="w-10 h-10 rounded-xl bg-[#4F8CFF]/15 border border-[#4F8CFF]/30 flex items-center justify-center text-[#4F8CFF]">
                  <Radar className="w-5 h-5" />
                </div>
                <h3 className="font-display text-xl font-semibold text-white">
                  SmartSense
                </h3>
                <p className="text-sm text-slate-300 leading-relaxed">
                  Structured student reporting across Wi-Fi, water, electricity, cleanliness, and
                  maintenance with building-level coordinates, severity classification, and instant
                  photo evidence previews.
                </p>
              </div>
              <div className="pt-4 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
                <span>4-stage transparent status tracking</span>
                <button
                  type="button"
                  onClick={() => void signInDemoRole('student')}
                  className="inline-flex items-center gap-1.5 text-[#4F8CFF] hover:text-blue-300 font-semibold whitespace-nowrap"
                >
                  <span>Try Student Intake</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="enterprise-card rounded-2xl p-7 flex flex-col justify-between space-y-5">
              <div className="space-y-3">
                <div className="w-10 h-10 rounded-xl bg-[#9270FF]/15 border border-[#9270FF]/30 flex items-center justify-center text-[#9270FF]">
                  <Workflow className="w-5 h-5" />
                </div>
                <h3 className="font-display text-xl font-semibold text-white">
                  AutoResolve
                </h3>
                <p className="text-sm text-slate-300 leading-relaxed">
                  Centralized operations dispatch queue enabling facility leads to assign
                  specialist departments, escalate stalled tickets, record official field notes, and
                  enforce department SLA windows.
                </p>
              </div>
              <div className="pt-4 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
                <span>5 campus maintenance departments</span>
                <button
                  type="button"
                  onClick={() => void signInDemoRole('admin')}
                  className="inline-flex items-center gap-1.5 text-[#9270FF] hover:text-violet-300 font-semibold whitespace-nowrap"
                >
                  <span>Open Dispatch Queue</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="enterprise-card rounded-2xl p-7 flex flex-col justify-between space-y-5">
              <div className="space-y-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-400/30 flex items-center justify-center text-emerald-400">
                  <Activity className="w-5 h-5" />
                </div>
                <h3 className="font-display text-xl font-semibold text-white">
                  CampusPulse
                </h3>
                <p className="text-sm text-slate-300 leading-relaxed">
                  Real-time operational telemetry tracking weekly complaint intake versus verified
                  closures, unresolved carryovers, turnaround speed, and overall Campus Health Score.
                </p>
              </div>
              <div className="pt-4 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
                <span>8-week multi-building trend engine</span>
                <button
                  type="button"
                  onClick={() => void signInDemoRole('admin')}
                  className="inline-flex items-center gap-1.5 text-emerald-400 hover:text-emerald-300 font-semibold whitespace-nowrap"
                >
                  <span>View Command Center</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="enterprise-card rounded-2xl p-7 flex flex-col justify-between space-y-5">
              <div className="space-y-3">
                <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-400/30 flex items-center justify-center text-amber-400">
                  <Cpu className="w-5 h-5" />
                </div>
                <h3 className="font-display text-xl font-semibold text-white">
                  PredictIQ
                </h3>
                <p className="text-sm text-slate-300 leading-relaxed">
                  Explainable 0–100 risk engine combining complaint frequency (30%), multi-week
                  recurrence (25%), SLA turnaround deterioration (25%), and unresolved severity
                  ratio (20%) with inspection guidance.
                </p>
              </div>
              <div className="pt-4 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
                <span>Deterministic TypeScript scoring</span>
                <a
                  href="#predictiq"
                  className="inline-flex items-center gap-1.5 text-amber-300 hover:text-amber-200 font-semibold whitespace-nowrap"
                >
                  <span>Inspect Risk Snapshot</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* How CAMPYX Works — 3 Steps */}
        <section id="how-it-works" className="max-w-7xl mx-auto px-6 py-16 border-t border-slate-800/70">
          <div className="max-w-2xl mb-10">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
              How CAMPYX Works in Three Steps
            </h2>
            <p className="mt-3 text-sm sm:text-base text-slate-300 leading-relaxed">
              Every issue logged by a student automatically enriches operations triage and
              recalculates building-level risk scores.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="enterprise-card rounded-2xl p-6 space-y-3">
              <p className="font-mono text-xs font-semibold text-[#4F8CFF]">Step 01</p>
              <h3 className="font-display text-lg font-semibold text-white">
                Capture & Categorize
              </h3>
              <p className="text-sm text-slate-300 leading-relaxed">
                Students submit categorized infrastructure complaints with exact building, wing,
                priority severity, and optional photo evidence in under 30 seconds.
              </p>
            </div>

            <div className="enterprise-card rounded-2xl p-6 space-y-3">
              <p className="font-mono text-xs font-semibold text-[#9270FF]">Step 02</p>
              <h3 className="font-display text-lg font-semibold text-white">
                Dispatch & Resolve
              </h3>
              <p className="text-sm text-slate-300 leading-relaxed">
                Operations admins assign specialist campus teams, update statuses across four
                milestones, and monitor SLA compliance across departments.
              </p>
            </div>

            <div className="enterprise-card rounded-2xl p-6 space-y-3">
              <p className="font-mono text-xs font-semibold text-emerald-400">Step 03</p>
              <h3 className="font-display text-lg font-semibold text-white">
                Predict & Prevent
              </h3>
              <p className="text-sm text-slate-300 leading-relaxed">
                PredictIQ detects recurring patterns and SLA slowdowns across buildings, flagging
                High and Critical zones with concrete preventive inspection plans.
              </p>
            </div>
          </div>
        </section>

        {/* PredictIQ Live Illustrative Preview */}
        <section id="predictiq" className="max-w-7xl mx-auto px-6 py-16 border-t border-slate-800/70">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
                PredictIQ Explainable Risk Snapshot
              </h2>
              <p className="mt-2 text-sm text-slate-300 max-w-2xl">
                Computed directly in TypeScript from the seeded 8-week demo dataset. Illustrative
                demo predictions — not verified real-world forecasts.
              </p>
            </div>
            <button
              type="button"
              onClick={() => void signInDemoRole('admin')}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-700 hover:border-[#4F8CFF] text-xs font-semibold text-slate-200 hover:text-white transition-colors whitespace-nowrap self-start md:self-auto"
            >
              <Activity className="w-4 h-4 text-[#4F8CFF]" />
              <span>Discover Full PredictIQ Dashboard</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {topRiskZones.map((zone) => (
              <div
                key={zone.zoneId}
                className="enterprise-card rounded-2xl p-6 flex flex-col justify-between space-y-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-400">
                    <span>{zone.category}</span>
                    <span className="font-mono tabular-nums text-slate-300">
                      {zone.totalComplaints} reports · {zone.unresolvedCount} open
                    </span>
                  </div>
                  <h3 className="mt-2 font-display text-lg font-semibold text-white">
                    {zone.building}
                  </h3>
                  <div className="mt-3 flex items-baseline justify-between">
                    <span
                      className={`inline-flex items-center gap-1.5 text-sm font-semibold ${
                        zone.riskLevel === 'Critical' ? 'text-rose-400' : 'text-amber-300'
                      }`}
                    >
                      <ShieldAlert className="w-4 h-4 shrink-0" />
                      <span>{zone.riskLevel} Risk</span>
                    </span>
                    <span className="font-mono text-2xl font-bold text-white tabular-nums">
                      {zone.riskScore}
                      <span className="text-xs font-normal text-slate-400">/100</span>
                    </span>
                  </div>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed">
                  {zone.explanationSummary}
                </p>

                <div className="pt-3 border-t border-slate-800/80 text-xs text-slate-400">
                  Suggested Inspection: Within {zone.inspectionHorizonDays} day
                  {zone.inspectionHorizonDays > 1 ? 's' : ''}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* AWS Readiness Architecture */}
        <section id="architecture" className="max-w-7xl mx-auto px-6 py-16 border-t border-slate-800/70">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5 space-y-4">
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
                Clean Service Abstraction for AWS Amplify Gen 2
              </h2>
              <p className="text-sm text-slate-300 leading-relaxed">
                This MVP runs offline-first with browser localStorage so every workflow works
                immediately during evaluation. Behind the UI, authentication, complaint CRUD,
                attachment storage, and analytics sit behind typed TypeScript interfaces ready for
                AWS services without rewriting components.
              </p>
              <div className="pt-2 flex items-center gap-2 text-xs text-slate-400">
                <CloudCog className="w-4 h-4 text-[#4F8CFF] shrink-0" />
                <span>Current Mode: Local Demo Persistence (AWS endpoints not yet attached)</span>
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="enterprise-card rounded-xl p-5">
                <div className="flex items-center gap-2 text-sm font-semibold text-white">
                  <CheckCircle2 className="w-4 h-4 text-[#4F8CFF] shrink-0" />
                  <span>IAuthService → Amazon Cognito</span>
                </div>
                <p className="mt-2 text-xs text-slate-300 leading-relaxed">
                  Role-based student and admin groups mapped from demo login to Cognito User Pools.
                </p>
              </div>

              <div className="enterprise-card rounded-xl p-5">
                <div className="flex items-center gap-2 text-sm font-semibold text-white">
                  <Layers className="w-4 h-4 text-[#9270FF] shrink-0" />
                  <span>IComplaintService → DynamoDB</span>
                </div>
                <p className="mt-2 text-xs text-slate-300 leading-relaxed">
                  Typed ticket queries and audit timelines ready for AppSync GraphQL or API Gateway.
                </p>
              </div>

              <div className="enterprise-card rounded-xl p-5">
                <div className="flex items-center gap-2 text-sm font-semibold text-white">
                  <ClipboardCheck className="w-4 h-4 text-[#4F8CFF] shrink-0" />
                  <span>IStorageService → Amazon S3</span>
                </div>
                <p className="mt-2 text-xs text-slate-300 leading-relaxed">
                  File validation and upload preview ready to swap DataURLs for S3 pre-signed URLs.
                </p>
              </div>

              <div className="enterprise-card rounded-xl p-5">
                <div className="flex items-center gap-2 text-sm font-semibold text-white">
                  <Building2 className="w-4 h-4 text-[#9270FF] shrink-0" />
                  <span>IAnalyticsService → AWS Lambda</span>
                </div>
                <p className="mt-2 text-xs text-slate-300 leading-relaxed">
                  Zero-paid-API deterministic PredictIQ scoring portable directly to Node.js Lambda.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Demo Access CTA */}
        <section id="demo-access" className="max-w-7xl mx-auto px-6 py-16 border-t border-slate-800/70">
          <div className="enterprise-card glow-accent-blue rounded-2xl p-8 sm:p-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
            <div className="max-w-2xl">
              <h2 className="font-display text-2xl font-bold text-white">
                Explore Both Campus Roles in Seconds
              </h2>
              <p className="mt-2 text-sm text-slate-300 leading-relaxed">
                Submit a new Wi-Fi or water complaint as a student, then switch to the Campus
                Operations Admin view to assign a department, resolve tickets, and watch PredictIQ
                recalculate building risk scores live.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => void signInDemoRole('student')}
                className="px-5 py-2.5 rounded-lg border border-slate-700 hover:border-[#4F8CFF] text-sm font-semibold text-slate-100 hover:bg-slate-800/70 transition-colors whitespace-nowrap"
              >
                Launch Student Demo
              </button>
              <button
                type="button"
                onClick={() => void signInDemoRole('admin')}
                className="px-5 py-2.5 rounded-lg bg-gradient-to-r from-[#4F8CFF] to-[#9270FF] hover:opacity-95 text-sm font-semibold text-white transition-all whitespace-nowrap"
              >
                Launch Admin Demo
              </button>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-800/80 py-8 px-6 bg-[#060A14]">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-400">
          <div>
            <span className="font-display font-semibold text-slate-200">CAMPYX</span>
            <span className="mx-2" aria-hidden="true">·</span>
            <span>From Campus Problems to Predictive Solutions</span>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <a href="#capabilities" className="hover:text-slate-200 transition-colors">
              Capabilities
            </a>
            <a href="#predictiq" className="hover:text-slate-200 transition-colors">
              PredictIQ
            </a>
            <a href="#architecture" className="hover:text-slate-200 transition-colors">
              AWS Readiness
            </a>
            <span aria-hidden="true">·</span>
            <span>Illustrative Demo Mode</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
