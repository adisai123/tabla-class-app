import { supabase } from '../lib/supabase';
import type { Student, StudentSummary, BillingType } from '../types/database';

export interface StudentInput {
  name: string;
  phone?: string;
  email?: string;
  billing_type: BillingType;
  fee_rate: number;
}

export async function getStudents(): Promise<Student[]> {
  const { data, error } = await supabase
    .from('students')
    .select('*')
    .eq('is_active', true)
    .order('name');
  if (error) throw error;
  return (data ?? []) as Student[];
}

export async function addStudent(input: StudentInput) {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Please sign in again.');

  const { data, error } = await supabase
    .from('students')
    .insert({
      ...input,
      teacher_id: user.id,
      phone: input.phone || null,
      email: input.email || null,
    })
    .select()
    .single();

  if (error) throw error;
  return data as Student;
}

export async function updateStudent(id: string, input: Partial<StudentInput>) {
  const { data, error } = await supabase
    .from('students')
    .update(input)
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data as Student;
}

export async function deactivateStudent(id: string) {
  const { error } = await supabase.from('students').update({ is_active: false }).eq('id', id);
  if (error) throw error;
}

export async function getStudentSummary(): Promise<StudentSummary[]> {
  const { data, error } = await supabase.from('student_summary').select('*').order('name');
  if (error) throw error;
  return (data ?? []) as StudentSummary[];
}
