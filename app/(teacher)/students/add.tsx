import { useState } from 'react';
import { Alert, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Screen } from '../../../src/components/Screen';
import { Field } from '../../../src/components/Field';
import { PrimaryButton } from '../../../src/components/PrimaryButton';
import { addStudent } from '../../../src/services/students';

export default function AddStudent() {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [fee, setFee] = useState('500');
  const [billing, setBilling] = useState<'per_class' | 'monthly'>('per_class');
  const [loading, setLoading] = useState(false);

  const save = async () => {
    if (!name.trim() || !Number.isFinite(Number(fee)) || Number(fee) < 0) {
      Alert.alert('Check details', 'Enter a student name and a valid fee.');
      return;
    }
    try {
      setLoading(true);
      await addStudent({ name: name.trim(), phone, email, billing_type: billing, fee_rate: Number(fee) });
      Alert.alert('Student added', 'Student record has been created. Create their login invitation from the account onboarding workflow.');
      router.back();
    } catch (e) { Alert.alert('Unable to add student', e instanceof Error ? e.message : 'Try again.'); }
    finally { setLoading(false); }
  };

  return <Screen>
    <Text style={{ fontSize: 26, fontWeight: '800', color: '#202A40' }}>Add student</Text>
    <Field label="Full name" value={name} onChangeText={setName} placeholder="Student name" />
    <Field label="Phone" value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
    <Field label="Email (for login invitation)" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
    <Text style={{ fontWeight: '700', color: '#343434' }}>Billing type</Text>
    <View style={{ flexDirection: 'row', gap: 10 }}>
      <Text onPress={() => setBilling('per_class')} style={choice(billing === 'per_class')}>Per class</Text>
      <Text onPress={() => setBilling('monthly')} style={choice(billing === 'monthly')}>Monthly</Text>
    </View>
    <Field label={billing === 'monthly' ? 'Monthly fee (₹)' : 'Fee per class (₹)'} value={fee} onChangeText={setFee} keyboardType="decimal-pad" />
    <PrimaryButton title="Save student" onPress={save} loading={loading} />
  </Screen>;
}
function choice(active: boolean) {
  return { backgroundColor: active ? '#34466B' : '#FFF', color: active ? '#FFF' : '#34466B', overflow: 'hidden' as const, padding: 12, borderRadius: 10, fontWeight: '700' as const };
}
