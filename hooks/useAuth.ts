import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Session } from '@supabase/supabase-js';

export const useAuth = () => {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [userRole, setUserRole] = useState<'admin' | 'teacher' | 'member' | 'guest'>('guest');

  useEffect(() => {
    // Initial Session Check
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (session) checkUserRole(session.user.email);
      else setLoading(false);
    });

    // Auth State Listener
    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (session) checkUserRole(session.user.email);
      else {
        setUserRole('guest');
        setLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const checkUserRole = async (email?: string) => {
    if (!email) return;
    try {
      const { data } = await supabase
        .from('members')
        .select('role')
        .eq('email', email)
        .maybeSingle();

      if (data?.role) {
        setUserRole(data.role as 'admin' | 'teacher' | 'member');
      } else {
        // If user exists in Auth but not in Members table, they are a guest
        // You might want to auto-create a member record here or handle it in the UI
        setUserRole('guest');
      }
    } catch (error) {
      console.error('Error checking role:', error);
      setUserRole('guest');
    } finally {
      setLoading(false);
    }
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    setSession(null);
    setUserRole('guest');
  };

  return {
    session,
    loading,
    userRole,
    signOut
  };
};
