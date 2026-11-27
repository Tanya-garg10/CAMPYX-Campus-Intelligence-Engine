import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { campyxServices } from '@/src/services';
import type { ToastItem } from '@/src/components/ui/ToastBanner';
import type {
  AppPage,
  CampusHealthMetrics,
  Complaint,
  CreateComplaintInput,
  Department,
  DepartmentPerformanceMetric,
  PredictIQRiskAssessment,
  ServiceReadinessStatus,
  UpdateComplaintInput,
  UserProfile,
  UserRole,
  WeeklyTrendPoint,
} from '@/src/types/campyx';

interface CampyxContextValue {
  currentPage: AppPage;
  navigate: (page: AppPage) => void;
  currentUser: UserProfile | null;
  isLoading: boolean;
  errorMessage: string | null;
  clearError: () => void;
  toasts: ToastItem[];
  showToast: (message: string, tone?: ToastItem['tone']) => void;
  dismissToast: (id: string) => void;
  complaints: Complaint[];
  departments: Department[];
  campusHealth: CampusHealthMetrics;
  riskAssessments: PredictIQRiskAssessment[];
  weeklyTrends: WeeklyTrendPoint[];
  departmentPerformance: DepartmentPerformanceMetric[];
  readinessStatus: ServiceReadinessStatus;
  selectedComplaintId: string | null;
  setSelectedComplaintId: (id: string | null) => void;
  signInDemoRole: (
    role: UserRole,
    customOverrides?: Partial<Pick<UserProfile, 'name' | 'email' | 'primaryBuilding'>>
  ) => Promise<void>;
  signOut: () => Promise<void>;
  updateUserProfile: (
    updates: Partial<Pick<UserProfile, 'name' | 'primaryBuilding' | 'departmentOrProgram' | 'notificationsEnabled' | 'digestFrequency'>>
  ) => Promise<void>;
  createComplaint: (input: CreateComplaintInput) => Promise<Complaint>;
  updateComplaint: (id: string, input: UpdateComplaintInput) => Promise<Complaint>;
  resetDemoDataset: () => Promise<void>;
  refreshAll: () => Promise<void>;
}

const VALID_PAGES: AppPage[] = [
  'landing',
  'login',
  'student-dashboard',
  'report-issue',
  'my-complaints',
  'admin-dashboard',
  'complaint-management',
  'predictiq',
  'departments',
  'profile',
];

function getInitialPageFromHash(): AppPage {
  if (typeof window === 'undefined') return 'landing';
  const raw = window.location.hash.replace(/^#\/?/, '').trim() as AppPage;
  return VALID_PAGES.includes(raw) ? raw : 'landing';
}

const CampyxContext = createContext<CampyxContextValue | null>(null);

export const CampyxProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentPage, setCurrentPage] = useState<AppPage>(getInitialPageFromHash);
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [selectedComplaintId, setSelectedComplaintId] = useState<string | null>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const toastTimersRef = useRef<Map<string, number>>(new Map());

  const readinessStatus = useMemo(() => campyxServices.getReadinessStatus(), []);

  const dismissToast = useCallback((id: string) => {
    const timer = toastTimersRef.current.get(id);
    if (timer) {
      window.clearTimeout(timer);
      toastTimersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (message: string, tone: ToastItem['tone'] = 'success') => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-3), { id, message, tone }]);
      const timer = window.setTimeout(() => {
        toastTimersRef.current.delete(id);
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4200);
      toastTimersRef.current.set(id, timer);
    },
    []
  );

  useEffect(() => {
    const timers = toastTimersRef.current;
    return () => {
      timers.forEach((timer) => window.clearTimeout(timer));
      timers.clear();
    };
  }, []);

  const refreshAll = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const [user, list, depts] = await Promise.all([
        campyxServices.auth.getCurrentUser(),
        campyxServices.complaints.listComplaints(),
        campyxServices.complaints.listDepartments(),
      ]);
      setCurrentUser(user);
      setComplaints(list);
      setDepartments(depts);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Unable to load campus records from local storage.'
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshAll();
  }, [refreshAll]);

  useEffect(() => {
    const onHashChange = () => {
      const hashPage = getInitialPageFromHash();
      setCurrentPage(hashPage);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = useCallback((page: AppPage) => {
    setCurrentPage(page);
    if (typeof window !== 'undefined') {
      const nextHash = page === 'landing' ? '' : `#/${page}`;
      if (window.location.hash !== nextHash) {
        window.history.pushState(null, '', nextHash || window.location.pathname);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  useEffect(() => {
    if (isLoading) return;
    if (!currentUser && currentPage !== 'landing' && currentPage !== 'login') {
      navigate('login');
    }
  }, [currentUser, currentPage, isLoading, navigate]);

  const signInDemoRole = useCallback(
    async (
      role: UserRole,
      customOverrides?: Partial<Pick<UserProfile, 'name' | 'email' | 'primaryBuilding'>>
    ) => {
      setErrorMessage(null);
      try {
        const user = await campyxServices.auth.signInDemoRole(role, customOverrides);
        setCurrentUser(user);
        navigate(role === 'admin' ? 'admin-dashboard' : 'student-dashboard');
        showToast(
          `Signed in as ${user.name} (${role === 'admin' ? 'Operations Admin' : 'Student Portal'}).`,
          'info'
        );
      } catch (err) {
        setErrorMessage(err instanceof Error ? err.message : 'Sign-in failed.');
      }
    },
    [navigate, showToast]
  );

  const signOut = useCallback(async () => {
    await campyxServices.auth.signOut();
    setCurrentUser(null);
    setSelectedComplaintId(null);
    navigate('landing');
    showToast('Signed out of demo workspace.', 'info');
  }, [navigate, showToast]);

  const updateUserProfile = useCallback(
    async (
      updates: Partial<
        Pick<
          UserProfile,
          'name' | 'primaryBuilding' | 'departmentOrProgram' | 'notificationsEnabled' | 'digestFrequency'
        >
      >
    ) => {
      setErrorMessage(null);
      try {
        const updated = await campyxServices.auth.updateProfile(updates);
        setCurrentUser(updated);
        showToast('Workspace profile preferences saved.');
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Could not update profile.';
        setErrorMessage(msg);
        showToast(msg, 'error');
        throw err;
      }
    },
    [showToast]
  );

  const createComplaint = useCallback(
    async (input: CreateComplaintInput) => {
      setErrorMessage(null);
      try {
        const created = await campyxServices.complaints.createComplaint(input);
        const updatedList = await campyxServices.complaints.listComplaints();
        setComplaints(updatedList);
        showToast(`Ticket ${created.ticketCode} submitted & indexed in PredictIQ.`);
        return created;
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Could not submit complaint.';
        setErrorMessage(msg);
        showToast(msg, 'error');
        throw err;
      }
    },
    [showToast]
  );

  const updateComplaint = useCallback(
    async (id: string, input: UpdateComplaintInput) => {
      setErrorMessage(null);
      try {
        const updated = await campyxServices.complaints.updateComplaint(id, input);
        const updatedList = await campyxServices.complaints.listComplaints();
        setComplaints(updatedList);
        showToast(`Updated ${updated.ticketCode} (${updated.status}).`);
        return updated;
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Could not update complaint.';
        setErrorMessage(msg);
        showToast(msg, 'error');
        throw err;
      }
    },
    [showToast]
  );

  const resetDemoDataset = useCallback(async () => {
    setIsLoading(true);
    try {
      await campyxServices.complaints.resetDemoDataset();
      const updatedList = await campyxServices.complaints.listComplaints();
      setComplaints(updatedList);
      setSelectedComplaintId(null);
      showToast('Restored original 8-week seeded campus dataset.', 'info');
    } finally {
      setIsLoading(false);
    }
  }, [showToast]);

  const campusHealth = useMemo(
    () => campyxServices.analytics.computeCampusHealth(complaints, departments),
    [complaints, departments]
  );

  const riskAssessments = useMemo(
    () => campyxServices.analytics.computePredictIQRiskAssessments(complaints),
    [complaints]
  );

  const weeklyTrends = useMemo(
    () => campyxServices.analytics.computeWeeklyTrends(complaints),
    [complaints]
  );

  const departmentPerformance = useMemo(
    () => campyxServices.analytics.computeDepartmentPerformance(complaints, departments),
    [complaints, departments]
  );

  const value: CampyxContextValue = {
    currentPage,
    navigate,
    currentUser,
    isLoading,
    errorMessage,
    clearError: () => setErrorMessage(null),
    toasts,
    showToast,
    dismissToast,
    complaints,
    departments,
    campusHealth,
    riskAssessments,
    weeklyTrends,
    departmentPerformance,
    readinessStatus,
    selectedComplaintId,
    setSelectedComplaintId,
    signInDemoRole,
    signOut,
    updateUserProfile,
    createComplaint,
    updateComplaint,
    resetDemoDataset,
    refreshAll,
  };

  return <CampyxContext.Provider value={value}>{children}</CampyxContext.Provider>;
};

export function useCampyx(): CampyxContextValue {
  const ctx = useContext(CampyxContext);
  if (!ctx) {
    throw new Error('useCampyx must be used within CampyxProvider');
  }
  return ctx;
}
