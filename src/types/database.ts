export type Role = 'teacher' | 'student';
export type BillingType = 'per_class' | 'monthly';
export type ClassStatus = 'scheduled' | 'completed' | 'cancelled';
export type PaymentMode = 'UPI' | 'CASH' | 'BANK_TRANSFER' | 'ONLINE';

export interface Student {
  id: string;
  teacher_id: string;
  user_id: string | null;
  name: string;
  phone: string | null;
  email: string | null;
  billing_type: BillingType;
  fee_rate: number;
  is_active: boolean;
  created_at: string;
}

export interface TablaClass {
  id: string;
  student_id: string;
  teacher_id: string;
  class_date: string;
  duration_minutes: number;
  status: ClassStatus;
  notes: string | null;
}

export interface StudentSummary {
  student_id: string;
  name: string;
  phone: string | null;
  billing_type: BillingType;
  fee_rate: number;
  classes_done: number;
  future_classes: number;
  total_billed: number;
  total_paid: number;
  pending_fee: number;
}
