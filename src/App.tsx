import React from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { ShieldAlert } from 'lucide-react';
import { CampyxProvider, useCampyx } from '@/src/context/CampyxContext';
import { AppShell } from '@/src/components/layout/AppShell';
import { ComplaintDetailDrawer } from '@/src/components/ui/ComplaintDetailDrawer';
import { ToastContainer } from '@/src/components/ui/ToastBanner';
import { LandingPage } from '@/src/pages/LandingPage';
import { LoginPage } from '@/src/pages/LoginPage';
import { StudentDashboardPage } from '@/src/pages/StudentDashboardPage';
import { ReportIssuePage } from '@/src/pages/ReportIssuePage';
import { MyComplaintsPage } from '@/src/pages/MyComplaintsPage';
import { AdminDashboardPage } from '@/src/pages/AdminDashboardPage';
import { ComplaintManagementPage } from '@/src/pages/ComplaintManagementPage';
import { PredictIQPage } from '@/src/pages/PredictIQPage';
import { DepartmentsPage } from '@/src/pages/DepartmentsPage';
import { ProfilePage } from '@/src/pages/ProfilePage';

const AdminAccessNotice: React.FC = () => {
  const { navigate, signInDemoRole } = useCampyx();

  return (
    <div className="max-w-xl mx-auto mt-10 enterprise-card rounded-2xl p-8 text-center space-y-4">
      <ShieldAlert className="w-10 h-10 text-amber-400 mx-auto" />
      <h1 className="font-display text-xl font-bold text-white">
        Operations Admin Role Required
      </h1>
      <p className="text-sm text-slate-300 leading-relaxed">
        You are currently signed in with the Student Demo persona. Switch to the Campus Operations
        Admin demo role to access triage queues and executive operations controls.
      </p>
      <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
        <button
          type="button"
          onClick={() => navigate('student-dashboard')}
          className="px-4 py-2 rounded-lg border border-slate-700 hover:border-slate-500 text-xs font-semibold text-slate-200 transition-colors"
        >
          Back to Student Dashboard
        </button>
        <button
          type="button"
          onClick={() => void signInDemoRole('admin')}
          className="px-4 py-2 rounded-lg bg-[#4F8CFF] hover:bg-blue-500 text-xs font-semibold text-white transition-colors"
        >
          Switch to Admin Demo
        </button>
      </div>
    </div>
  );
};

const CampyxRouter: React.FC = () => {
  const { currentPage, currentUser, toasts, dismissToast } = useCampyx();

  if (currentPage === 'landing') {
    return (
      <>
        <LandingPage />
        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
      </>
    );
  }

  if (currentPage === 'login' || !currentUser) {
    return (
      <>
        <LoginPage />
        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
      </>
    );
  }

  const isAdmin = currentUser.role === 'admin';

  const renderWorkspacePage = () => {
    switch (currentPage) {
      case 'student-dashboard':
        return <StudentDashboardPage />;
      case 'report-issue':
        return <ReportIssuePage />;
      case 'my-complaints':
        return <MyComplaintsPage />;
      case 'admin-dashboard':
        return isAdmin ? <AdminDashboardPage /> : <AdminAccessNotice />;
      case 'complaint-management':
        return isAdmin ? <ComplaintManagementPage /> : <AdminAccessNotice />;
      case 'predictiq':
        return <PredictIQPage />;
      case 'departments':
        return <DepartmentsPage />;
      case 'profile':
        return <ProfilePage />;
      default:
        return isAdmin ? <AdminDashboardPage /> : <StudentDashboardPage />;
    }
  };

  return (
    <>
      <AppShell>
        <AnimatePresence mode="wait">
          <motion.div
            key={currentPage}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
          >
            {renderWorkspacePage()}
          </motion.div>
        </AnimatePresence>
      </AppShell>
      <ComplaintDetailDrawer />
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </>
  );
};

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <CampyxProvider>
        <CampyxRouter />
      </CampyxProvider>
    </MotionConfig>
  );
}
