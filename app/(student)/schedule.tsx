import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { Screen } from '../../src/components/Screen';
import { supabase } from '../../src/lib/supabase';
import { useStudentClasses } from '../../src/hooks/useStudentClasses';

export default function StudentSchedule() {
  const [studentId, setStudentId] = useState<string | null>(null);
  const { classes, loading, error } = useStudentClasses(studentId);
  useEffect(() => {
    supabase.from('students').select('id').single().then(({ data }) => setStudentId(data?.id ?? null));
  }, []);
  return <Screen>
    <Text style={{ fontSize: 27, fontWeight: '800', color: '#202A40' }}>My schedule</Text>
    {loading && <Text>Loading...</Text>}
    {error && <Text>{error}</Text>}
    {classes.map(c => <View key={c.id} style={{ backgroundColor: '#FFF', padding: 15, borderRadius: 12, gap: 5 }}>
      <Text style={{ fontWeight: '800' }}>{new Date(c.class_date).toLocaleString()}</Text>
      <Text>{c.duration_minutes} minutes · {c.status}</Text>
      {!!c.notes && <Text style={{ color: '#777' }}>{c.notes}</Text>}
    </View>)}
  </Screen>;
}
