import { useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { InventoryItem } from '../types';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

export const useInventory = () => {
  const queryClient = useQueryClient();

  const {
    data: inventory = [],
    isLoading: loading,
    refetch
  } = useQuery({
    queryKey: ['inventory'],
    queryFn: async () => {
      const { data, error } = await supabase.from('inventory').select('*').order('name');

      if (error) throw error;

      return (data || []).map((i) => ({
        id: i.id,
        name: i.name,
        type: i.type,
        condition: i.condition,
        assignedToMemberId: i.assigned_to_member_id,
        purchaseDate: i.purchase_date
      }));
    }
  });

  const addInventoryItemMutation = useMutation({
    mutationFn: async (item: Omit<InventoryItem, 'id'>) => {
      const { error } = await supabase.from('inventory').insert([
        {
          name: item.name,
          type: item.type,
          condition: item.condition,
          assigned_to_member_id: item.assignedToMemberId,
          purchase_date: item.purchaseDate
        }
      ]);

      if (error) throw error;
      return { success: true };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['inventory'] });
    }
  });

  useEffect(() => {
    const channel = supabase
      .channel('inventory_changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'inventory' }, () => {
        queryClient.invalidateQueries({ queryKey: ['inventory'] });
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [queryClient]);

  return {
    inventory,
    loading,
    addInventoryItem: async (item: Omit<InventoryItem, 'id'>) => {
      try {
        await addInventoryItemMutation.mutateAsync(item);
        return { success: true };
      } catch (error) {
        return { success: false, error };
      }
    },
    deleteInventoryItem: async (id: string) => {
      try {
        const { error } = await supabase.from('inventory').delete().eq('id', id);
        if (error) throw error;
        queryClient.invalidateQueries({ queryKey: ['inventory'] });
        return { success: true };
      } catch (error) {
        return { success: false, error };
      }
    },
    refreshInventory: refetch
  };
};
