import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Search, SlidersHorizontal } from 'lucide-react';
import { useCampyx } from '@/src/context/CampyxContext';
import {
  formatShortDate,
  PriorityLabel,
} from '@/src/components/ui/StatusIndicators';
import {
  CAMPUS_BUILDINGS,
  COMPLAINT_CATEGORIES,
} from '@/src/services/local/seedData';
import type {
  ComplaintCategory,
  ComplaintStatus,
  DepartmentId,
} from '@/src/types/campyx';

export const ComplaintManagementPage: React.FC = () => {
  const {
    complaints,
    departments,
    currentUser,
    updateComplaint,
    setSelectedComplaintId,
  } = useCampyx();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<ComplaintStatus | 'All'>('All');
  const [categoryFilter, setCategoryFilter] = useState<ComplaintCategory | 'All'>('All');
  const [buildingFilter, setBuildingFilter] = useState<string>('All');
  const [deptFilter, setDeptFilter] = useState<string>('All');
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 4000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const filtered = useMemo(() => {
    return complaints.filter((c) => {
      if (statusFilter !== 'All' && c.status !== statusFilter) return false;
      if (categoryFilter !== 'All' && c.category !== categoryFilter) return false;
      if (buildingFilter !== 'All' && c.building !== buildingFilter) return false;
      if (deptFilter === 'Unassigned' && c.assignedDepartmentId !== null) return false;
      if (
        deptFilter !== 'All' &&
        deptFilter !== 'Unassigned' &&
        c.assignedDepartmentId !== deptFilter
      ) {
        return false;
      }
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        const match =
          c.ticketCode.toLowerCase().includes(q) ||
          c.title.toLowerCase().includes(q) ||
          c.building.toLowerCase().includes(q) ||
          c.location.toLowerCase().includes(q) ||
          c.studentName.toLowerCase().includes(q);
        if (!match) return false;
      }
      return true;
    });
  }, [complaints, statusFilter, categoryFilter, buildingFilter, deptFilter, search]);

  const handleInlineDepartmentChange = async (
    complaintId: string,
    ticketCode: string,
    value: string
  ) => {
    if (!currentUser) return;
    await updateComplaint(complaintId, {
      assignedDepartmentId: value ? (value as DepartmentId) : null,
      actorName: currentUser.name,
      actorRole: currentUser.role,
    });
    setToast(`Updated department assignment for ${ticketCode}.`);
  };

  const handleInlineStatusChange = async (
    complaintId: string,
    ticketCode: string,
    value: ComplaintStatus
  ) => {
    if (!currentUser) return;
    await updateComplaint(complaintId, {
      status: value,
      actorName: currentUser.name,
      actorRole: currentUser.role,
    });
    setToast(`Updated status of ${ticketCode} to ${value}.`);
  };

  const resetFilters = () => {
    setSearch('');
    setStatusFilter('All');
    setCategoryFilter('All');
    setBuildingFilter('All');
    setDeptFilter('All');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-white tracking-tight">
            Complaint Triage & Dispatch Queue
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Assign specialist departments, update statuses, and inspect field evidence across all
            campus reports.
          </p>
        </div>

        {toast && (
          <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-emerald-500/35 bg-emerald-950/40 text-emerald-300 text-xs">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{toast}</span>
          </div>
        )}
      </div>

      {/* Filters Bar */}
      <div className="enterprise-card rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="relative lg:col-span-2">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search ticket, title, building, student..."
              className="w-full rounded-lg bg-[#080D19] border border-slate-700 pl-10 pr-3.5 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-[#4F8CFF]"
            />
          </div>

          <select
            aria-label="Filter by building"
            value={buildingFilter}
            onChange={(e) => setBuildingFilter(e.target.value)}
            className="rounded-lg bg-[#080D19] border border-slate-700 px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-[#4F8CFF]"
          >
            <option value="All">All Buildings</option>
            {CAMPUS_BUILDINGS.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by category"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value as ComplaintCategory | 'All')}
            className="rounded-lg bg-[#080D19] border border-slate-700 px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-[#4F8CFF]"
          >
            <option value="All">All Categories</option>
            {COMPLAINT_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by department"
            value={deptFilter}
            onChange={(e) => setDeptFilter(e.target.value)}
            className="rounded-lg bg-[#080D19] border border-slate-700 px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-[#4F8CFF]"
          >
            <option value="All">All Departments</option>
            <option value="Unassigned">Unassigned Only</option>
            {departments.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-800/80">
          <div className="flex flex-wrap items-center gap-1">
            {(['All', 'Submitted', 'Acknowledged', 'In Progress', 'Escalated', 'Resolved'] as const).map(
              (st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                    statusFilter === st
                      ? 'bg-[#4F8CFF] text-white'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {st}
                </button>
              )
            )}
          </div>
          <span className="text-xs text-slate-400 font-mono tabular-nums">
            {filtered.length} matching records
          </span>
        </div>
      </div>

      {/* Table */}
      {filtered.length === 0 ? (
        <div className="enterprise-card rounded-2xl p-12 text-center space-y-3">
          <SlidersHorizontal className="w-8 h-8 text-slate-500 mx-auto" />
          <p className="text-sm font-semibold text-slate-200">No tickets match these filters</p>
          <button
            type="button"
            onClick={resetFilters}
            className="px-4 py-2 rounded-lg border border-slate-700 text-xs font-semibold text-slate-200 hover:border-[#4F8CFF]"
          >
            Reset All Filters
          </button>
        </div>
      ) : (
        <div className="enterprise-card rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800 bg-[#0B1220] text-xs font-medium text-slate-400">
                  <th className="py-3.5 px-4">Ticket</th>
                  <th className="py-3.5 px-4">Issue & Location</th>
                  <th className="py-3.5 px-4">Priority</th>
                  <th className="py-3.5 px-4">Assigned Department</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80 text-xs">
                {filtered.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-slate-800/35 transition-colors"
                  >
                    <td className="py-3.5 px-4 align-top whitespace-nowrap">
                      <p className="font-mono font-semibold text-[#4F8CFF] tabular-nums">
                        {item.ticketCode}
                      </p>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        {formatShortDate(item.createdAt)}
                      </p>
                    </td>
                    <td className="py-3.5 px-4 align-top max-w-sm">
                      <p className="font-medium text-slate-100 text-sm line-clamp-1">
                        {item.title}
                      </p>
                      <p className="text-slate-400 mt-0.5">
                        {item.category} · {item.building} · {item.location}
                      </p>
                    </td>
                    <td className="py-3.5 px-4 align-top whitespace-nowrap">
                      <PriorityLabel priority={item.priority} />
                    </td>
                    <td className="py-3.5 px-4 align-top">
                      <select
                        aria-label={`Assign department for ${item.ticketCode}`}
                        value={item.assignedDepartmentId ?? ''}
                        onChange={(e) =>
                          void handleInlineDepartmentChange(
                            item.id,
                            item.ticketCode,
                            e.target.value
                          )
                        }
                        className="rounded-lg bg-[#080D19] border border-slate-700 px-2.5 py-1.5 text-xs text-slate-100 focus:outline-none focus:border-[#4F8CFF]"
                      >
                        <option value="">Unassigned</option>
                        {departments.map((d) => (
                          <option key={d.id} value={d.id}>
                            {d.name}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="py-3.5 px-4 align-top">
                      <select
                        aria-label={`Update status for ${item.ticketCode}`}
                        value={item.status}
                        onChange={(e) =>
                          void handleInlineStatusChange(
                            item.id,
                            item.ticketCode,
                            e.target.value as ComplaintStatus
                          )
                        }
                        className="rounded-lg bg-[#080D19] border border-slate-700 px-2.5 py-1.5 text-xs text-slate-100 focus:outline-none focus:border-[#4F8CFF]"
                      >
                        <option value="Submitted">Submitted</option>
                        <option value="Acknowledged">Acknowledged</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Escalated">Escalated</option>
                        <option value="Resolved">Resolved</option>
                      </select>
                    </td>
                    <td className="py-3.5 px-4 align-top text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => setSelectedComplaintId(item.id)}
                        className="px-3 py-1.5 rounded-lg border border-slate-700 hover:border-[#4F8CFF] text-slate-200 hover:text-white font-medium transition-colors"
                      >
                        Inspect
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
