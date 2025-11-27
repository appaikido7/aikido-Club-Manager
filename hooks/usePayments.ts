import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useQuery, useQueryClient } from '@tanstack/react-query';

export const usePayments = (
  userRole: 'admin' | 'teacher' | 'member' | 'guest',
  userId?: string
) => {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const pageSize = 20;

  const enabled = userRole !== 'guest';

  // Helper to get member ID if user is a member
  const getMemberId = async () => {
    if (userRole === 'member' && userId) {
      const { data } = await supabase.from('members').select('id').eq('user_id', userId).single();
      return data?.id || null;
    }
    return null;
  };

  // 1. Paginated Payments Query
  const {
    data: paymentsData,
    isLoading: paymentsLoading,
    refetch: refetchPayments
  } = useQuery({
    queryKey: ['payments', page, userRole, userId],
    queryFn: async () => {
      const memberId = await getMemberId();
      if (userRole === 'member' && !memberId) return { payments: [], count: 0 };

      let query = supabase
        .from('payments')
        .select('*', { count: 'exact' })
        .order('date', { ascending: false });

      if (memberId) {
        query = query.eq('member_id', memberId);
      }

      const from = (page - 1) * pageSize;
      const to = from + pageSize - 1;
      const { data, count, error } = await query.range(from, to);

      if (error) throw error;

      return {
        payments: (data || []).map((p) => ({
          id: p.id,
          memberId: p.member_id,
          amount: p.amount,
          date: p.date,
          type: p.type,
          status: p.status
        })),
        count: count || 0
      };
    },
    enabled,
    placeholderData: (previousData) => previousData
  });

  // 2. Overdue Payments Query
  const { data: overdueData } = useQuery({
    queryKey: ['payments', 'overdue', userRole, userId],
    queryFn: async () => {
      const memberId = await getMemberId();
      if (userRole === 'member' && !memberId) return [];

      let query = supabase.from('payments').select('*').eq('status', 'Pending');
      if (memberId) query = query.eq('member_id', memberId);

      const { data, error } = await query;
      if (error) throw error;

      return (data || []).map((p) => ({
        id: p.id,
        memberId: p.member_id,
        amount: p.amount,
        date: p.date,
        type: p.type,
        status: p.status
      }));
    },
    enabled
  });

  // 3. Revenue Query
  const { data: revenueData } = useQuery({
    queryKey: ['payments', 'revenue', userRole, userId],
    queryFn: async () => {
      const memberId = await getMemberId();
      if (userRole === 'member' && !memberId) return 0;

      let query = supabase.from('payments').select('amount').eq('status', 'Paid');
      if (memberId) query = query.eq('member_id', memberId);

      const { data, error } = await query;
      if (error) throw error;

      return (data || []).reduce((acc, curr) => acc + curr.amount, 0);
    },
    enabled
  });

  // Realtime Subscription
  useEffect(() => {
    if (!enabled) return;

    const channel = supabase
      .channel('payments_changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'payments' }, () => {
        queryClient.invalidateQueries({ queryKey: ['payments'] });
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [enabled, queryClient]);

  return {
    payments: paymentsData?.payments || [],
    loading: paymentsLoading,
    refreshPayments: refetchPayments,
    page,
    setPage,
    totalCount: paymentsData?.count || 0,
    totalRevenue: revenueData || 0,
    overduePayments: overdueData || []
  };
};
