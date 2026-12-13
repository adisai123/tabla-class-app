import { useCallback, useState } from 'react';
import { Alert, Text, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { Screen } from '../../../src/components/Screen';
import { getTeacherPayments } from '../../../src/services/payments';

export default function Payments() {
  const [items, setItems] = useState<any[]>([]);
  const load = useCallback(async () => {
    try { setItems(await getTeacherPayments()); }
    catch (e) { Alert.alert('Error', e instanceof Error ? e.message : 'Unable to load payments'); }
  }, []);
  useFocusEffect(useCallback(() => { void load(); }, [load]));
  return <Screen>
    <Text style={{ fontSize: 27, fontWeight: '800', color: '#202A40' }}>Payments</Text>
    <Text onPress={() => router.push('/(teacher)/payments/add')} style={{ color: '#34466B', fontWeight: '800' }}>＋ Record payment</Text>
    {items.map(p => <View key={p.id} style={{ backgroundColor: '#FFF', padding: 15, borderRadius: 12, gap: 5 }}>
      <Text style={{ fontWeight: '800' }}>{p.students?.name ?? 'Student'} · ₹{p.amount}</Text>
      <Text>{p.payment_mode} · {p.payment_status}</Text>
      <Text style={{ color: '#777' }}>{new Date(p.payment_date).toLocaleString()}</Text>
    </View>)}
  </Screen>;
}
