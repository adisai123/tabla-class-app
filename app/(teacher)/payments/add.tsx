import { useEffect, useState } from 'react';
import { Alert, Text } from 'react-native';
import { router } from 'expo-router';
import { Screen } from '../../../src/components/Screen';
import { Field } from '../../../src/components/Field';
import { PrimaryButton } from '../../../src/components/PrimaryButton';
import { getStudents } from '../../../src/services/students';
import { recordManualPayment } from '../../../src/services/payments';
import type { PaymentMode } from '../../../src/types/database';

export default function AddPayment() {
  const [students, setStudents] = useState<any[]>([]);
  const [studentId, setStudentId] = useState('');
  const [amount, setAmount] = useState('');
  const [mode, setMode] = useState<PaymentMode>('UPI');
  const [remarks, setRemarks] = useState('');
  const [loading, setLoading] = useState(false);
  useEffect(() => { getStudents().then(setStudents).catch(e => Alert.alert('Error', e.message)); }, []);
  const save = async () => {
    if (!studentId || !Number.isFinite(Number(amount)) || Number(amount) <= 0) {
      Alert.alert('Check details', 'Select a student and enter a valid amount.'); return;
    }
    try {
      setLoading(true);
      await recordManualPayment({ studentId, amount: Number(amount), paymentMode: mode as Exclude<PaymentMode, 'ONLINE'>, remarks });
      Alert.alert('Payment recorded', 'The payment transaction was saved.');
      router.back();
    } catch (e) { Alert.alert('Unable to record payment', e instanceof Error ? e.message : 'Try again.'); }
    finally { setLoading(false); }
  };
  return <Screen>
    <Text style={{ fontSize: 26, fontWeight: '800', color: '#202A40' }}>Record payment</Text>
    <Text style={{ fontWeight: '700' }}>Student</Text>
    {students.map(s => <Text key={s.id} onPress={() => setStudentId(s.id)} style={{ padding: 12, backgroundColor: studentId === s.id ? '#DDE4F1' : '#FFF', borderRadius: 10 }}>{s.name} {studentId === s.id ? '✓' : ''}</Text>)}
    <Field label="Amount (₹)" value={amount} onChangeText={setAmount} keyboardType="decimal-pad" />
    <Text style={{ fontWeight: '700' }}>Payment method</Text>
    {(['UPI', 'CASH', 'BANK_TRANSFER'] as const).map(m => <Text key={m} onPress={() => setMode(m)} style={{ padding: 12, backgroundColor: mode === m ? '#DDE4F1' : '#FFF', borderRadius: 10 }}>{m} {mode === m ? '✓' : ''}</Text>)}
    <Field label="Remarks" value={remarks} onChangeText={setRemarks} placeholder="Optional" />
    <PrimaryButton title="Save payment" onPress={save} loading={loading} />
  </Screen>;
}
