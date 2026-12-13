import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import type { TablaClass } from '../types/database';

export function useStudentClasses(studentId: string | null) {
  const [classes, setClasses] = useState<TablaClass[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!studentId) {
      setLoading(false);
      return;
    }

    let active = true;
    const fetchClasses = async () => {
      const { data, error: queryError } = await supabase
        .from('classes')
        .select('*')
        .eq('student_id', studentId)
        .order('class_date');

      if (!active) return;
      if (queryError) setError(queryError.message);
      else setClasses((data ?? []) as TablaClass[]);
      setLoading(false);
    };

    fetchClasses();
    const channel = supabase.channel(`classes-${studentId}`)
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'classes',
        filter: `student_id=eq.${studentId}`,
      }, fetchClasses)
      .subscribe();

    return () => {
      active = false;
      void supabase.removeChannel(channel);
    };
  }, [studentId]);

  return { classes, loading, error };
}
