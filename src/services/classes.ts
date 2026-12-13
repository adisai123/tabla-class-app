import { supabase } from '../lib/supabase';
import type { TablaClass, ClassStatus } from '../types/database';

export async function scheduleClass(studentId: string, classDate: string, durationMinutes = 60, notes?: string) {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Please sign in again.');

  const { data, error } = await supabase.from('classes').insert({
    student_id: studentId,
    teacher_id: user.id,
    class_date: classDate,
    duration_minutes: durationMinutes,
    notes: notes || null,
    status: 'scheduled',
  }).select().single();

  if (error) throw error;
  return data as TablaClass;
}

export async function updateClass(id: string, changes: { class_date?: string; status?: ClassStatus; notes?: string }) {
  const { data, error } = await supabase
    .from('classes')
    .update({ ...changes, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data as TablaClass;
}

export async function getUpcomingClasses() {
  const { data, error } = await supabase
    .from('classes')
    .select('*, students(name)')
    .eq('status', 'scheduled')
    .gte('class_date', new Date().toISOString())
    .order('class_date');
  if (error) throw error;
  return data ?? [];
}

export async function getMyClasses(studentId: string) {
  const { data, error } = await supabase
    .from('classes')
    .select('*')
    .eq('student_id', studentId)
    .order('class_date');
  if (error) throw error;
  return (data ?? []) as TablaClass[];
}
