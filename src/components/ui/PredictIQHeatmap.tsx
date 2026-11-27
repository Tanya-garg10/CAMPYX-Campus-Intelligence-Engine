import React from 'react';
import { AlertTriangle, CheckCircle2, Info, ShieldAlert } from 'lucide-react';
import { CAMPUS_BUILDINGS, COMPLAINT_CATEGORIES } from '@/src/services/local/seedData';
import type { ComplaintCategory, PredictIQRiskAssessment, RiskLevel } from '@/src/types/campyx';

interface PredictIQHeatmapProps {
  assessments: PredictIQRiskAssessment[];
  selectedZoneId?: string;
  onSelectZone?: (zone: PredictIQRiskAssessment) => void;
  compact?: boolean;
}

function getCellTheme(level: RiskLevel, isSelected: boolean): string {
  const ring = isSelected
    ? 'ring-2 ring-blue-400 ring-offset-2 ring-offset-[#080D19]'
    : '';
  switch (level) {
    case 'Critical':
      return `bg-rose-500/20 border-rose-500/45 text-rose-200 hover:bg-rose-500/30 ${ring}`;
    case 'High':
      return `bg-amber-500/16 border-amber-500/40 text-amber-200 hover:bg-amber-500/25 ${ring}`;
    case 'Moderate':
      return `bg-sky-500/14 border-sky-500/35 text-sky-200 hover:bg-sky-500/24 ${ring}`;
    case 'Low':
      return `bg-emerald-500/12 border-emerald-500/30 text-emerald-200 hover:bg-emerald-500/20 ${ring}`;
  }
}

function getLevelIcon(level: RiskLevel): React.ReactNode {
  switch (level) {
    case 'Critical':
      return <ShieldAlert className="w-3.5 h-3.5 text-rose-400 shrink-0" />;
    case 'High':
      return <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0" />;
    case 'Moderate':
      return <Info className="w-3.5 h-3.5 text-sky-400 shrink-0" />;
    case 'Low':
      return <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />;
  }
}

export const PredictIQHeatmap: React.FC<PredictIQHeatmapProps> = ({
  assessments,
  selectedZoneId,
  onSelectZone,
  compact = false,
}) => {
  const lookup = new Map<string, PredictIQRiskAssessment>();
  for (const a of assessments) {
    lookup.set(`${a.building}::${a.category}`, a);
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-4 text-[11px] text-slate-300">
          <span className="inline-flex items-center gap-1.5">
            <ShieldAlert className="w-3.5 h-3.5 text-rose-400" />
            <span>Critical (75–100)</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
            <span>High (50–74)</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Info className="w-3.5 h-3.5 text-sky-400" />
            <span>Moderate (25–49)</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
            <span>Low (0–24)</span>
          </span>
        </div>
        <span className="text-[11px] text-slate-400">
          Click any scored cell to inspect contributing factors
        </span>
      </div>

      <div className="overflow-x-auto pb-1">
        <div className="min-w-[680px]">
          {/* Category Column Headers */}
          <div className="grid grid-cols-[190px_repeat(5,minmax(0,1fr))] gap-2 mb-2">
            <div className="px-2 py-1.5 text-[11px] font-medium text-slate-400">
              Campus Building
            </div>
            {COMPLAINT_CATEGORIES.map((category: ComplaintCategory) => (
              <div
                key={category}
                className="px-2 py-1.5 text-center text-xs font-semibold text-slate-300"
              >
                {category}
              </div>
            ))}
          </div>

          {/* Building Rows */}
          <div className="space-y-2">
            {CAMPUS_BUILDINGS.map((building) => (
              <div
                key={building}
                className="grid grid-cols-[190px_repeat(5,minmax(0,1fr))] gap-2 items-stretch"
              >
                <div className="flex items-center px-3 py-2 rounded-lg bg-slate-900/60 border border-slate-800/80 text-xs font-medium text-slate-200 truncate">
                  <span className="truncate" title={building}>
                    {building}
                  </span>
                </div>

                {COMPLAINT_CATEGORIES.map((category) => {
                  const zone = lookup.get(`${building}::${category}`);
                  if (!zone) {
                    return (
                      <div
                        key={`${building}-${category}`}
                        className={`rounded-lg border border-slate-800/60 bg-slate-900/25 flex items-center justify-center text-[11px] text-slate-600 ${
                          compact ? 'h-12' : 'h-14'
                        }`}
                        title={`${building} · ${category}: No recorded incidents`}
                      >
                        —
                      </div>
                    );
                  }

                  const isSelected = selectedZoneId === zone.zoneId;
                  return (
                    <button
                      key={zone.zoneId}
                      type="button"
                      onClick={() => onSelectZone?.(zone)}
                      title={`${zone.building} · ${zone.category}: ${zone.riskScore}/100 (${zone.riskLevel}) — ${zone.unresolvedCount} open`}
                      className={`rounded-lg border px-2.5 transition-all flex flex-col items-center justify-center gap-0.5 text-center cursor-pointer ${
                        compact ? 'h-12' : 'h-14'
                      } ${getCellTheme(zone.riskLevel, isSelected)}`}
                    >
                      <div className="flex items-center gap-1.5">
                        {getLevelIcon(zone.riskLevel)}
                        <span className="font-mono text-sm font-bold tabular-nums">
                          {zone.riskScore}
                        </span>
                      </div>
                      <span className="text-[10px] opacity-85 truncate max-w-full">
                        {zone.riskLevel} · {zone.unresolvedCount} open
                      </span>
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
