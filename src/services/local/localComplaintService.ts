import type { IComplaintService } from '@/src/services/interfaces';
import {
  CURRENT_SCHEMA_VERSION,
  readJsonStorage,
  STORAGE_KEYS,
  writeJsonStorage,
} from '@/src/services/local/localStorageClient';
import { SEED_COMPLAINTS, SEED_DEPARTMENTS } from '@/src/services/local/seedData';
import type {
  Complaint,
  ComplaintFilterQuery,
  CreateComplaintInput,
  Department,
  UpdateComplaintInput,
} from '@/src/types/campyx';

function ensureInitializedComplaints(): Complaint[] {
  const version = readJsonStorage<string>(STORAGE_KEYS.SCHEMA_VERSION);
  const existing = readJsonStorage<Complaint[]>(STORAGE_KEYS.COMPLAINTS);

  if (!existing || !Array.isArray(existing) || existing.length === 0 || version !== CURRENT_SCHEMA_VERSION) {
    writeJsonStorage(STORAGE_KEYS.SCHEMA_VERSION, CURRENT_SCHEMA_VERSION);
    writeJsonStorage(STORAGE_KEYS.COMPLAINTS, SEED_COMPLAINTS);
    return [...SEED_COMPLAINTS];
  }
  return existing;
}

export class LocalStorageComplaintService implements IComplaintService {
  async listComplaints(filter?: ComplaintFilterQuery): Promise<Complaint[]> {
    const items = ensureInitializedComplaints();

    let result = [...items].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

    if (!filter) return result;

    if (filter.studentId) {
      result = result.filter((c) => c.studentId === filter.studentId);
    }

    if (filter.category && filter.category !== 'All') {
      result = result.filter((c) => c.category === filter.category);
    }

    if (filter.status && filter.status !== 'All') {
      result = result.filter((c) => c.status === filter.status);
    }

    if (filter.priority && filter.priority !== 'All') {
      result = result.filter((c) => c.priority === filter.priority);
    }

    if (filter.building && filter.building !== 'All') {
      result = result.filter((c) => c.building === filter.building);
    }

    if (filter.departmentId && filter.departmentId !== 'All') {
      if (filter.departmentId === 'Unassigned') {
        result = result.filter((c) => !c.assignedDepartmentId);
      } else {
        result = result.filter((c) => c.assignedDepartmentId === filter.departmentId);
      }
    }

    if (filter.search && filter.search.trim().length > 0) {
      const q = filter.search.trim().toLowerCase();
      result = result.filter(
        (c) =>
          c.title.toLowerCase().includes(q) ||
          c.description.toLowerCase().includes(q) ||
          c.ticketCode.toLowerCase().includes(q) ||
          c.building.toLowerCase().includes(q) ||
          c.location.toLowerCase().includes(q) ||
          c.studentName.toLowerCase().includes(q)
      );
    }

    return result;
  }

  async getComplaintById(id: string): Promise<Complaint | null> {
    const items = ensureInitializedComplaints();
    return items.find((c) => c.id === id) ?? null;
  }

  async createComplaint(input: CreateComplaintInput): Promise<Complaint> {
    const items = ensureInitializedComplaints();
    const now = new Date().toISOString();
    const maxSeq = items.reduce((max, item) => {
      const parsed = Number.parseInt(item.ticketCode.replace(/^CMP-/, ''), 10);
      return Number.isFinite(parsed) && parsed > max ? parsed : max;
    }, 2652);
    const nextSeq = maxSeq + 1;
    const uniqueSuffix = Math.random().toString(36).slice(2, 6);
    const id = `cmp-${Date.now()}-${uniqueSuffix}`;

    const newComplaint: Complaint = {
      id,
      ticketCode: `CMP-${nextSeq}`,
      title: input.title.trim(),
      description: input.description.trim(),
      category: input.category,
      building: input.building,
      location: input.location.trim(),
      priority: input.priority,
      status: 'Submitted',
      studentId: input.studentId,
      studentName: input.studentName,
      assignedDepartmentId: null,
      imageUrl: input.imageUrl,
      createdAt: now,
      updatedAt: now,
      resolvedAt: null,
      notes: [
        {
          id: `note-${Date.now()}-${uniqueSuffix}`,
          authorName: input.studentName,
          authorRole: 'student',
          message: 'Issue reported and logged in campus queue.',
          createdAt: now,
          statusSnapshot: 'Submitted',
        },
      ],
    };

    const next = [newComplaint, ...items];
    writeJsonStorage(STORAGE_KEYS.COMPLAINTS, next);
    return newComplaint;
  }

  async updateComplaint(id: string, input: UpdateComplaintInput): Promise<Complaint> {
    const items = ensureInitializedComplaints();
    const index = items.findIndex((c) => c.id === id);
    if (index === -1) {
      throw new Error(`Complaint ${id} not found.`);
    }

    const current = items[index];
    const now = new Date().toISOString();
    const nextStatus = input.status ?? current.status;
    const nextDept =
      input.assignedDepartmentId !== undefined
        ? input.assignedDepartmentId
        : current.assignedDepartmentId;
    const nextPriority = input.priority ?? current.priority;

    let resolvedAt = current.resolvedAt;
    if (nextStatus === 'Resolved' && !resolvedAt) {
      resolvedAt = now;
    } else if (nextStatus !== 'Resolved') {
      resolvedAt = null;
    }

    const notes = [...current.notes];
    if (input.noteMessage && input.noteMessage.trim()) {
      notes.push({
        id: `note-${Date.now()}`,
        authorName: input.actorName,
        authorRole: input.actorRole,
        message: input.noteMessage.trim(),
        createdAt: now,
        statusSnapshot: nextStatus,
      });
    } else if (nextStatus !== current.status || nextDept !== current.assignedDepartmentId) {
      const deptLabel = nextDept
        ? SEED_DEPARTMENTS.find((d) => d.id === nextDept)?.name ?? nextDept
        : 'Unassigned';
      notes.push({
        id: `note-${Date.now()}`,
        authorName: input.actorName,
        authorRole: input.actorRole,
        message: `Updated status to ${nextStatus} · Department: ${deptLabel}.`,
        createdAt: now,
        statusSnapshot: nextStatus,
      });
    }

    const updated: Complaint = {
      ...current,
      status: nextStatus,
      assignedDepartmentId: nextDept,
      priority: nextPriority,
      updatedAt: now,
      resolvedAt,
      notes,
    };

    const nextItems = [...items];
    nextItems[index] = updated;
    writeJsonStorage(STORAGE_KEYS.COMPLAINTS, nextItems);
    return updated;
  }

  async listDepartments(): Promise<Department[]> {
    return [...SEED_DEPARTMENTS];
  }

  async resetDemoDataset(): Promise<void> {
    writeJsonStorage(STORAGE_KEYS.SCHEMA_VERSION, CURRENT_SCHEMA_VERSION);
    writeJsonStorage(STORAGE_KEYS.COMPLAINTS, SEED_COMPLAINTS);
  }

  async exportSnapshotJson(): Promise<string> {
    const complaints = ensureInitializedComplaints();
    return JSON.stringify(
      {
        exportedAt: new Date().toISOString(),
        schemaVersion: CURRENT_SCHEMA_VERSION,
        source: 'CAMPYX Local Demo Persistence',
        complaints,
      },
      null,
      2
    );
  }
}
