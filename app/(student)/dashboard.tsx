import { useEffect, useState } from 'react';
import { Alert, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Screen } from '../../src/components/Screen';
import { supabase } from '../../src/lib/supabase';
import { useStudentClasses } from '../../src/hooks/useStudentClasses';
import { signOut } from '../../src/services/auth';

export default function StudentDashboard() {
  const [studentId, setStudentId] = useState<string | null>(null);
  const [name, setName] = useState('Student');
  const { classes, loading } = useStudentClasses(studentId);

  useEffect(() => {
    supabase.from('students').select('id, name').single().then(({ data, error }) => {
      if (error) Alert.alert('Unable to load student profile', error.message);
      else { setStudentId(data.id); setName(data.name); }
    });
  }, []);

  const upcoming = classes.filter(c => c.status === 'scheduled' && new Date(c.class_date) >= new Date());
  const completed = classes.filter(c => c.status === 'completed');

  return <Screen>
    <View style={{ gap: 5 }}>
      <Text style={{ color: '#A2763E', fontWeight: '800', letterSpacing: 2 }}>TABLA CLASS</Text>
      <Text style={{ fontSize: 28, fontWeight: '800', color: '#202A40' }}>Namaste, {name}</Text>
      <Text style={{ color: '#777' }}>Your tabla learning space</Text>
    </View>
    <View style={{ backgroundColor: '#34466B', borderRadius: 16, padding: 18, gap: 8 }}>
      <Text style={{ color: '#D9E0EF' }}>Upcoming classes</Text>
      <Text style={{ color: '#FFF', fontSize: 30, fontWeight: '800' }}>{upcoming.length}</Text>
    </View>
    <View style={{ backgroundColor: '#FFF', padding: 16, borderRadius: 14 }}>
      <Text style={{ fontWeight: '800', color: '#202A40' }}>Completed classes: {completed.length}</Text>
    </View>
    <Text style={{ fontSize: 20, fontWeight: '800', color: '#202A40' }}>Next classes</Text>
    {loading && <Text>Loading schedule...</Text>}
    {upcoming.slice(0, 5).map(c => <View key={c.id} style={{ backgroundColor: '#FFF', padding: 14, borderRadius: 12 }}>
      <Text style={{ fontWeight: '700' }}>{new Date(c.class_date).toLocaleString()}</Text>
      <Text style={{ color: '#777' }}>{c.duration_minutes} minutes</Text>
    </View>)}
    <Text onPress={() => router.push('/(student)/schedule')} style={{ color: '#34466B', fontWeight: '800' }}>View full schedule →</Text>
    <Text onPress={() => router.push('/(student)/payments')} style={{ color: '#34466B', fontWeight: '800' }}>View fees and payments →</Text>
    <Text onPress={async () => { await signOut(); router.replace('/(auth)/login'); }} style={{ color: '#A33', fontWeight: '700' }}>Sign out</Text>
  </Screen>;
}
