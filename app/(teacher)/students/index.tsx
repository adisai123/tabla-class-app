import { useCallback, useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { Screen } from '../../../src/components/Screen';
import { getStudents } from '../../../src/services/students';
import type { Student } from '../../../src/types/database';

export default function Students() {
  const [items, setItems] = useState<Student[]>([]);
  const load = useCallback(async () => {
    try { setItems(await getStudents()); }
    catch (e) { Alert.alert('Error', e instanceof Error ? e.message : 'Unable to load students'); }
  }, []);
  useFocusEffect(useCallback(() => { void load(); }, [load]));
  return <Screen>
    <Text style={{ fontSize: 27, fontWeight: '800', color: '#202A40' }}>Students</Text>
    <Text onPress={() => router.push('/(teacher)/students/add')} style={{ color: '#34466B', fontWeight: '800' }}>＋ Add student</Text>
    {items.map(s => <Pressable key={s.id} onPress={() => router.push({ pathname: '/(teacher)/students/[id]', params: { id: s.id } })} style={{ backgroundColor: '#FFF', padding: 16, borderRadius: 13, gap: 5 }}>
      <Text style={{ fontWeight: '800', color: '#202A40', fontSize: 16 }}>{s.name}</Text>
      <Text style={{ color: '#777' }}>{s.phone || s.email || 'No contact details'}</Text>
      <Text style={{ color: '#A2763E' }}>{s.billing_type === 'monthly' ? 'Monthly' : 'Per class'} · ₹{s.fee_rate}</Text>
    </Pressable>)}
    {items.length === 0 && <Text style={{ color: '#777' }}>No students yet. Add your first student.</Text>}
  </Screen>;
}
