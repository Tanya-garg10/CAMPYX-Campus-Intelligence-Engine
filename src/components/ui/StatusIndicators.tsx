import React from 'react';
import {
  AlertOctagon,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Eye,
  Flame,
  Info,
  ShieldAlert,
  Wrench,
} from 'lucide-react';
import type {
  ComplaintPriority,
  ComplaintStatus,
  RiskLevel,
} from '@/src/types/campyx';

export const StatusLabel: React.FC<{ status: ComplaintStatus }> = ({ status }) => {
  const config: Record<
    ComplaintStatus,
    { icon: React.ReactNode; textClass: string }
  > = {
    Submitted: {
      icon: <Clock className="w-3.5 h-3.5 shrink-0" />,
      textClass: 'text-slate-300',
    },
    Acknowledged: {
      icon: <Eye className="w-3.5 h-3.5 shrink-0" />,
      textClass: 'text-sky-400',
    },
    'In Progress': {
      icon: <Wrench className="w-3.5 h-3.5 shrink-0" />,
      textClass: 'text-blue-400',
    },
    Resolved: {
      icon: <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />,
      textClass: 'text-emerald-400',
    },
    Escalated: {
      icon: <Flame className="w-3.5 h-3.5 shrink-0" />,
      textClass: 'text-rose-400',
    },
  };

  const item = config[status];
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-medium whitespace-nowrap ${item.textClass}`}>
      {item.icon}
      <span>{status}</span>
    </span>
  );
};

export const PriorityLabel: React.FC<{ priority: ComplaintPriority }> = ({ priority }) => {
  const config: Record<
    ComplaintPriority,
    { icon: React.ReactNode; textClass: string }
  > = {
    Low: {
      icon: <Info className="w-3.5 h-3.5 shrink-0" />,
      textClass: 'text-slate-400',
    },
    Medium: {
      icon: <Clock className="w-3.5 h-3.5 shrink-0" />,
      textClass: 'text-sky-300',
    },
    High: {
      icon: <AlertTriangle className="w-3.5 h-3.5 shrink-0" />,
      textClass: 'text-amber-400',
    },
    Critical: {
      icon: <AlertOctagon className="w-3.5 h-3.5 shrink-0" />,
      textClass: 'text-rose-400',
    },
  };

  const item = config[priority];
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-medium whitespace-nowrap ${item.textClass}`}>
      {item.icon}
      <span>{priority}</span>
    </span>
  );
};

export const RiskLevelLabel: React.FC<{ level: RiskLevel; score?: number }> = ({
  level,
  score,
}) => {
  const config: Record<
    RiskLevel,
    { icon: React.ReactNode; textClass: string }
  > = {
    Low: {
      icon: <CheckCircle2 className="w-4 h-4 shrink-0" />,
      textClass: 'text-emerald-400',
    },
    Moderate: {
      icon: <Info className="w-4 h-4 shrink-0" />,
      textClass: 'text-sky-400',
    },
    High: {
      icon: <AlertTriangle className="w-4 h-4 shrink-0" />,
      textClass: 'text-amber-400',
    },
    Critical: {
      icon: <ShieldAlert className="w-4 h-4 shrink-0" />,
      textClass: 'text-rose-400',
    },
  };

  const item = config[level];
  return (
    <span className={`inline-flex items-center gap-1.5 text-sm font-semibold whitespace-nowrap tabular-nums ${item.textClass}`}>
      {item.icon}
      <span>{level} Risk</span>
      {score !== undefined && <span className="font-mono text-xs opacity-90">({score}/100)</span>}
    </span>
  );
};

export function formatShortDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}
