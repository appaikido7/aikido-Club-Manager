import React, { useState, useEffect } from 'react';
import {
  LayoutDashboard,
  Users,
  CalendarCheck,
  Award,
  CreditCard,
  Settings as SettingsIcon,
  Menu,
  Package,
  Moon,
  Sun,
  Calendar,
  Maximize2,
  Minimize2,
  PanelLeftClose,
  PanelLeftOpen,
  Monitor,
  LogOut,
  BookOpen
} from 'lucide-react';
import { StoreProvider, useStore } from './hooks/useStore';
import { Auth } from './components/Auth';
import { Language } from './types';

// Lazy Load Components
const Dashboard = React.lazy(() => import('./components/Dashboard'));
const Members = React.lazy(() => import('./components/Members'));
const Attendance = React.lazy(() => import('./components/Attendance'));
const Grading = React.lazy(() => import('./components/Grading'));
const Finance = React.lazy(() => import('./components/Finance'));
const SettingsView = React.lazy(() => import('./components/Settings'));
const Inventory = React.lazy(() => import('./components/Inventory'));
const Schedule = React.lazy(() => import('./components/Schedule'));
const Kiosk = React.lazy(() => import('./components/Kiosk'));
const MemberDashboard = React.lazy(() => import('./components/MemberDashboard'));
const Syllabus = React.lazy(() => import('./components/Syllabus'));

// --- Navigation Item Component ---
const NavItem = ({
  icon: Icon,
  label,
  active,
  onClick,
  collapsed
}: {
  icon: React.ElementType;
  label: string;
  active: boolean;
  onClick: () => void;
  collapsed: boolean;
}) => (
  <button
    onClick={onClick}
    title={collapsed ? label : undefined}
    className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-lg transition-all duration-200 group ${active
      ? 'bg-card shadow-sm border border-border text-primary'
      : 'text-muted-foreground hover:bg-muted hover:text-foreground'
      } ${collapsed ? 'justify-center' : ''}`}
  >
    <Icon
      size={20}
      className={`flex-shrink-0 ${active ? 'text-primary' : 'text-muted-foreground group-hover:text-foreground'}`}
    />
    {!collapsed && <span className="text-sm font-medium whitespace-nowrap">{label}</span>}
  </button>
);

// Loading Component
const LoadingSpinner = () => (
  <div className="flex items-center justify-center h-full">
    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
  </div>
);

// --- Main Layout Component ---
const Layout = () => {
  const { state, updateSettings, signOut, t } = useStore();
  const [activeTab, setActiveTab] = useState<
    | 'dashboard'
    | 'members'
    | 'schedule'
    | 'attendance'
    | 'grading'
    | 'finance'
    | 'inventory'
    | 'settings'
    | 'kiosk'
    | 'syllabus'
  >('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [isFullScreen, setIsFullScreen] = useState(false);

  // Apply Theme & Direction
  useEffect(() => {
    if (state.settings.darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }

    // RTL Handling for Arabic
    if (state.settings.language === 'ar') {
      document.documentElement.setAttribute('dir', 'rtl');
    } else {
      document.documentElement.setAttribute('dir', 'ltr');
    }
  }, [state.settings.darkMode, state.settings.language]);

  const toggleDarkMode = () => {
    updateSettings({ darkMode: !state.settings.darkMode });
  };

  const changeLanguage = (lang: Language) => {
    updateSettings({ language: lang });
  };

  const toggleFullScreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen();
      setIsFullScreen(true);
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
        setIsFullScreen(false);
      }
    }
  };

  // Auth Check
  if (!state.loading && !state.session) {
    return <Auth />;
  }

  // If Kiosk Mode is active, render simplified UI
  if (activeTab === 'kiosk') {
    return (
      <React.Suspense fallback={<LoadingSpinner />}>
        <Kiosk onExit={() => setActiveTab('dashboard')} />
      </React.Suspense>
    );
  }

  const renderContent = () => {
    if (state.loading) return <LoadingSpinner />;

    if (state.userRole === 'member') {
      return (
        <React.Suspense fallback={<LoadingSpinner />}>
          <MemberDashboard />
        </React.Suspense>
      );
    }

    return (
      <React.Suspense fallback={<LoadingSpinner />}>
        {(() => {
          switch (activeTab) {
            case 'dashboard':
              return <Dashboard />;
            case 'members':
              return <Members />;
            case 'schedule':
              return <Schedule />;
            case 'attendance':
              return <Attendance />;
            case 'grading':
              return <Grading />;
            case 'finance':
              return <Finance />;
            case 'inventory':
              return <Inventory />;
            case 'settings':
              return <SettingsView />;
            case 'syllabus':
              return <Syllabus />;
            default:
              return <Dashboard />;
          }
        })()}
      </React.Suspense>
    );
  };

  return (
    <div className="flex h-screen overflow-hidden bg-muted text-foreground transition-colors duration-300">
      {/* Mobile Sidebar Overlay */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 bg-slate-900/50 z-40 lg:hidden backdrop-blur-sm"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
        fixed lg:static inset-y-0 left-0 z-50 bg-background border-r border-border transform transition-all duration-300 ease-in-out flex flex-col
        ${mobileMenuOpen ? 'translate-x-0 w-64' : state.settings.language === 'ar' ? 'translate-x-full lg:translate-x-0' : '-translate-x-full lg:translate-x-0'}
        ${sidebarCollapsed ? 'lg:w-20' : 'lg:w-64'}
      `}
      >
        <div className="flex flex-col h-full p-4">
          {/* Logo */}
          <div
            className={`flex items-center space-x-3 px-2 py-4 mb-6 ${sidebarCollapsed ? 'justify-center' : ''} ${state.settings.language === 'ar' ? 'space-x-reverse' : ''}`}
          >
            <div className="w-9 h-9 bg-primary rounded-xl flex items-center justify-center text-primary-foreground font-bold shadow-lg flex-shrink-0">
              AM
            </div>
            {!sidebarCollapsed && (
              <div className="animate-in fade-in duration-200">
                <h1 className="text-sm font-bold text-foreground leading-tight">
                  AikidoManager
                </h1>
                <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">
                  Pro Edition
                </p>
              </div>
            )}
          </div>

          {/* Nav Links */}
          <nav className="flex-1 space-y-1.5 overflow-y-auto scrollbar-hide">
            {state.userRole === 'member' ? (
              <NavItem
                icon={LayoutDashboard}
                label={t('dashboard')}
                active={true}
                onClick={() => { }}
                collapsed={sidebarCollapsed}
              />
            ) : (
              <>
                <NavItem
                  icon={LayoutDashboard}
                  label={t('dashboard')}
                  active={activeTab === 'dashboard'}
                  onClick={() => {
                    setActiveTab('dashboard');
                    setMobileMenuOpen(false);
                  }}
                  collapsed={sidebarCollapsed}
                />
                <NavItem
                  icon={Calendar}
                  label={t('schedule')}
                  active={activeTab === 'schedule'}
                  onClick={() => {
                    setActiveTab('schedule');
                    setMobileMenuOpen(false);
                  }}
                  collapsed={sidebarCollapsed}
                />
                <NavItem
                  icon={Users}
                  label={t('members')}
                  active={activeTab === 'members'}
                  onClick={() => {
                    setActiveTab('members');
                    setMobileMenuOpen(false);
                  }}
                  collapsed={sidebarCollapsed}
                />
                <NavItem
                  icon={Package}
                  label={t('inventory')}
                  active={activeTab === 'inventory'}
                  onClick={() => {
                    setActiveTab('inventory');
                    setMobileMenuOpen(false);
                  }}
                  collapsed={sidebarCollapsed}
                />
                <NavItem
                  icon={CalendarCheck}
                  label={t('attendance')}
                  active={activeTab === 'attendance'}
                  onClick={() => {
                    setActiveTab('attendance');
                    setMobileMenuOpen(false);
                  }}
                  collapsed={sidebarCollapsed}
                />
                <NavItem
                  icon={Award}
                  label={t('grading')}
                  active={activeTab === 'grading'}
                  onClick={() => {
                    setActiveTab('grading');
                    setMobileMenuOpen(false);
                  }}
                  collapsed={sidebarCollapsed}
                />
                <NavItem
                  icon={BookOpen} // Import BookOpen from lucide-react
                  label="Syllabus" // Translation key needed later
                  active={activeTab === 'syllabus'}
                  onClick={() => {
                    setActiveTab('syllabus');
                    setMobileMenuOpen(false);
                  }}
                  collapsed={sidebarCollapsed}
                />
                {state.userRole === 'admin' && (
                  <NavItem
                    icon={CreditCard}
                    label={t('finance')}
                    active={activeTab === 'finance'}
                    onClick={() => {
                      setActiveTab('finance');
                      setMobileMenuOpen(false);
                    }}
                    collapsed={sidebarCollapsed}
                  />
                )}
              </>
            )}
          </nav>

          {/* Bottom Settings */}
          <div className="mt-auto pt-4 border-t border-border space-y-2">
            {state.userRole !== 'member' && (
              <>
                <NavItem
                  icon={Monitor}
                  label={t('kioskMode')}
                  active={activeTab === 'kiosk'}
                  onClick={() => {
                    setActiveTab('kiosk');
                    setMobileMenuOpen(false);
                  }}
                  collapsed={sidebarCollapsed}
                />
                {state.userRole === 'admin' && (
                  <NavItem
                    icon={SettingsIcon}
                    label={t('settings')}
                    active={activeTab === 'settings'}
                    onClick={() => {
                      setActiveTab('settings');
                      setMobileMenuOpen(false);
                    }}
                    collapsed={sidebarCollapsed}
                  />
                )}
              </>
            )}

            {!sidebarCollapsed && state.userRole !== 'member' && (
              <div className="px-3 py-3 bg-card border border-border rounded-lg transition-colors animate-in fade-in duration-300">
                <p className="text-xs font-medium text-foreground truncate">
                  {state.settings.clubName}
                </p>
                <p className="text-[10px] text-muted-foreground mt-0.5 truncate">
                  {state.settings.teacherName}
                </p>
              </div>
            )}

            <button
              onClick={signOut}
              className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-lg transition-all duration-200 text-muted-foreground hover:bg-destructive/10 hover:text-destructive ${sidebarCollapsed ? 'justify-center' : ''}`}
              title="Sign Out"
            >
              <LogOut size={20} className="flex-shrink-0" />
              {!sidebarCollapsed && (
                <span className="text-sm font-medium whitespace-nowrap">Sign Out</span>
              )}
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col h-full overflow-hidden relative">
        {/* Top Header Bar */}
        <header className="h-16 bg-background border-b border-border flex items-center justify-between px-4 lg:px-6">
          <div className="flex items-center">
            {/* Mobile Hamburger */}
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden text-muted-foreground hover:bg-muted p-2 rounded-lg mr-2"
            >
              <Menu size={20} />
            </button>

            {/* Desktop Collapse Toggle */}
            <button
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              className="hidden lg:flex text-muted-foreground hover:text-primary transition-colors"
            >
              {sidebarCollapsed ? (
                state.settings.language === 'ar' ? (
                  <PanelLeftClose size={20} />
                ) : (
                  <PanelLeftOpen size={20} />
                )
              ) : state.settings.language === 'ar' ? (
                <PanelLeftOpen size={20} />
              ) : (
                <PanelLeftClose size={20} />
              )}
            </button>
          </div>

          <div className="flex items-center space-x-2 rtl:space-x-reverse">
            {/* Language Selector */}
            <div className="flex items-center mr-2 rtl:ml-2 rtl:mr-0 border border-border rounded-lg overflow-hidden">
              {['fr', 'ar', 'en'].map((lang) => (
                <button
                  key={lang}
                  onClick={() => changeLanguage(lang as Language)}
                  className={`px-3 py-1.5 text-xs font-bold uppercase ${state.settings.language === lang ? 'bg-primary text-primary-foreground' : 'bg-card text-muted-foreground hover:bg-muted'}`}
                >
                  {lang}
                </button>
              ))}
            </div>

            <button
              onClick={toggleFullScreen}
              className="p-2 text-muted-foreground hover:bg-muted hover:text-primary rounded-lg transition-all"
              title="Full Screen"
            >
              {isFullScreen ? <Minimize2 size={20} /> : <Maximize2 size={20} />}
            </button>

            <button
              onClick={toggleDarkMode}
              className="p-2 text-muted-foreground hover:bg-muted hover:text-primary rounded-lg transition-all"
              title="Toggle Theme"
            >
              {state.settings.darkMode ? <Sun size={20} /> : <Moon size={20} />}
            </button>
          </div>
        </header>

        {/* Scrollable Content */}
        <main className="flex-1 overflow-y-auto p-4 lg:p-8 relative">
          <div className="max-w-7xl mx-auto h-full">{renderContent()}</div>
        </main>
      </div>
    </div>
  );
};

import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from './lib/queryClient';
import { Toaster } from 'sonner';
import * as Sentry from '@sentry/react';

const App = () => {
  return (
    <Sentry.ErrorBoundary fallback={<div className="p-4 text-red-500">An error has occurred.</div>}>
      <QueryClientProvider client={queryClient}>
        <StoreProvider>
          <Layout />
          <Toaster position="top-right" richColors />
        </StoreProvider>
      </QueryClientProvider>
    </Sentry.ErrorBoundary>
  );
};

export default App;
