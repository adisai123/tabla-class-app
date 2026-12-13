import { useCallback, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { Screen } from '../../src/components/Screen';
import { PrimaryButton } from '../../src/components/PrimaryButton';
import { getStudentSummary } from '../../src/services/students';
import { getUpcomingClasses } from '../../src/services/classes';
import { signOut } from '../../src/services/auth';
import type { StudentSummary } from '../../src/types/database';

export default function TeacherDashboard() {
  const [students, setStudents] = useState<StudentSummary[]>([]);
  const [upcoming, setUpcoming] = useState<any[]>([]);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const [s, c] = await Promise.all([getStudentSummary(), getUpcomingClasses()]);
      setStudents(s);
      setUpcoming(c);
    } catch (e) { Alert.alert('Could not load dashboard', e instanceof Error ? e.message : 'Try again.'); }
  }, []);

  useFocusEffect(useCallback(() => { void load(); }, [load]));

  const billed = students.reduce((sum, s) => sum + Number(s.total_billed), 0);
  const paid = students.reduce((sum, s) => sum + Number(s.total_paid), 0);
  const pending = students.reduce((sum, s) => sum + Math.max(0, Number(s.pending_fee)), 0);

  return (
    <Screen>
      <View style={styles.header}>
        <View><Text style={styles.kicker}>TABLA CLASS</Text><Text style={styles.title}>Teacher dashboard</Text></View>
        <Pressable onPress={async () => { await signOut(); router.replace('/(auth)/login'); }}><Text style={styles.link}>Sign out</Text></Pressable>
      </View>
      <View style={styles.cards}>
        <Stat label="Active students" value={String(students.length)} />
        <Stat label="Upcoming classes" value={String(upcoming.length)} />
        <Stat label="Total billed" value={money(billed)} />
        <Stat label="Collected" value={money(paid)} />
      </View>
      <View style={styles.pending}><Text style={styles.pendingLabel}>Outstanding balance</Text><Text style={styles.pendingValue}>{money(pending)}</Text></View>
      <PrimaryButton title="Add student" onPress={() => router.push('/(teacher)/students/add')} />
      <PrimaryButton title="View students" onPress={() => router.push('/(teacher)/students')} />
      <PrimaryButton title="Schedule a class" onPress={() => router.push('/(teacher)/classes/schedule')} />
      <PrimaryButton title="Payments" onPress={() => router.push('/(teacher)/payments')} />
      <Text style={styles.section}>Upcoming classes</Text>
      {upcoming.slice(0, 6).map((item) => (
        <View key={item.id} style={styles.item}>
          <Text style={styles.itemTitle}>{item.students?.name ?? 'Student'}</Text>
          <Text style={styles.muted}>{new Date(item.class_date).toLocaleString()}</Text>
        </View>
      ))}
      {upcoming.length === 0 && <Text style={styles.muted}>No upcoming classes scheduled.</Text>}
    </Screen>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return <View style={styles.stat}><Text style={styles.muted}>{label}</Text><Text style={styles.statValue}>{value}</Text></View>;
}
function money(n: number) { return `₹${n.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`; }

const styles = StyleSheet.create({
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  kicker: { color: '#A2763E', fontWeight: '800', letterSpacing: 2, fontSize: 11 },
  title: { fontSize: 26, fontWeight: '800', color: '#202A40' },
  link: { color: '#34466B', fontWeight: '700' },
  cards: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  stat: { backgroundColor: '#FFF', borderRadius: 14, padding: 15, width: '48%', flexGrow: 1, gap: 8 },
  statValue: { fontSize: 23, fontWeight: '800', color: '#202A40' },
  pending: { backgroundColor: '#34466B', borderRadius: 16, padding: 18, gap: 8 },
  pendingLabel: { color: '#D9E0EF' },
  pendingValue: { color: '#FFF', fontSize: 28, fontWeight: '800' },
  section: { fontSize: 20, fontWeight: '800', color: '#202A40', marginTop: 8 },
  item: { backgroundColor: '#FFF', padding: 14, borderRadius: 12, gap: 5 },
  itemTitle: { fontWeight: '700', color: '#202A40' },
  muted: { color: '#737373' },
});
