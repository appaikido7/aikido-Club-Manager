import React, { createContext, useContext, useState, useEffect } from 'react';
import { AppState, AppContextType, Settings } from '../types';
import { supabase } from '../lib/supabase';
import { useAuth } from './useAuth';
import { useMembers } from './useMembers';
import { useSessions } from './useSessions';
import { usePayments } from './usePayments';
import { useInventory } from './useInventory';
import { useSyllabus } from './useSyllabus';
import { translations, Language, TranslationKey } from '../lib/i18n';

const AppContext = createContext<AppContextType | undefined>(undefined);

const LOCAL_PREFS_KEY = 'user-preferences';
const pickLocalPrefs = (prefs: Partial<Settings>) => {
  const allowed: Partial<Settings> = {};
  if (prefs.darkMode !== undefined) allowed.darkMode = prefs.darkMode;
  if (prefs.language) allowed.language = prefs.language;
  if (prefs.theme) allowed.theme = prefs.theme;
  return allowed;
};
const readLocalPrefs = (): Partial<Settings> => {
  try {
    const stored = localStorage.getItem(LOCAL_PREFS_KEY);
    if (!stored) return {};
    return pickLocalPrefs(JSON.parse(stored));
  } catch (err) {
    console.error('Error reading local preferences:', err);
    return {};
  }
};

const defaultSettings: Settings = {
  clubName: 'Aikido Club',
  teacherName: 'Sensei',
  hoursForGrade: 20,
  sessionDuration: 1.5,
  sessionTypes: ['Regular', 'Seminar', 'Private'],
  currency: 'USD',
  darkMode: false,
  theme: 'default',
  language: 'fr',
  defaultSessionTime: '18:30'
};

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // 1. Auth Hook
  const { session, userRole, loading: authLoading, signOut } = useAuth();

  // 2. Domain Hooks
  const {
    members,
    loading: membersLoading,
    addMember,
    updateMember,
    deleteMembers,
    promoteMember,
    toggleTechniqueMastery,
    page: membersPage,
    setPage: setMembersPage,
    totalCount: membersTotal,
    setSearchQuery: setMembersSearch
  } = useMembers(session);
  const { sessions, loading: sessionsLoading, addSession } = useSessions();
  const {
    payments,
    loading: paymentsLoading,
    page: paymentsPage,
    setPage: setPaymentsPage,
    totalCount: paymentsTotal,
    totalRevenue: paymentsRevenue,
    overduePayments: paymentsOverdue
  } = usePayments(userRole, session?.user.id);
  const {
    inventory,
    loading: inventoryLoading,
    addInventoryItem,
    deleteInventoryItem
  } = useInventory();
  const { syllabus, loading: syllabusLoading } = useSyllabus();

  // 3. Local State for Settings (Singleton)
  const [settings, setSettings] = useState<Settings>(defaultSettings);
  const [settingsLoading, setSettingsLoading] = useState(true);

  // Load local preferences for non-admins (theme/language/dark mode)
  useEffect(() => {
    if (userRole === 'admin') return;
    const localPrefs = readLocalPrefs();
    if (Object.keys(localPrefs).length > 0) {
      setSettings((prev) => ({ ...prev, ...localPrefs }));
    }
  }, [userRole]);

  // Fetch Settings
  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const { data, error } = await supabase.from('settings').select('*').single();
        if (error && error.code !== 'PGRST116') throw error; // Ignore not found error

        if (data) {
          const baseSettings: Settings = {
            clubName: data.club_name,
            teacherName: data.teacher_name,
            hoursForGrade: data.hours_for_grade,
            sessionDuration: data.session_duration,
            sessionTypes: data.session_types,
            currency: data.currency,
            darkMode: data.dark_mode,
            theme: data.theme || 'default',
            language: data.language,
            defaultSessionTime: data.default_session_time || '18:30'
          };
          const merged =
            userRole === 'admin' ? baseSettings : { ...baseSettings, ...readLocalPrefs() };
          setSettings(merged);
        }
      } catch (error) {
        console.error('Error fetching settings:', error);
      } finally {
        setSettingsLoading(false);
      }
    };

    fetchSettings();
  }, [userRole]);

  // Sync Dark Mode & Theme
  useEffect(() => {
    const root = document.documentElement;

    // Dark Mode
    if (settings.darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }

    // Theme
    root.classList.remove('theme-forest', 'theme-ocean', 'theme-volcano');
    if (settings.theme && settings.theme !== 'default') {
      root.classList.add(`theme-${settings.theme}`);
    }
  }, [settings.darkMode, settings.theme]);

  const updateSettings = async (newSettings: Partial<Settings>) => {
    // Non-admins: treat as local preference only (avoid RLS write failures)
    if (userRole !== 'admin') {
      const localPrefs = pickLocalPrefs(newSettings);
      if (Object.keys(localPrefs).length === 0) return;
      setSettings((prev) => ({ ...prev, ...localPrefs }));
      try {
        const existing = localStorage.getItem(LOCAL_PREFS_KEY);
        const parsed = existing ? JSON.parse(existing) : {};
        localStorage.setItem(LOCAL_PREFS_KEY, JSON.stringify({ ...parsed, ...localPrefs }));
      } catch (err) {
        console.error('Error saving local preferences:', err);
      }
      return;
    }

    try {
      const { error } = await supabase
        .from('settings')
        .update({
          club_name: newSettings.clubName,
          teacher_name: newSettings.teacherName,
          hours_for_grade: newSettings.hoursForGrade,
          session_duration: newSettings.sessionDuration,
          session_types: newSettings.sessionTypes,
          currency: newSettings.currency,
          dark_mode: newSettings.darkMode,
          theme: newSettings.theme,
          language: newSettings.language,
          default_session_time: newSettings.defaultSessionTime
        })
        .eq('id', 1); // Assuming singleton row with id 1

      if (error) throw error;

      setSettings((prev) => ({ ...prev, ...newSettings }));
    } catch (error) {
      console.error('Error updating settings:', error);
    }
  };

  // Translations
  const t = (key: string) => {
    const lang = (settings.language as Language) || 'fr';
    const dict = translations[lang] || translations['fr'];
    return dict[key as TranslationKey] || key;
  };

  const state: AppState = {
    members,
    sessions,
    payments,
    settings,
    inventory,
    syllabus,
    loading:
      authLoading ||
      membersLoading ||
      sessionsLoading ||
      paymentsLoading ||
      inventoryLoading ||
      settingsLoading ||
      syllabusLoading,
    session,
    userRole,
    currentUser: members.find((m) => m.userId === session?.user.id)
  };

  return (
    <AppContext.Provider
      value={{
        state,
        addSession,
        updateSettings,
        promoteMember,
        addMember,
        updateMember,
        deleteMembers,
        toggleTechniqueMastery,
        addInventoryItem,
        deleteInventoryItem,
        t,
        signOut,
        membersPage,
        setMembersPage,
        membersTotal,
        setMembersSearch,
        paymentsPage,
        setPaymentsPage,
        paymentsTotal,
        paymentsRevenue,
        paymentsOverdue,
        isAdmin: userRole === 'admin',
        isCoach: userRole === 'teacher'
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useStore = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useStore must be used within a StoreProvider');
  }
  return context;
};
