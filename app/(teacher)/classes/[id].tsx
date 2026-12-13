import { useState } from 'react';
import { Alert, Text } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { Screen } from '../../../src/components/Screen';
import { Field } from '../../../src/components/Field';
import { PrimaryButton } from '../../../src/components/PrimaryButton';
import { updateClass } from '../../../src/services/classes';

export default function ClassDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [date, setDate] = useState('');
  const [loading, setLoading] = useState(false);
  const change = async (status: 'completed' | 'cancelled') => {
    try { setLoading(true); await updateClass(id, { status }); Alert.alert('Updated', `Class marked ${status}.`); router.back(); }
    catch (e) { Alert.alert('Error', e instanceof Error ? e.message : 'Try again.'); }
    finally { setLoading(false); }
  };
  const reschedule = async () => {
    const parsed = new Date(date);
    if (Number.isNaN(parsed.getTime())) { Alert.alert('Invalid date', 'Enter a valid date and time.'); return; }
    try { setLoading(true); await updateClass(id, { class_date: parsed.toISOString() }); Alert.alert('Updated', 'Class rescheduled.'); router.back(); }
    catch (e) { Alert.alert('Error', e instanceof Error ? e.message : 'Try again.'); }
    finally { setLoading(false); }
  };
  return <Screen>
    <Text style={{ fontSize: 26, fontWeight: '800' }}>Manage class</Text>
    <Field label="New date/time" value={date} onChangeText={setDate} placeholder="2026-12-15T18:00:00+05:30" />
    <PrimaryButton title="Reschedule" onPress={reschedule} loading={loading} />
    <PrimaryButton title="Mark completed" onPress={() => change('completed')} loading={loading} />
    <PrimaryButton title="Cancel class" onPress={() => change('cancelled')} loading={loading} />
  </Screen>;
}
