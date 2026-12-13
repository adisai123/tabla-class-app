import { supabase } from '../lib/supabase';
import type { PaymentMode } from '../types/database';

export async function recordManualPayment(input: {
  studentId: string;
  amount: number;
  paymentMode: Exclude<PaymentMode, 'ONLINE'>;
  remarks?: string;
  transactionReference?: string;
}) {
  if (!Number.isFinite(input.amount) || input.amount <= 0) {
    throw new Error('Enter a payment amount greater than zero.');
  }

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Please sign in again.');

  const { data, error } = await supabase.from('payments').insert({
    student_id: input.studentId,
    teacher_id: user.id,
    amount: input.amount,
    payment_mode: input.paymentMode,
    payment_status: 'completed',
    remarks: input.remarks || null,
    transaction_reference: input.transactionReference || null,
  }).select().single();

  if (error) throw error;
  return data;
}

export async function getStudentPayments(studentId: string) {
  const { data, error } = await supabase
    .from('payments')
    .select('*')
    .eq('student_id', studentId)
    .order('payment_date', { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function getTeacherPayments() {
  const { data, error } = await supabase
    .from('payments')
    .select('*, students(name)')
    .order('payment_date', { ascending: false });
  if (error) throw error;
  return data ?? [];
}
