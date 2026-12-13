import { useEffect, useState } from 'react';
import { Text } from 'react-native';
import { Screen } from '../../src/components/Screen';
import { supabase } from '../../src/lib/supabase';

export default function StudentProfile() {
  const [profile, setProfile] = useState<any>(null);
  useEffect(() => {
    supabase.from('students').select('name, phone, email, billing_type, fee_rate').single().then(({ data }) => setProfile(data));
  }, []);
  return <Screen>
    <Text style={{ fontSize: 27, fontWeight: '800', color: '#202A40' }}>My profile</Text>
    {profile && <>
      <Text>Name: {profile.name}</Text>
      <Text>Phone: {profile.phone || '—'}</Text>
      <Text>Email: {profile.email || '—'}</Text>
      <Text>Billing: {profile.billing_type}</Text>
      <Text>Fee: ₹{profile.fee_rate}</Text>
    </>}
  </Screen>;
}
