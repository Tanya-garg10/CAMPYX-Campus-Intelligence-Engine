import React, { useEffect, useState } from 'react';
import {
  Building2,
  CheckCircle2,
  Clock,
  Image as ImageIcon,
  MapPin,
  Send,
  User,
  X,
} from 'lucide-react';
import { useCampyx } from '@/src/context/CampyxContext';
import {
  formatDateTime,
  PriorityLabel,
  StatusLabel,
} from '@/src/components/ui/StatusIndicators';
import type {
  ComplaintPriority,
  ComplaintStatus,
  DepartmentId,
} from '@/src/types/campyx';

const WORKFLOW_STEPS: ComplaintStatus[] = [
  'Submitted',
  'Acknowledged',
  'In Progress',
  'Resolved',
];

export const ComplaintDetailDrawer: React.FC = () => {
  const {
    complaints,
    departments,
    currentUser,
    selectedComplaintId,
    setSelectedComplaintId,
    updateComplaint,
  } = useCampyx();

  const complaint = complaints.find((c) => c.id === selectedComplaintId) ?? null;

  const [status, setStatus] = useState<ComplaintStatus>('Submitted');
  const [deptId, setDeptId] = useState<string>('');
  const [priority, setPriority] = useState<ComplaintPriority>('Medium');
  const [noteMessage, setNoteMessage] = useState('');
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [imageLoadError, setImageLoadError] = useState(false);

  useEffect(() => {
    if (complaint) {
      setStatus(complaint.status);
      setDeptId(complaint.assignedDepartmentId ?? '');
      setPriority(complaint.priority);
      setNoteMessage('');
      setFeedback(null);
      setImageLoadError(false);
    }
  }, [complaint]);

  useEffect(() => {
    if (!complaint) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedComplaintId(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [complaint, setSelectedComplaintId]);

  if (!complaint) return null;

  const isAdmin = currentUser?.role === 'admin';
  const assignedDept = departments.find((d) => d.id === complaint.assignedDepartmentId);

  const activeStepIndex =
    complaint.status === 'Escalated'
      ? 2
      : WORKFLOW_STEPS.indexOf(complaint.status);

  const handleSaveAdminChanges = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    setSaving(true);
    setFeedback(null);
    try {
      await updateComplaint(complaint.id, {
        status,
        assignedDepartmentId: deptId ? (deptId as DepartmentId) : null,
        priority,
        noteMessage: noteMessage.trim() || undefined,
        actorName: currentUser.name,
        actorRole: currentUser.role,
      });
      setNoteMessage('');
      setFeedback('Ticket updated and persisted.');
    } finally {
      setSaving(false);
    }
  };

  const handleStudentAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !noteMessage.trim()) return;
    setSaving(true);
    setFeedback(null);
    try {
      await updateComplaint(complaint.id, {
        noteMessage: noteMessage.trim(),
        actorName: currentUser.name,
        actorRole: currentUser.role,
      });
      setNoteMessage('');
      setFeedback('Comment added to ticket timeline.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="drawer-ticket-title"
    >
      <div
        className="flex-1"
        onClick={() => setSelectedComplaintId(null)}
        aria-hidden="true"
      />
      <aside className="relative w-full max-w-xl bg-[#0B1220] border-l border-slate-800 h-full overflow-y-auto flex flex-col">
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 px-6 py-4 bg-[#0B1220]/95 backdrop-blur border-b border-slate-800">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs text-slate-400 font-mono tabular-nums">
              <span>{complaint.ticketCode}</span>
              <span aria-hidden="true">·</span>
              <span>{complaint.category}</span>
              <span aria-hidden="true">·</span>
              <span>{formatDateTime(complaint.createdAt)}</span>
            </div>
            <h2
              id="drawer-ticket-title"
              className="mt-1 text-base font-semibold text-slate-100 truncate"
            >
              {complaint.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setSelectedComplaintId(null)}
            className="p-2 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800/80 transition-colors shrink-0"
            aria-label="Close ticket details"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6 flex-1">
          {/* Status Progress Track */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <StatusLabel status={complaint.status} />
              <PriorityLabel priority={complaint.priority} />
            </div>
            <div className="grid grid-cols-4 gap-2">
              {WORKFLOW_STEPS.map((step, idx) => {
                const completed = idx <= activeStepIndex;
                return (
                  <div key={step} className="space-y-1.5">
                    <div
                      className={`h-1.5 rounded-full transition-colors ${
                        complaint.status === 'Escalated' && idx === 2
                          ? 'bg-rose-500'
                          : completed
                            ? 'bg-[#4F8CFF]'
                            : 'bg-slate-800'
                      }`}
                    />
                    <p
                      className={`text-[11px] font-medium ${
                        completed ? 'text-slate-200' : 'text-slate-500'
                      }`}
                    >
                      {step}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Location & Metadata */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-4 border-y border-slate-800/80 text-sm">
            <div className="flex items-start gap-2.5">
              <Building2 className="w-4 h-4 text-blue-400 mt-0.5 shrink-0" />
              <div>
                <p className="text-xs text-slate-400">Campus Building</p>
                <p className="text-slate-100 font-medium">{complaint.building}</p>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-violet-400 mt-0.5 shrink-0" />
              <div>
                <p className="text-xs text-slate-400">Specific Location</p>
                <p className="text-slate-100 font-medium">{complaint.location}</p>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <User className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
              <div>
                <p className="text-xs text-slate-400">Reported By</p>
                <p className="text-slate-100 font-medium">{complaint.studentName}</p>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Clock className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
              <div>
                <p className="text-xs text-slate-400">Assigned Department</p>
                <p className="text-slate-100 font-medium">
                  {assignedDept ? assignedDept.name : 'Pending Triage'}
                </p>
              </div>
            </div>
          </div>

          {/* Description */}
          <div>
            <h3 className="text-xs font-semibold text-slate-400 mb-2">
              Issue Description
            </h3>
            <p className="text-sm text-slate-200 leading-relaxed">
              {complaint.description}
            </p>
          </div>

          {/* Attached Evidence */}
          {complaint.imageUrl && (
            <div>
              <h3 className="text-xs font-semibold text-slate-400 mb-2">
                Attached Photo Evidence
              </h3>
              {!imageLoadError ? (
                <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-900">
                  <img
                    src={complaint.imageUrl}
                    alt={`Attachment for ${complaint.ticketCode}`}
                    referrerPolicy="no-referrer"
                    onError={() => setImageLoadError(true)}
                    className="w-full h-52 object-cover"
                  />
                </div>
              ) : (
                <div className="flex items-center gap-3 p-4 rounded-xl border border-slate-800 bg-slate-900/70 text-slate-400 text-xs">
                  <ImageIcon className="w-5 h-5 text-slate-500 shrink-0" />
                  <span>Attachment preview unavailable for {complaint.ticketCode}.</span>
                </div>
              )}
            </div>
          )}

          {/* Admin Operations Controls */}
          {isAdmin ? (
            <form
              onSubmit={handleSaveAdminChanges}
              className="p-4 rounded-xl border border-[#4F8CFF]/25 bg-[#111B2D]/90 space-y-4"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-slate-100">
                  Operations Triage & Dispatch
                </h3>
                {feedback && (
                  <span className="inline-flex items-center gap-1 text-xs text-emerald-400">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {feedback}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Status</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as ComplaintStatus)}
                    className="w-full rounded-lg bg-[#080D19] border border-slate-700 px-2.5 py-2 text-xs text-slate-100 focus:outline-none focus:border-blue-500"
                  >
                    <option value="Submitted">Submitted</option>
                    <option value="Acknowledged">Acknowledged</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Escalated">Escalated</option>
                    <option value="Resolved">Resolved</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs text-slate-400 mb-1">Priority</label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as ComplaintPriority)}
                    className="w-full rounded-lg bg-[#080D19] border border-slate-700 px-2.5 py-2 text-xs text-slate-100 focus:outline-none focus:border-blue-500"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                    <option value="Critical">Critical</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs text-slate-400 mb-1">Department</label>
                  <select
                    value={deptId}
                    onChange={(e) => setDeptId(e.target.value)}
                    className="w-full rounded-lg bg-[#080D19] border border-slate-700 px-2.5 py-2 text-xs text-slate-100 focus:outline-none focus:border-blue-500"
                  >
                    <option value="">Unassigned</option>
                    {departments.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">
                  Operations Note (optional)
                </label>
                <textarea
                  rows={2}
                  value={noteMessage}
                  onChange={(e) => setNoteMessage(e.target.value)}
                  placeholder="Log technician dispatch, root cause, or student update..."
                  className="w-full rounded-lg bg-[#080D19] border border-slate-700 px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-blue-500"
                />
              </div>

              <button
                type="submit"
                disabled={saving}
                className="w-full py-2.5 px-4 rounded-lg bg-[#4F8CFF] hover:bg-[#3B7BFA] disabled:opacity-50 text-white text-xs font-semibold transition-colors shadow-lg shadow-[#4F8CFF]/20 whitespace-nowrap"
              >
                {saving ? 'Saving Update...' : 'Save Triage Update'}
              </button>
            </form>
          ) : (
            <form
              onSubmit={handleStudentAddNote}
              className="p-4 rounded-xl border border-slate-800 bg-[#111B2D]/80 space-y-3"
            >
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-300">
                  Add Follow-Up Detail
                </label>
                {feedback && (
                  <span className="text-xs text-emerald-400">{feedback}</span>
                )}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={noteMessage}
                  onChange={(e) => setNoteMessage(e.target.value)}
                  placeholder="Provide room access note or severity update..."
                  className="flex-1 rounded-lg bg-[#080D19] border border-slate-700 px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-blue-500"
                />
                <button
                  type="submit"
                  disabled={saving || !noteMessage.trim()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#4F8CFF] hover:bg-[#3B7BFA] disabled:opacity-50 text-xs font-medium text-white transition-colors whitespace-nowrap shrink-0"
                >
                  <Send className="w-3.5 h-3.5" />
                  Send
                </button>
              </div>
            </form>
          )}

          {/* Timeline */}
          <div>
            <h3 className="text-xs font-semibold text-slate-400 mb-3">
              Activity Timeline
            </h3>
            <div className="space-y-3">
              {[...complaint.notes].reverse().map((note) => (
                <div
                  key={note.id}
                  className="p-3 rounded-lg border border-slate-800/80 bg-[#111B2D]/60"
                >
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-400 mb-1">
                    <span className="font-medium text-slate-200">
                      {note.authorName} · {note.authorRole === 'admin' ? 'Operations' : 'Student'}
                    </span>
                    <span className="font-mono tabular-nums">
                      {formatDateTime(note.createdAt)}
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    {note.message}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
};
