import React, { useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Droplets,
  ImagePlus,
  Sparkles,
  Trash2,
  UploadCloud,
  Wifi,
  Wrench,
  Zap,
} from 'lucide-react';
import { useCampyx } from '@/src/context/CampyxContext';
import { campyxServices } from '@/src/services';
import { CAMPUS_BUILDINGS } from '@/src/services/local/seedData';
import type {
  ComplaintCategory,
  ComplaintPriority,
} from '@/src/types/campyx';

const SAMPLE_ATTACHMENTS = [
  {
    label: 'Library AP Sample',
    url: '/src/assets/images/campus_wifi_infrastructure_1795771807826.jpg',
  },
  {
    label: 'Water Dispenser Sample',
    url: '/src/assets/images/campus_water_maintenance_1795771808629.jpg',
  },
];

const CATEGORY_CARDS: Array<{
  value: ComplaintCategory;
  hint: string;
  icon: React.ReactNode;
}> = [
  { value: 'Wi-Fi', hint: 'AP offline, packet loss', icon: <Wifi className="w-4 h-4" /> },
  { value: 'Water', hint: 'Leaks, low pressure, chillers', icon: <Droplets className="w-4 h-4" /> },
  { value: 'Electricity', hint: 'Outages, breakers, HVAC', icon: <Zap className="w-4 h-4" /> },
  { value: 'Cleanliness', hint: 'Sanitation, waste, spills', icon: <Sparkles className="w-4 h-4" /> },
  { value: 'Maintenance', hint: 'Doors, seating, fixtures', icon: <Wrench className="w-4 h-4" /> },
];

const PRIORITY_CARDS: Array<{
  value: ComplaintPriority;
  hint: string;
  activeClass: string;
}> = [
  {
    value: 'Low',
    hint: 'Minor inconvenience',
    activeClass: 'border-slate-500 bg-slate-800/70 text-slate-100',
  },
  {
    value: 'Medium',
    hint: 'Impacts normal use',
    activeClass: 'border-[#4F8CFF] bg-[#4F8CFF]/15 text-white',
  },
  {
    value: 'High',
    hint: 'Disrupts classes or dorms',
    activeClass: 'border-amber-500/70 bg-amber-500/15 text-amber-200',
  },
  {
    value: 'Critical',
    hint: 'Safety or major outage',
    activeClass: 'border-rose-500/70 bg-rose-500/15 text-rose-200',
  },
];

export const ReportIssuePage: React.FC = () => {
  const { currentUser, createComplaint, navigate } = useCampyx();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<ComplaintCategory>('Wi-Fi');
  const [building, setBuilding] = useState<string>(
    currentUser?.primaryBuilding || CAMPUS_BUILDINGS[0]
  );
  const [location, setLocation] = useState('');
  const [priority, setPriority] = useState<ComplaintPriority>('Medium');
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [imageName, setImageName] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const [formError, setFormError] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submittedTicketCode, setSubmittedTicketCode] = useState<string | null>(null);

  if (!currentUser) return null;

  const processFile = async (file: File | undefined) => {
    setUploadError(null);
    if (!file) return;

    const validation = campyxServices.storage.validateImageFile(file);
    if (!validation.valid) {
      setUploadError(validation.error || 'Invalid image file.');
      return;
    }

    try {
      const uploaded = await campyxServices.storage.uploadComplaintAttachment(file);
      setImageUrl(uploaded.url);
      setImageName(uploaded.fileName);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Upload failed.');
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    await processFile(e.target.files?.[0]);
  };

  const handleDrop = async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    await processFile(e.dataTransfer.files?.[0]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (title.trim().length < 6) {
      setFormError('Please enter a descriptive issue title (at least 6 characters).');
      return;
    }
    if (location.trim().length < 3) {
      setFormError('Please specify the floor, wing, or room number.');
      return;
    }
    if (description.trim().length < 15) {
      setFormError('Please provide enough detail (at least 15 characters) for facilities triage.');
      return;
    }

    setSubmitting(true);
    try {
      const created = await createComplaint({
        title: title.trim(),
        description: description.trim(),
        category,
        building,
        location: location.trim(),
        priority,
        imageUrl,
        studentId: currentUser.id,
        studentName: currentUser.name,
      });
      setSubmittedTicketCode(created.ticketCode);
      setTitle('');
      setDescription('');
      setLocation('');
      setPriority('Medium');
      setImageUrl(null);
      setImageName(null);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to submit complaint.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-white tracking-tight">
          Report Campus Infrastructure Issue
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Every report feeds campus operations triage and updates PredictIQ building risk scoring
          immediately.
        </p>
      </div>

      {submittedTicketCode && (
        <div className="p-5 rounded-xl border border-emerald-500/35 bg-emerald-950/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-400 mt-0.5 shrink-0" />
            <div>
              <p className="text-sm font-semibold text-white">
                Complaint Logged Successfully · <span className="font-mono">{submittedTicketCode}</span>
              </p>
              <p className="mt-0.5 text-xs text-slate-300">
                Your ticket is persisted in demo storage and visible in your tracking queue.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() =>
                navigate(currentUser.role === 'admin' ? 'complaint-management' : 'my-complaints')
              }
              className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold text-white whitespace-nowrap"
            >
              Track Complaint
            </button>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="enterprise-card rounded-2xl p-6 sm:p-8 space-y-6">
        {formError && (
          <div className="p-3.5 rounded-lg border border-rose-500/40 bg-rose-950/40 text-rose-200 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{formError}</span>
          </div>
        )}

        {/* Interactive Category Selection Cards */}
        <div className="space-y-2.5">
          <span className="block text-xs font-medium text-slate-300">
            Select Infrastructure Category
          </span>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
            {CATEGORY_CARDS.map((card) => {
              const active = category === card.value;
              return (
                <button
                  key={card.value}
                  type="button"
                  onClick={() => setCategory(card.value)}
                  className={`text-left p-3.5 rounded-xl border transition-all space-y-1.5 ${
                    active
                      ? 'border-[#4F8CFF] bg-[#4F8CFF]/15 text-white shadow-[0_0_0_1px_rgba(79,140,255,0.25)]'
                      : 'border-slate-800 bg-[#0B1220]/75 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  <div className={active ? 'text-[#4F8CFF]' : 'text-slate-400'}>
                    {card.icon}
                  </div>
                  <p className="text-xs font-semibold">{card.value}</p>
                  <p className="text-[10px] text-slate-400 leading-snug">{card.hint}</p>
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label htmlFor="issue-title" className="block text-xs font-medium text-slate-300 mb-1.5">
            Issue Title
          </label>
          <input
            id="issue-title"
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., Ceiling AP offline in Central Library 3rd Floor Study Hall"
            className="w-full rounded-lg bg-[#080D19] border border-slate-700 px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-[#4F8CFF]"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="issue-building" className="block text-xs font-medium text-slate-300 mb-1.5">
              Campus Building
            </label>
            <select
              id="issue-building"
              value={building}
              onChange={(e) => setBuilding(e.target.value)}
              className="w-full rounded-lg bg-[#080D19] border border-slate-700 px-3 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-[#4F8CFF]"
            >
              {CAMPUS_BUILDINGS.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="issue-location" className="block text-xs font-medium text-slate-300 mb-1.5">
              Specific Location (Floor / Wing / Room)
            </label>
            <input
              id="issue-location"
              type="text"
              required
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g., 3rd Floor · Corridor B Water Dispenser"
              className="w-full rounded-lg bg-[#080D19] border border-slate-700 px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-[#4F8CFF]"
            />
          </div>
        </div>

        {/* Interactive Priority Selector */}
        <div className="space-y-2">
          <span className="block text-xs font-medium text-slate-300">
            Priority Severity
          </span>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {PRIORITY_CARDS.map((p) => {
              const active = priority === p.value;
              return (
                <button
                  key={p.value}
                  type="button"
                  onClick={() => setPriority(p.value)}
                  className={`text-left p-3 rounded-xl border transition-all ${
                    active
                      ? p.activeClass
                      : 'border-slate-800 bg-[#0B1220]/75 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  <p className="text-xs font-semibold">{p.value}</p>
                  <p className="text-[10px] opacity-80 mt-0.5">{p.hint}</p>
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label htmlFor="issue-description" className="block text-xs font-medium text-slate-300 mb-1.5">
            Detailed Description
          </label>
          <textarea
            id="issue-description"
            rows={4}
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe what failed, when it started, and how many students or rooms are affected..."
            className="w-full rounded-lg bg-[#080D19] border border-slate-700 px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-[#4F8CFF]"
          />
        </div>

        {/* Image Upload & Live Preview */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="text-xs font-medium text-slate-300">
              Photo Evidence (Optional · JPEG, PNG, WebP up to 2 MB)
            </label>
            <div className="flex items-center gap-3">
              {SAMPLE_ATTACHMENTS.map((sample) => (
                <button
                  key={sample.label}
                  type="button"
                  onClick={() => {
                    setImageUrl(sample.url);
                    setImageName(sample.label);
                    setUploadError(null);
                  }}
                  className="text-[11px] font-medium text-[#4F8CFF] hover:text-blue-300 underline underline-offset-2"
                >
                  Attach {sample.label}
                </button>
              ))}
            </div>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) => void handleFileChange(e)}
            className="hidden"
          />

          {uploadError && (
            <p className="text-xs text-rose-400">{uploadError}</p>
          )}

          {!imageUrl ? (
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => void handleDrop(e)}
            >
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className={`w-full py-8 px-4 rounded-xl border border-dashed flex flex-col items-center justify-center gap-2 text-center transition-colors ${
                  isDragging
                    ? 'border-[#4F8CFF] bg-[#4F8CFF]/10'
                    : 'border-slate-700 hover:border-[#4F8CFF] bg-[#0B1220]/60'
                }`}
              >
                <UploadCloud className="w-7 h-7 text-[#4F8CFF]" />
                <span className="text-sm font-medium text-slate-200">
                  Drag & drop or click to upload photo evidence
                </span>
                <span className="text-xs text-slate-400">
                  Local preview now · Ready for Amazon S3 pre-signed upload in production
                </span>
              </button>
            </div>
          ) : (
            <div className="rounded-xl border border-slate-800 bg-[#0B1220]/80 overflow-hidden">
              <div className="relative">
                <img
                  src={imageUrl}
                  alt="Complaint evidence preview"
                  referrerPolicy="no-referrer"
                  className="w-full h-56 object-cover"
                />
              </div>
              <div className="px-4 py-3 flex items-center justify-between gap-4 border-t border-slate-800">
                <div className="flex items-center gap-2 text-xs text-slate-300 min-w-0">
                  <ImagePlus className="w-4 h-4 text-[#4F8CFF] shrink-0" />
                  <span className="truncate">{imageName || 'Uploaded evidence preview'}</span>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="text-xs text-[#4F8CFF] hover:text-blue-300 font-medium"
                  >
                    Replace
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setImageUrl(null);
                      setImageName(null);
                      if (fileInputRef.current) fileInputRef.current.value = '';
                    }}
                    className="inline-flex items-center gap-1 text-xs text-rose-400 hover:text-rose-300 font-medium"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Remove
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="pt-2 flex flex-wrap items-center justify-between gap-4 border-t border-slate-800/80">
          <button
            type="button"
            onClick={() =>
              navigate(currentUser.role === 'admin' ? 'admin-dashboard' : 'student-dashboard')
            }
            className="px-4 py-2.5 rounded-lg border border-slate-700 text-xs font-medium text-slate-300 hover:text-white hover:bg-slate-800/60 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="px-6 py-2.5 rounded-lg bg-gradient-to-r from-[#4F8CFF] to-[#9270FF] hover:opacity-95 disabled:opacity-50 text-white text-sm font-semibold transition-all whitespace-nowrap"
          >
            {submitting ? 'Submitting Report...' : 'Submit Campus Issue'}
          </button>
        </div>
      </form>
    </div>
  );
};
