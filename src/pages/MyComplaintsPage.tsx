import React, { useMemo, useState } from 'react';
import { FilePlus2, Search, SlidersHorizontal } from 'lucide-react';
import { useCampyx } from '@/src/context/CampyxContext';
import {
  formatShortDate,
  PriorityLabel,
  StatusLabel,
} from '@/src/components/ui/StatusIndicators';
import { COMPLAINT_CATEGORIES } from '@/src/services/local/seedData';
import type { ComplaintCategory, ComplaintStatus } from '@/src/types/campyx';

const STATUS_TABS: Array<ComplaintStatus | 'All'> = [
  'All',
  'Submitted',
  'Acknowledged',
  'In Progress',
  'Escalated',
  'Resolved',
];

const MILESTONE_STEPS = ['Submitted', 'Acknowledged', 'In Progress', 'Resolved'] as const;

export const MyComplaintsPage: React.FC = () => {
  const {
    currentUser,
    complaints,
    departments,
    navigate,
    setSelectedComplaintId,
  } = useCampyx();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<ComplaintStatus | 'All'>('All');
  const [categoryFilter, setCategoryFilter] = useState<ComplaintCategory | 'All'>('All');
  const [scope, setScope] = useState<'mine' | 'campus'>('mine');

  const filtered = useMemo(() => {
    if (!currentUser) return [];
    return complaints.filter((c) => {
      if (scope === 'mine' && c.studentId !== currentUser.id) return false;
      if (statusFilter !== 'All' && c.status !== statusFilter) return false;
      if (categoryFilter !== 'All' && c.category !== categoryFilter) return false;
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        const hit =
          c.title.toLowerCase().includes(q) ||
          c.ticketCode.toLowerCase().includes(q) ||
          c.building.toLowerCase().includes(q) ||
          c.location.toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    });
  }, [complaints, scope, currentUser, statusFilter, categoryFilter, search]);

  if (!currentUser) return null;

  const resetFilters = () => {
    setSearch('');
    setStatusFilter('All');
    setCategoryFilter('All');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-white tracking-tight">
            My Complaints & Status Tracking
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Search and monitor real-time dispatch progress on your submitted campus reports.
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('report-issue')}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-gradient-to-r from-[#4F8CFF] to-[#9270FF] hover:opacity-95 text-white text-xs font-semibold transition-all whitespace-nowrap self-start sm:self-auto"
        >
          <FilePlus2 className="w-4 h-4" />
          <span>New Complaint</span>
        </button>
      </div>

      {/* Filters Toolbar */}
      <div className="enterprise-card rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-col lg:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by ticket code, title, building, or wing..."
              className="w-full rounded-lg bg-[#080D19] border border-slate-700 pl-10 pr-3.5 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-[#4F8CFF]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1 p-1 rounded-lg bg-[#080D19] border border-slate-800">
              <button
                type="button"
                onClick={() => setScope('mine')}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                  scope === 'mine'
                    ? 'bg-[#4F8CFF] text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                My Reports
              </button>
              <button
                type="button"
                onClick={() => setScope('campus')}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                  scope === 'campus'
                    ? 'bg-[#4F8CFF] text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                All Campus Feed
              </button>
            </div>

            <select
              aria-label="Filter by category"
              value={categoryFilter}
              onChange={(e) =>
                setCategoryFilter(e.target.value as ComplaintCategory | 'All')
              }
              className="rounded-lg bg-[#080D19] border border-slate-700 px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-[#4F8CFF]"
            >
              <option value="All">All Categories</option>
              {COMPLAINT_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1 border-t border-slate-800/80">
          <div className="flex flex-wrap items-center gap-1">
            {STATUS_TABS.map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setStatusFilter(tab)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                  statusFilter === tab
                    ? 'bg-slate-800 text-white border border-slate-700'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          <span className="text-xs text-slate-400 font-mono tabular-nums">
            Showing {filtered.length} ticket{filtered.length === 1 ? '' : 's'}
          </span>
        </div>
      </div>

      {/* Results List */}
      {filtered.length === 0 ? (
        <div className="enterprise-card rounded-2xl p-12 text-center space-y-3">
          <SlidersHorizontal className="w-8 h-8 text-slate-500 mx-auto" />
          <p className="text-sm font-semibold text-slate-200">
            No matching complaints found
          </p>
          <p className="text-xs text-slate-400 max-w-md mx-auto">
            Try clearing your search query or switching status and category filters.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="px-4 py-2 rounded-lg border border-slate-700 hover:border-[#4F8CFF] text-xs font-semibold text-slate-200"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((item) => {
            const dept = departments.find((d) => d.id === item.assignedDepartmentId);
            const activeStepIndex =
              item.status === 'Resolved'
                ? 3
                : item.status === 'In Progress' || item.status === 'Escalated'
                  ? 2
                  : item.status === 'Acknowledged'
                    ? 1
                    : 0;

            return (
              <div
                key={item.id}
                onClick={() => setSelectedComplaintId(item.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedComplaintId(item.id);
                  }
                }}
                className="enterprise-card rounded-xl p-5 hover:border-[#4F8CFF]/45 transition-colors cursor-pointer space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                      <span className="font-mono tabular-nums text-[#4F8CFF]">
                        {item.ticketCode}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{item.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {item.building} — {item.location}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>Filed {formatShortDate(item.createdAt)}</span>
                    </div>
                    <h3 className="font-display text-base font-semibold text-white">
                      {item.title}
                    </h3>
                  </div>
                  <div className="flex items-center gap-4 shrink-0">
                    <PriorityLabel priority={item.priority} />
                    <StatusLabel status={item.status} />
                  </div>
                </div>

                {/* 4-Stage Milestone Timeline */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-slate-800/70">
                  <div className="flex-1 max-w-lg space-y-1.5">
                    <div className="grid grid-cols-4 gap-1.5">
                      {MILESTONE_STEPS.map((step, idx) => {
                        const completed = idx <= activeStepIndex;
                        const isEscalatedStep = item.status === 'Escalated' && idx === 2;
                        return (
                          <div key={step} className="space-y-1">
                            <div
                              className={`h-1.5 rounded-full ${
                                !completed
                                  ? 'bg-slate-800'
                                  : isEscalatedStep
                                    ? 'bg-rose-500'
                                    : item.status === 'Resolved'
                                      ? 'bg-emerald-500'
                                      : 'bg-[#4F8CFF]'
                              }`}
                            />
                            <p className="text-[10px] text-slate-400 truncate">
                              {isEscalatedStep ? 'Escalated' : step}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                    <p className="text-[11px] text-slate-400">
                      Assigned Team: {dept ? dept.name : 'Pending Operations Triage'}
                    </p>
                  </div>
                  <span className="text-xs font-medium text-[#4F8CFF] whitespace-nowrap">
                    Inspect Timeline →
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
