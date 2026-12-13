import { useCallback, useState } from 'react';
import { Alert, Text, View } from 'react-native';
import { useFocusEffect, router } from 'expo-router';
import { Screen } from '../../../src/components/Screen';
import { getUpcomingClasses } from '../../../src/services/classes';

export default function Classes() {
  const [items, setItems] = useState<any[]>([]);
  const load = useCallback(async () => {
    try { setItems(await getUpcomingClasses()); }
    catch (e) { Alert.alert('Error', e instanceof Error ? e.message : 'Unable to load classes'); }
  }, []);
  useFocusEffect(useCallback(() => { void load(); }, [load]));
  return <Screen>
    <Text style={{ fontSize: 27, fontWeight: '800', color: '#202A40' }}>Upcoming classes</Text>
    <Text onPress={() => router.push('/(teacher)/classes/schedule')} style={{ color: '#34466B', fontWeight: '800' }}>＋ Schedule class</Text>
    {items.map(c => <View key={c.id} style={{ backgroundColor: '#FFF', padding: 15, borderRadius: 12, gap: 5 }}>
      <Text style={{ fontWeight: '800' }}>{c.students?.name ?? 'Student'}</Text>
      <Text>{new Date(c.class_date).toLocaleString()}</Text>
      <Text style={{ color: '#777' }}>{c.duration_minutes} minutes</Text>
    </View>)}
    {items.length === 0 && <Text style={{ color: '#777' }}>No upcoming classes.</Text>}
  </Screen>;
}
