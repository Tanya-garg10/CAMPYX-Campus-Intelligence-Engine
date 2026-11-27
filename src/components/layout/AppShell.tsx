import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  ArrowLeftRight,
  BarChart3,
  Bell,
  Building2,
  ChevronDown,
  ClipboardList,
  FilePlus2,
  LayoutDashboard,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  ShieldAlert,
  UserCircle2,
  X,
} from 'lucide-react';
import { useCampyx } from '@/src/context/CampyxContext';
import { formatShortDate } from '@/src/components/ui/StatusIndicators';
import type { AppPage } from '@/src/types/campyx';

interface NavItem {
  page: AppPage;
  label: string;
  icon: React.ReactNode;
}

interface NavGroup {
  heading: string;
  items: NavItem[];
}

const PAGE_TITLES: Record<AppPage, string> = {
  landing: 'Overview',
  login: 'Demo Access',
  'student-dashboard': 'Student Dashboard',
  'report-issue': 'Report Campus Issue',
  'my-complaints': 'My Complaints',
  'admin-dashboard': 'Operations Command Center',
  'complaint-management': 'Complaint Queue',
  predictiq: 'PredictIQ Risk Analytics',
  departments: 'Department SLA',
  profile: 'Profile & AWS Readiness',
};

const SIDEBAR_STORAGE_KEY = 'campyx_sidebar_collapsed';

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    currentPage,
    navigate,
    currentUser,
    signOut,
    signInDemoRole,
    isLoading,
    errorMessage,
    clearError,
    campusHealth,
    complaints,
    riskAssessments,
    setSelectedComplaintId,
  } = useCampyx();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.localStorage.getItem(SIDEBAR_STORAGE_KEY) === 'true';
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);

  const searchRef = useRef<HTMLDivElement | null>(null);
  const notifRef = useRef<HTMLDivElement | null>(null);
  const profileRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(SIDEBAR_STORAGE_KEY, String(collapsed));
    }
  }, [collapsed]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (searchRef.current && !searchRef.current.contains(target)) {
        setSearchFocused(false);
      }
      if (notifRef.current && !notifRef.current.contains(target)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(target)) {
        setProfileMenuOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSearchFocused(false);
        setNotifOpen(false);
        setProfileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, []);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return complaints
      .filter(
        (c) =>
          c.ticketCode.toLowerCase().includes(q) ||
          c.title.toLowerCase().includes(q) ||
          c.building.toLowerCase().includes(q) ||
          c.category.toLowerCase().includes(q) ||
          c.location.toLowerCase().includes(q)
      )
      .slice(0, 6);
  }, [complaints, searchQuery]);

  const notifications = useMemo(() => {
    const criticalZones = riskAssessments
      .filter((r) => r.riskLevel === 'Critical' || r.riskLevel === 'High')
      .slice(0, 3)
      .map((zone) => ({
        id: `risk-${zone.zoneId}`,
        kind: 'risk' as const,
        title: `${zone.building} · ${zone.category}`,
        subtitle: `PredictIQ ${zone.riskLevel} Risk (${zone.riskScore}/100) · ${zone.unresolvedCount} open`,
        zoneId: zone.zoneId,
      }));

    const escalatedTickets = complaints
      .filter((c) => c.status === 'Escalated' || (c.status !== 'Resolved' && c.priority === 'Critical'))
      .slice(0, 4)
      .map((t) => ({
        id: `ticket-${t.id}`,
        kind: 'ticket' as const,
        title: `${t.ticketCode} · ${t.title}`,
        subtitle: `${t.building} · ${t.status} · ${formatShortDate(t.updatedAt)}`,
        complaintId: t.id,
      }));

    return [...criticalZones, ...escalatedTickets];
  }, [riskAssessments, complaints]);

  if (!currentUser) return <>{children}</>;

  const isAdmin = currentUser.role === 'admin';

  const navGroups: NavGroup[] = isAdmin
    ? [
        {
          heading: 'Operations',
          items: [
            {
              page: 'admin-dashboard',
              label: 'Command Center',
              icon: <LayoutDashboard className="w-4 h-4 shrink-0" />,
            },
            {
              page: 'complaint-management',
              label: 'Complaint Queue',
              icon: <ClipboardList className="w-4 h-4 shrink-0" />,
            },
            {
              page: 'report-issue',
              label: 'Log Field Issue',
              icon: <FilePlus2 className="w-4 h-4 shrink-0" />,
            },
          ],
        },
        {
          heading: 'Intelligence',
          items: [
            {
              page: 'predictiq',
              label: 'PredictIQ Analytics',
              icon: <Activity className="w-4 h-4 shrink-0" />,
            },
            {
              page: 'departments',
              label: 'Department SLA',
              icon: <Building2 className="w-4 h-4 shrink-0" />,
            },
          ],
        },
        {
          heading: 'Account',
          items: [
            {
              page: 'profile',
              label: 'Profile & AWS',
              icon: <UserCircle2 className="w-4 h-4 shrink-0" />,
            },
          ],
        },
      ]
    : [
        {
          heading: 'Student Workspace',
          items: [
            {
              page: 'student-dashboard',
              label: 'Student Dashboard',
              icon: <LayoutDashboard className="w-4 h-4 shrink-0" />,
            },
            {
              page: 'report-issue',
              label: 'Report Issue',
              icon: <FilePlus2 className="w-4 h-4 shrink-0" />,
            },
            {
              page: 'my-complaints',
              label: 'My Complaints',
              icon: <ClipboardList className="w-4 h-4 shrink-0" />,
            },
          ],
        },
        {
          heading: 'Campus Visibility',
          items: [
            {
              page: 'predictiq',
              label: 'Campus Risk Watch',
              icon: <Activity className="w-4 h-4 shrink-0" />,
            },
            {
              page: 'departments',
              label: 'Department SLA',
              icon: <BarChart3 className="w-4 h-4 shrink-0" />,
            },
          ],
        },
        {
          heading: 'Account',
          items: [
            {
              page: 'profile',
              label: 'Profile & AWS',
              icon: <UserCircle2 className="w-4 h-4 shrink-0" />,
            },
          ],
        },
      ];

  const handleNav = (page: AppPage) => {
    navigate(page);
    setMobileOpen(false);
  };

  const renderSidebarContent = (isCollapsed: boolean) => (
    <>
      <div
        className={`border-b border-slate-800/80 flex items-center ${
          isCollapsed ? 'justify-center px-3 py-5' : 'justify-between px-5 py-5'
        }`}
      >
        <button
          type="button"
          onClick={() => handleNav('landing')}
          title="CAMPYX Overview"
          className="text-left group focus:outline-none flex items-center gap-2.5 min-w-0"
        >
          <span className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#4F8CFF] to-[#9270FF] flex items-center justify-center text-white font-display text-sm font-bold shadow-lg shadow-[#4F8CFF]/20 shrink-0">
            C
          </span>
          {!isCollapsed && (
            <div className="min-w-0">
              <span className="block font-display text-base font-bold tracking-tight text-white group-hover:text-[#4F8CFF] transition-colors">
                CAMPYX
              </span>
              <span className="block text-[10px] text-slate-400 truncate">
                Campus Intelligence
              </span>
            </div>
          )}
        </button>

        {!isCollapsed && (
          <button
            type="button"
            onClick={() => setCollapsed(true)}
            className="hidden lg:inline-flex p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800/70 transition-colors"
            title="Collapse sidebar"
            aria-label="Collapse sidebar"
          >
            <PanelLeftClose className="w-4 h-4" />
          </button>
        )}
      </div>

      {isCollapsed && (
        <div className="hidden lg:flex justify-center pt-3">
          <button
            type="button"
            onClick={() => setCollapsed(false)}
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800/70 transition-colors"
            title="Expand sidebar"
            aria-label="Expand sidebar"
          >
            <PanelLeftOpen className="w-4 h-4" />
          </button>
        </div>
      )}

      <nav className="flex-1 px-3 py-5 space-y-6 overflow-y-auto" aria-label="Workspace navigation">
        {navGroups.map((group) => (
          <div key={group.heading} className="space-y-1.5">
            {!isCollapsed && (
              <p className="px-3 text-[11px] font-medium text-slate-500">
                {group.heading}
              </p>
            )}
            <div className="space-y-1">
              {group.items.map((item) => {
                const active = currentPage === item.page;
                return (
                  <button
                    key={item.page}
                    type="button"
                    onClick={() => handleNav(item.page)}
                    title={isCollapsed ? item.label : undefined}
                    aria-label={item.label}
                    className={`w-full flex items-center ${
                      isCollapsed ? 'justify-center px-2 py-2.5' : 'justify-between px-3.5 py-2.5'
                    } rounded-xl text-sm font-medium transition-all whitespace-nowrap ${
                      active
                        ? 'bg-gradient-to-r from-[#4F8CFF]/20 to-[#9270FF]/14 text-white border border-[#4F8CFF]/35 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.08)]'
                        : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/45 border border-transparent'
                    }`}
                  >
                    <span className="flex items-center gap-3 min-w-0">
                      <span className={active ? 'text-[#4F8CFF]' : 'text-slate-400'}>
                        {item.icon}
                      </span>
                      {!isCollapsed && <span className="truncate">{item.label}</span>}
                    </span>
                    {!isCollapsed &&
                      item.page === 'complaint-management' &&
                      campusHealth.openIssues > 0 && (
                        <span className="font-mono text-[11px] text-[#4F8CFF] tabular-nums">
                          {campusHealth.openIssues}
                        </span>
                      )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className={`border-t border-slate-800/80 bg-[#09101D] ${isCollapsed ? 'p-3' : 'p-4 space-y-3'}`}>
        <div className={`flex items-center ${isCollapsed ? 'justify-center' : 'gap-3'}`}>
          <img
            src={currentUser.avatarUrl}
            alt={currentUser.name}
            referrerPolicy="no-referrer"
            className="w-9 h-9 rounded-full object-cover border border-slate-700 shrink-0"
          />
          {!isCollapsed && (
            <div className="min-w-0">
              <p className="text-xs font-semibold text-slate-100 truncate">
                {currentUser.name}
              </p>
              <p className="text-[11px] text-slate-400 truncate">
                {isAdmin ? 'Operations Admin' : 'Student Portal'}
              </p>
            </div>
          )}
        </div>

        {!isCollapsed ? (
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                void signInDemoRole(isAdmin ? 'student' : 'admin');
              }}
              className="flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg border border-slate-800 bg-slate-900/70 text-[11px] font-medium text-[#4F8CFF] hover:text-white hover:border-[#4F8CFF]/45 transition-colors whitespace-nowrap"
              title={`Switch to ${isAdmin ? 'Student' : 'Admin'} demo perspective`}
            >
              <ArrowLeftRight className="w-3 h-3 shrink-0" />
              <span>{isAdmin ? 'Student' : 'Admin'}</span>
            </button>

            <button
              type="button"
              onClick={() => void signOut()}
              className="flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg border border-slate-800 bg-slate-900/70 text-[11px] font-medium text-slate-300 hover:text-white hover:bg-slate-800/80 transition-colors whitespace-nowrap"
            >
              <LogOut className="w-3 h-3 shrink-0" />
              <span>Sign Out</span>
            </button>
          </div>
        ) : (
          <div className="mt-3 flex flex-col items-center gap-2">
            <button
              type="button"
              onClick={() => void signInDemoRole(isAdmin ? 'student' : 'admin')}
              title={`Switch to ${isAdmin ? 'Student' : 'Admin'} view`}
              aria-label={`Switch to ${isAdmin ? 'Student' : 'Admin'} view`}
              className="p-2 rounded-lg border border-slate-800 bg-slate-900/70 text-[#4F8CFF] hover:text-white hover:border-[#4F8CFF]/45 transition-colors"
            >
              <ArrowLeftRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => void signOut()}
              title="Sign Out"
              aria-label="Sign Out"
              className="p-2 rounded-lg border border-slate-800 bg-slate-900/70 text-slate-300 hover:text-white transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-[#080D19] command-ambient-canvas text-slate-100 flex">
      {/* Desktop Collapsible Sidebar */}
      <aside
        className={`hidden lg:flex lg:flex-col lg:shrink-0 border-r border-slate-800/80 bg-[#0B1220]/95 backdrop-blur-md transition-[width] duration-200 ${
          collapsed ? 'lg:w-[76px]' : 'lg:w-64'
        }`}
      >
        {renderSidebarContent(collapsed)}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 w-72 bg-[#0B1220] border-r border-slate-800 flex flex-col h-full">
            <div className="flex items-center justify-end px-4 pt-3 lg:hidden">
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="p-2 rounded-lg text-slate-400 hover:text-white"
                aria-label="Close navigation menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {renderSidebarContent(false)}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 bg-[#080D19]/88 backdrop-blur-md border-b border-slate-800/80 px-4 sm:px-8 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-lg border border-slate-800 text-slate-300 hover:text-white"
              aria-label="Open menu"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="min-w-0 flex items-center gap-2 text-xs text-slate-400">
              <span className="hidden md:inline whitespace-nowrap">
                {isAdmin ? 'Operations Console' : 'Student Portal'}
              </span>
              <span className="hidden md:inline" aria-hidden="true">
                /
              </span>
              <span className="text-slate-100 font-semibold truncate">
                {PAGE_TITLES[currentPage]}
              </span>
            </div>
          </div>

          {/* Search + Notifications + Profile Controls */}
          <div className="flex items-center gap-3 shrink-0">
            {/* Global Search */}
            <div ref={searchRef} className="relative hidden sm:block w-56 md:w-64">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onFocus={() => setSearchFocused(true)}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setSearchFocused(true);
                }}
                placeholder="Search tickets, buildings..."
                aria-label="Global ticket search"
                className="w-full rounded-lg bg-[#111B2D] border border-slate-800 focus:border-[#4F8CFF] pl-8 pr-7 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none transition-colors"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                >
                  <X className="w-3 h-3" />
                </button>
              )}

              {searchFocused && searchQuery.trim().length > 0 && (
                <div className="absolute right-0 mt-2 w-80 rounded-xl border border-slate-800 bg-[#111B2D] shadow-2xl overflow-hidden z-50">
                  {searchResults.length === 0 ? (
                    <div className="px-4 py-4 text-xs text-slate-400 text-center">
                      No tickets matching "{searchQuery.trim()}"
                    </div>
                  ) : (
                    <div className="divide-y divide-slate-800/80 max-h-72 overflow-y-auto">
                      {searchResults.map((ticket) => (
                        <button
                          key={ticket.id}
                          type="button"
                          onClick={() => {
                            setSelectedComplaintId(ticket.id);
                            setSearchFocused(false);
                            setSearchQuery('');
                          }}
                          className="w-full text-left px-3.5 py-2.5 hover:bg-slate-800/60 transition-colors space-y-0.5"
                        >
                          <div className="flex items-center justify-between gap-2 text-[11px] text-slate-400 font-mono">
                            <span className="text-[#4F8CFF]">{ticket.ticketCode}</span>
                            <span>{ticket.status}</span>
                          </div>
                          <p className="text-xs font-medium text-slate-100 truncate">
                            {ticket.title}
                          </p>
                          <p className="text-[11px] text-slate-400 truncate">
                            {ticket.building} · {ticket.category}
                          </p>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Notifications Popover */}
            <div ref={notifRef} className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((v) => !v);
                  setProfileMenuOpen(false);
                }}
                aria-label="View campus alerts"
                className="relative p-2 rounded-lg border border-slate-800 bg-[#111B2D] text-slate-300 hover:text-white hover:border-slate-700 transition-colors"
              >
                <Bell className="w-4 h-4" />
                {notifications.length > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-[#4F8CFF] text-[10px] font-mono font-semibold text-white flex items-center justify-center tabular-nums">
                    {notifications.length}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-xl border border-slate-800 bg-[#111B2D] shadow-2xl overflow-hidden z-50">
                  <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between">
                    <span className="text-xs font-semibold text-white">
                      Active Campus Alerts
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setNotifOpen(false);
                        navigate('predictiq');
                      }}
                      className="text-[11px] font-medium text-[#4F8CFF] hover:text-blue-300"
                    >
                      Open PredictIQ
                    </button>
                  </div>
                  {notifications.length === 0 ? (
                    <div className="px-4 py-6 text-center text-xs text-slate-400">
                      No high-priority tickets or critical risk zones right now.
                    </div>
                  ) : (
                    <div className="divide-y divide-slate-800/80 max-h-80 overflow-y-auto">
                      {notifications.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            setNotifOpen(false);
                            if (item.kind === 'risk') {
                              navigate('predictiq');
                            } else {
                              setSelectedComplaintId(item.complaintId);
                            }
                          }}
                          className="w-full text-left px-4 py-3 hover:bg-slate-800/55 transition-colors flex items-start gap-2.5"
                        >
                          {item.kind === 'risk' ? (
                            <ShieldAlert className="w-4 h-4 text-rose-400 mt-0.5 shrink-0" />
                          ) : (
                            <ClipboardList className="w-4 h-4 text-amber-400 mt-0.5 shrink-0" />
                          )}
                          <div className="min-w-0">
                            <p className="text-xs font-medium text-slate-100 truncate">
                              {item.title}
                            </p>
                            <p className="text-[11px] text-slate-400 truncate mt-0.5">
                              {item.subtitle}
                            </p>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Profile Dropdown */}
            <div ref={profileRef} className="relative">
              <button
                type="button"
                onClick={() => {
                  setProfileMenuOpen((v) => !v);
                  setNotifOpen(false);
                }}
                className="flex items-center gap-2 px-2 py-1 rounded-lg border border-slate-800 bg-[#111B2D] hover:border-slate-700 transition-colors"
              >
                <img
                  src={currentUser.avatarUrl}
                  alt={currentUser.name}
                  referrerPolicy="no-referrer"
                  className="w-6 h-6 rounded-full object-cover"
                />
                <span className="hidden md:inline text-xs font-medium text-slate-200 max-w-[110px] truncate">
                  {currentUser.name}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              </button>

              {profileMenuOpen && (
                <div className="absolute right-0 mt-2 w-56 rounded-xl border border-slate-800 bg-[#111B2D] shadow-2xl overflow-hidden z-50 py-1">
                  <div className="px-3.5 py-2.5 border-b border-slate-800">
                    <p className="text-xs font-semibold text-white truncate">
                      {currentUser.name}
                    </p>
                    <p className="text-[11px] text-slate-400 truncate">
                      {isAdmin ? 'Operations Admin' : 'Student Portal'} · Local Demo
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setProfileMenuOpen(false);
                      navigate('profile');
                    }}
                    className="w-full text-left px-3.5 py-2 text-xs text-slate-200 hover:bg-slate-800/60 flex items-center gap-2"
                  >
                    <UserCircle2 className="w-3.5 h-3.5 text-slate-400" />
                    <span>Profile & AWS Readiness</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setProfileMenuOpen(false);
                      void signInDemoRole(isAdmin ? 'student' : 'admin');
                    }}
                    className="w-full text-left px-3.5 py-2 text-xs text-[#4F8CFF] hover:bg-slate-800/60 flex items-center gap-2"
                  >
                    <ArrowLeftRight className="w-3.5 h-3.5" />
                    <span>Switch to {isAdmin ? 'Student' : 'Admin'} Demo</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setProfileMenuOpen(false);
                      void signOut();
                    }}
                    className="w-full text-left px-3.5 py-2 text-xs text-rose-300 hover:bg-slate-800/60 flex items-center gap-2 border-t border-slate-800 mt-1 pt-2"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Sign Out</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {errorMessage && (
          <div className="mx-4 sm:mx-8 mt-4 p-3.5 rounded-lg border border-rose-500/40 bg-rose-950/40 text-rose-200 text-xs flex items-center justify-between gap-4">
            <span>{errorMessage}</span>
            <button
              type="button"
              onClick={clearError}
              className="text-rose-300 hover:text-white font-medium whitespace-nowrap"
            >
              Dismiss
            </button>
          </div>
        )}

        <main className="flex-1 px-4 sm:px-8 py-6 max-w-7xl w-full mx-auto">
          {isLoading ? (
            <div className="space-y-4">
              <div className="h-8 w-56 rounded-lg bg-slate-800/70 animate-pulse" />
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[1, 2, 3, 4].map((i) => (
                  <div
                    key={i}
                    className="h-28 rounded-xl border border-slate-800 bg-[#111B2D]/70 animate-pulse"
                  />
                ))}
              </div>
              <div className="h-72 rounded-xl border border-slate-800 bg-[#111B2D]/70 animate-pulse" />
            </div>
          ) : (
            children
          )}
        </main>
      </div>
    </div>
  );
};
