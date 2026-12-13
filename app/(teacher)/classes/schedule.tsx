import { useEffect, useState } from 'react';
import { Alert, Text } from 'react-native';
import { router } from 'expo-router';
import { Screen } from '../../../src/components/Screen';
import { Field } from '../../../src/components/Field';
import { PrimaryButton } from '../../../src/components/PrimaryButton';
import { getStudents } from '../../../src/services/students';
import { scheduleClass } from '../../../src/services/classes';

export default function Schedule() {
  const [students, setStudents] = useState<any[]>([]);
  const [studentId, setStudentId] = useState('');
  const [date, setDate] = useState('');
  const [duration, setDuration] = useState('60');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => { getStudents().then(setStudents).catch(e => Alert.alert('Error', e.message)); }, []);

  const save = async () => {
    const parsed = new Date(date);
    if (!studentId || !date || Number.isNaN(parsed.getTime()) || Number(duration) <= 0) {
      Alert.alert('Check details', 'Choose a student and enter a valid date/time and duration.');
      return;
    }
    try {
      setLoading(true);
      await scheduleClass(studentId, parsed.toISOString(), Number(duration), notes);
      Alert.alert('Class scheduled', 'The class has been added to the schedule.');
      router.back();
    } catch (e) { Alert.alert('Unable to schedule', e instanceof Error ? e.message : 'Try again.'); }
    finally { setLoading(false); }
  };

  return <Screen>
    <Text style={{ fontSize: 26, fontWeight: '800', color: '#202A40' }}>Schedule class</Text>
    <Text style={{ fontWeight: '700' }}>Select student (tap a name)</Text>
    {students.map(s => <Text key={s.id} onPress={() => setStudentId(s.id)} style={{ padding: 12, borderRadius: 10, backgroundColor: studentId === s.id ? '#DDE4F1' : '#FFF', color: '#202A40' }}>{s.name} {studentId === s.id ? '✓' : ''}</Text>)}
    <Field label="Date and time (ISO or local date)" value={date} onChangeText={setDate} placeholder="2026-12-15T17:00:00+05:30" />
    <Field label="Duration (minutes)" value={duration} onChangeText={setDuration} keyboardType="number-pad" />
    <Field label="Notes" value={notes} onChangeText={setNotes} placeholder="Lesson notes (optional)" multiline />
    <PrimaryButton title="Schedule class" onPress={save} loading={loading} />
  </Screen>;
}
