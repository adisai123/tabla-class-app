import { useEffect, useState } from 'react';
import { Alert, Text, View } from 'react-native';
import { Screen } from '../../src/components/Screen';
import { supabase } from '../../src/lib/supabase';

export default function StudentPayments() {
  const [summary, setSummary] = useState<any>(null);
  const [payments, setPayments] = useState<any[]>([]);
  useEffect(() => {
    const load = async () => {
      const { data: student, error: studentError } = await supabase.from('students').select('id').single();
      if (studentError || !student) { Alert.alert('Error', studentError?.message ?? 'Student not found'); return; }
      const [s, p] = await Promise.all([
        supabase.from('student_summary').select('*').eq('student_id', student.id).single(),
        supabase.from('payments').select('*').eq('student_id', student.id).order('payment_date', { ascending: false }),
      ]);
      if (s.error) Alert.alert('Error', s.error.message); else setSummary(s.data);
      if (p.error) Alert.alert('Error', p.error.message); else setPayments(p.data ?? []);
    };
    void load();
  }, []);
  return <Screen>
    <Text style={{ fontSize: 27, fontWeight: '800', color: '#202A40' }}>Fees & payments</Text>
    {summary && <View style={{ backgroundColor: '#34466B', padding: 18, borderRadius: 16, gap: 8 }}>
      <Text style={{ color: '#D9E0EF' }}>Pending balance</Text>
      <Text style={{ color: '#FFF', fontSize: 30, fontWeight: '800' }}>₹{Number(summary.pending_fee).toLocaleString('en-IN')}</Text>
      <Text style={{ color: '#D9E0EF' }}>Billed ₹{summary.total_billed} · Paid ₹{summary.total_paid}</Text>
    </View>}
    <Text style={{ fontSize: 20, fontWeight: '800', color: '#202A40' }}>Payment history</Text>
    {payments.map(p => <View key={p.id} style={{ backgroundColor: '#FFF', padding: 14, borderRadius: 12 }}>
      <Text style={{ fontWeight: '800' }}>₹{p.amount} · {p.payment_mode}</Text>
      <Text style={{ color: '#777' }}>{new Date(p.payment_date).toLocaleDateString()}</Text>
    </View>)}
    <Text style={{ color: '#777' }}>Online payment checkout will be enabled after the payment gateway backend is configured.</Text>
  </Screen>;
}
