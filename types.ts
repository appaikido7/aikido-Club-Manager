import { Session as SupabaseSession } from '@supabase/supabase-js';

export type Grade = string; // Simplified to string to support custom child grades

export type Section = 'Adult' | 'Child';
export type Language = 'en' | 'fr' | 'ar';

export interface Member {
  id: string;
  name: string;
  email: string;
  grade: Grade;
  totalHours: number;
  lastAttendance: string | null;
  joinDate: string;
  avatar: string;
  status: 'Active' | 'Inactive';
  masteredTechniques: string[]; // IDs of mastered techniques
  assignedWeaponId?: string;
  section: Section; // New field
  userId?: string; // Link to Supabase Auth User
  role: 'admin' | 'member' | 'teacher';
}

export interface Session {
  id: string;
  date: string;
  type: string;
  attendeeIds: string[];
  duration: number; // in hours
  taughtTechniqueIds?: string[];
}

export interface Payment {
  id: string;
  memberId: string;
  amount: number;
  date: string;
  type: 'Monthly' | 'Insurance' | 'Seminar';
  status: 'Paid' | 'Pending';
}

export interface Settings {
  id?: number; // Supabase ID
  clubName: string;
  teacherName: string;
  hoursForGrade: number;
  sessionDuration: number;
  sessionTypes: string[];
  currency: string;
  darkMode: boolean;
  theme: 'default' | 'forest' | 'ocean' | 'volcano';
  language: Language; // New field
  defaultSessionTime: string;
}

export interface Technique {
  id: string;
  name: string;
  category: string;
  gradeRequirement?: string;
  description?: string;
  key_points?: string;
  common_errors?: string;
}

export interface InventoryItem {
  id: string;
  name: string;
  type: 'Jo' | 'Bokken' | 'Tanto' | 'Hakama' | 'Other';
  condition: 'New' | 'Good' | 'Worn' | 'Broken';
  assignedToMemberId?: string | null;
  purchaseDate?: string;
}

export interface AppState {
  members: Member[];
  sessions: Session[];
  payments: Payment[];
  settings: Settings;
  inventory: InventoryItem[];
  syllabus: Technique[];
  loading: boolean;
  session: SupabaseSession | null;
  userRole: 'admin' | 'member' | 'guest';
  currentUser: Member | undefined;
}

export interface AppContextType {
  state: AppState;
  addSession: (session: Omit<Session, 'id'>) => Promise<{ success: boolean; error?: unknown }>;
  updateSettings: (settings: Partial<Settings>) => Promise<void>;
  promoteMember: (memberId: string) => Promise<void>;
  addMember: (member: Omit<Member, 'id'>) => Promise<{ success: boolean; error?: unknown }>;
  updateMember: (id: string, updates: Partial<Member>) => Promise<void>;
  deleteMembers: (ids: string[]) => Promise<void>;
  toggleTechniqueMastery: (memberId: string, techniqueId: string) => Promise<void>;
  addInventoryItem: (
    item: Omit<InventoryItem, 'id'>
  ) => Promise<{ success: boolean; error?: unknown }>;
  updateInventoryItem: (id: string, updates: Partial<InventoryItem>) => Promise<void>;
  deleteInventoryItem: (id: string) => Promise<void>;
  // Pagination & Search
  membersPage: number;
  setMembersPage: (page: number) => void;
  membersTotal: number;
  setMembersSearch: (query: string) => void;

  // Payment Pagination & Stats
  paymentsPage: number;
  setPaymentsPage: (page: number) => void;
  paymentsTotal: number;
  paymentsRevenue: number;
  paymentsOverdue: Payment[];

  resetData: () => void;
  refreshData: () => Promise<void>;
  signOut: () => Promise<void>;
  t: (key: string) => string; // Translation function
  isAdmin: boolean;
}
