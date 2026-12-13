import { useEffect, useState } from 'react';
import { Alert, Text } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Screen } from '../../../src/components/Screen';
import { supabase } from '../../../src/lib/supabase';
import { deactivateStudent } from '../../../src/services/students';
import { PrimaryButton } from '../../../src/components/PrimaryButton';

export default function StudentDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [student, setStudent] = useState<any>(null);
  useEffect(() => {
    if (!id) return;
    supabase.from('students').select('*').eq('id', id).single().then(({ data, error }) => {
      if (error) Alert.alert('Error', error.message);
      else setStudent(data);
    });
  }, [id]);
  if (!student) return <Screen><Text>Loading student...</Text></Screen>;
  return <Screen>
    <Text style={{ fontSize: 27, fontWeight: '800', color: '#202A40' }}>{student.name}</Text>
    <Text>Phone: {student.phone || '—'}</Text>
    <Text>Email: {student.email || '—'}</Text>
    <Text>Billing: {student.billing_type}</Text>
    <Text>Fee: ₹{student.fee_rate}</Text>
    <Text>Login linked: {student.user_id ? 'Yes' : 'Not yet'}</Text>
    <PrimaryButton title="Deactivate student" onPress={() => Alert.alert('Deactivate student?', 'Their historical records will be retained.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Deactivate', style: 'destructive', onPress: async () => {
        try { await deactivateStudent(student.id); Alert.alert('Done', 'Student deactivated.'); }
        catch (e) { Alert.alert('Error', e instanceof Error ? e.message : 'Try again.'); }
      }},
    ])} />
  </Screen>;
}
