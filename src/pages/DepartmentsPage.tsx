import React, { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  TrendingUp,
} from 'lucide-react';
import { useCampyx } from '@/src/context/CampyxContext';
import {
  formatShortDate,
  StatusLabel,
} from '@/src/components/ui/StatusIndicators';
import type { DepartmentId } from '@/src/types/campyx';

export const DepartmentsPage: React.FC = () => {
  const { departmentPerformance, complaints, setSelectedComplaintId } = useCampyx();
  const [selectedDeptId, setSelectedDeptId] = useState<DepartmentId>('network-it');

  const chartData = useMemo(() => {
    return departmentPerformance.map((m) => ({
      name: m.department.name.split(' & ')[0],
      targetSla: m.department.slaTargetHours,
      actualHours: m.avgResolutionHours,
      slaPercent: m.slaAdherencePercent,
    }));
  }, [departmentPerformance]);

  const activeDeptMetric =
    departmentPerformance.find((d) => d.department.id === selectedDeptId) ??
    departmentPerformance[0];

  const deptTickets = useMemo(() => {
    if (!activeDeptMetric) return [];
    return complaints.filter((c) => c.assignedDepartmentId === activeDeptMetric.department.id);
  }, [complaints, activeDeptMetric]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-white tracking-tight">
          Department Performance & SLA Adherence
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Turnaround velocity, open backlog, and service-level target compliance across campus
          maintenance units.
        </p>
      </div>

      {/* Comparison Chart */}
      <section className="enterprise-card rounded-2xl p-6 space-y-4">
        <div>
          <h2 className="font-display text-lg font-semibold text-white">
            Average Resolution Time vs. SLA Target (Hours)
          </h2>
          <p className="text-xs text-slate-400">
            Lower actual resolution hours relative to SLA target indicate faster campus response.
          </p>
        </div>
        <div className="h-64 w-full min-w-0">
          <ResponsiveContainer width="100%" height={256} minWidth={0}>
            <BarChart data={chartData} margin={{ top: 10, right: 16, left: -16, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
              <XAxis dataKey="name" stroke="#94A3B8" fontSize={11} />
              <YAxis stroke="#94A3B8" fontSize={11} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0B1220',
                  borderColor: 'rgba(79,140,255,0.3)',
                  borderRadius: '10px',
                  fontSize: '12px',
                  color: '#F1F5F9',
                }}
              />
              <Bar dataKey="targetSla" name="SLA Target (hrs)" fill="#475569" radius={[4, 4, 0, 0]} />
              <Bar dataKey="actualHours" name="Actual Avg (hrs)" fill="#4F8CFF" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Department Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {departmentPerformance.map((metric) => {
          const isSelected = metric.department.id === activeDeptMetric?.department.id;
          return (
            <button
              key={metric.department.id}
              type="button"
              onClick={() => setSelectedDeptId(metric.department.id)}
              className={`text-left enterprise-card rounded-xl p-5 transition-colors space-y-4 ${
                isSelected ? 'border-[#4F8CFF] bg-[#4F8CFF]/10 glow-accent-blue' : 'hover:border-slate-700'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-display text-base font-semibold text-white">
                    {metric.department.name}
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Lead: {metric.department.leadName}
                  </p>
                </div>
                <span
                  className={`inline-flex items-center gap-1 text-xs font-medium whitespace-nowrap ${
                    metric.recentTrend === 'Slowing'
                      ? 'text-amber-400'
                      : metric.recentTrend === 'Improving'
                        ? 'text-emerald-400'
                        : 'text-sky-400'
                  }`}
                >
                  {metric.recentTrend === 'Slowing' ? (
                    <AlertTriangle className="w-3.5 h-3.5" />
                  ) : metric.recentTrend === 'Improving' ? (
                    <TrendingUp className="w-3.5 h-3.5" />
                  ) : (
                    <Clock className="w-3.5 h-3.5" />
                  )}
                  <span>{metric.recentTrend}</span>
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-800/80 text-xs">
                <div>
                  <p className="text-slate-400">SLA Met</p>
                  <p className="mt-0.5 font-mono text-sm font-semibold text-white tabular-nums">
                    {metric.slaAdherencePercent}%
                  </p>
                </div>
                <div>
                  <p className="text-slate-400">Avg Turnaround</p>
                  <p className="mt-0.5 font-mono text-sm font-semibold text-white tabular-nums">
                    {metric.avgResolutionHours}h
                  </p>
                </div>
                <div>
                  <p className="text-slate-400">Open Backlog</p>
                  <p className="mt-0.5 font-mono text-sm font-semibold text-amber-300 tabular-nums">
                    {metric.openCount}
                  </p>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Selected Department Queue */}
      {activeDeptMetric && (
        <section className="enterprise-card rounded-2xl p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-semibold text-white">
                {activeDeptMetric.department.name} · Assigned Tickets ({deptTickets.length})
              </h2>
              <p className="text-xs text-slate-400">
                Contact: {activeDeptMetric.department.contactEmail} · SLA Target:{' '}
                {activeDeptMetric.department.slaTargetHours}h
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs text-emerald-400">
              <CheckCircle2 className="w-4 h-4" />
              <span>{activeDeptMetric.resolvedCount} resolved</span>
            </span>
          </div>

          {deptTickets.length === 0 ? (
            <p className="py-6 text-center text-xs text-slate-400">
              No tickets currently assigned to this department.
            </p>
          ) : (
            <div className="divide-y divide-slate-800/80">
              {deptTickets.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setSelectedComplaintId(t.id)}
                  className="w-full text-left py-3 hover:bg-slate-800/30 -mx-2 px-2 rounded-lg transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-xs text-slate-400 font-mono tabular-nums">
                      <span className="text-[#4F8CFF]">{t.ticketCode}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-sans">{t.building}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-sans">{formatShortDate(t.createdAt)}</span>
                    </div>
                    <p className="text-sm font-medium text-slate-100 truncate">{t.title}</p>
                  </div>
                  <StatusLabel status={t.status} />
                </button>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
};
