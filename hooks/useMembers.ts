import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Member } from '../types';
import { GRADES_ORDER, CHILD_GRADES } from '../constants';
import { Session } from '@supabase/supabase-js';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

export const useMembers = (session: Session | null) => {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');
  const pageSize = 20;

  const {
    data,
    isLoading: loading,
    refetch
  } = useQuery({
    queryKey: ['members', page, searchQuery],
    queryFn: async () => {
      if (!session) return { members: [], count: 0 };

      let query = supabase.from('members').select('*', { count: 'exact' });

      if (searchQuery) {
        query = query.ilike('name', `%${searchQuery}%`);
      }

      const from = (page - 1) * pageSize;
      const to = from + pageSize - 1;

      const { data, count, error } = await query.range(from, to).order('name');

      if (error) throw error;

      const members = (data || []).map((m) => ({
        id: m.id,
        name: m.name,
        email: m.email,
        grade: m.grade,
        totalHours: m.total_hours,
        lastAttendance: m.last_attendance,
        joinDate: m.join_date,
        avatar: m.avatar,
        status: m.status,
        masteredTechniques: m.mastered_techniques || [],
        section: m.section || 'Adult',
        assignedWeaponId: m.assigned_weapon_id,
        userId: m.user_id,
        role: m.role || 'member'
      }));

      return { members, count: count || 0 };
    },
    enabled: !!session,
    placeholderData: (previousData) => previousData
  });

  const members = data?.members || [];
  const totalCount = data?.count || 0;

  // Realtime Subscription
  useEffect(() => {
    if (!session) return;

    const channel = supabase
      .channel('members_changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'members' }, () => {
        queryClient.invalidateQueries({ queryKey: ['members'] });
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [session, queryClient]);

  const addMemberMutation = useMutation({
    mutationFn: async (member: Omit<Member, 'id'>) => {
      const { error } = await supabase.from('members').insert([
        {
          name: member.name,
          email: member.email,
          grade: member.grade,
          total_hours: member.totalHours,
          join_date: member.joinDate,
          avatar: member.avatar,
          status: member.status,
          section: member.section,
          mastered_techniques: member.masteredTechniques,
          role: member.role
        }
      ]);
      if (error) throw error;
      return { success: true };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['members'] });
    }
  });

  const updateMemberMutation = useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: Partial<Member> }) => {
      const dbUpdates: Record<string, unknown> = {};
      if (updates.name) dbUpdates.name = updates.name;
      if (updates.status) dbUpdates.status = updates.status;
      if (updates.totalHours !== undefined) dbUpdates.total_hours = updates.totalHours;
      if (updates.assignedWeaponId !== undefined)
        dbUpdates.assigned_weapon_id = updates.assignedWeaponId;

      const { error } = await supabase.from('members').update(dbUpdates).eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['members'] });
    }
  });

  const deleteMembersMutation = useMutation({
    mutationFn: async (ids: string[]) => {
      const { error } = await supabase.from('members').delete().in('id', ids);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['members'] });
    }
  });

  const promoteMemberMutation = useMutation({
    mutationFn: async (memberId: string) => {
      const member = members.find((m) => m.id === memberId);
      if (!member) return;
      const gradesList = member.section === 'Child' ? CHILD_GRADES : GRADES_ORDER;
      const currentIdx = gradesList.indexOf(member.grade);
      const nextGrade =
        currentIdx < gradesList.length - 1 ? gradesList[currentIdx + 1] : member.grade;

      const { error } = await supabase
        .from('members')
        .update({
          grade: nextGrade,
          total_hours: 0
        })
        .eq('id', memberId);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['members'] });
    }
  });

  const toggleTechniqueMasteryMutation = useMutation({
    mutationFn: async ({ memberId, techniqueId }: { memberId: string; techniqueId: string }) => {
      const member = members.find((m) => m.id === memberId);
      if (!member) return;
      const hasTech = member.masteredTechniques.includes(techniqueId);
      const newTechs = hasTech
        ? member.masteredTechniques.filter((id) => id !== techniqueId)
        : [...member.masteredTechniques, techniqueId];

      const { error } = await supabase
        .from('members')
        .update({ mastered_techniques: newTechs })
        .eq('id', memberId);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['members'] });
    }
  });

  return {
    members,
    loading,
    addMember: async (member: Omit<Member, 'id'>) => {
      try {
        await addMemberMutation.mutateAsync(member);
        return { success: true };
      } catch (error) {
        return { success: false, error };
      }
    },
    updateMember: (id: string, updates: Partial<Member>) =>
      updateMemberMutation.mutate({ id, updates }),
    deleteMembers: (ids: string[]) => deleteMembersMutation.mutate(ids),
    promoteMember: (id: string) => promoteMemberMutation.mutate(id),
    toggleTechniqueMastery: (memberId: string, techniqueId: string) =>
      toggleTechniqueMasteryMutation.mutate({ memberId, techniqueId }),
    refreshMembers: refetch,
    page,
    setPage,
    totalCount,
    setSearchQuery
  };
};
