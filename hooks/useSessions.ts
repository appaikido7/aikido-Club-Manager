import { useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Session } from '../types';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

export const useSessions = () => {
  const queryClient = useQueryClient();

  const {
    data: sessions = [],
    isLoading: loading,
    refetch
  } = useQuery({
    queryKey: ['sessions'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('sessions')
        .select('*')
        .order('date', { ascending: false });

      if (error) throw error;

      // Transform data to match Session interface (e.g. camelCase)
      return (data || []).map((s) => ({
        id: s.id,
        date: s.date,
        type: s.type,
        attendeeIds: s.attendee_ids || [],
        duration: s.duration,
        taughtTechniqueIds: s.taught_technique_ids || []
      }));
    }
  });

  const addSessionMutation = useMutation({
    mutationFn: async (session: Omit<Session, 'id'>) => {
      const { error } = await supabase.from('sessions').insert([
        {
          date: session.date,
          type: session.type,
          attendee_ids: session.attendeeIds,
          duration: session.duration,
          taught_technique_ids: session.taughtTechniqueIds
        }
      ]);

      if (error) throw error;
      return { success: true };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sessions'] });
    }
  });

  useEffect(() => {
    const channel = supabase
      .channel('sessions_changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'sessions' }, () => {
        queryClient.invalidateQueries({ queryKey: ['sessions'] });
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [queryClient]);

  return {
    sessions,
    loading,
    addSession: async (session: Omit<Session, 'id'>) => {
      try {
        await addSessionMutation.mutateAsync(session);
        return { success: true };
      } catch (error) {
        return { success: false, error };
      }
    },
    refreshSessions: refetch
  };
};
