import { supabase } from '../lib/supabase';
import { Technique } from '../types';
import { useQuery } from '@tanstack/react-query';

export const useSyllabus = () => {
  const {
    data: syllabus = [],
    isLoading: loading,
    refetch
  } = useQuery<Technique[]>({
    queryKey: ['syllabus'],
    queryFn: async () => {
      // Fetch syllabus with linked techniques and grades
      const { data, error } = await supabase
        .from('syllabus')
        .select('*, technique:techniques(*), grade:grades(*)');

      if (error) throw error;

      // Map to Technique interface
      return (data || []).map((item: any) => ({
        id: item.technique.id,
        name: item.technique.name,
        category: item.technique.category,
        description: item.technique.description,
        key_points: item.technique.key_points,
        common_errors: item.technique.common_errors,
        gradeRequirement: item.grade?.name // Map grade name to gradeRequirement
      }));
    },
    staleTime: 1000 * 60 * 60 // 1 hour
  });

  return {
    syllabus,
    loading,
    refreshSyllabus: refetch
  };
};
