import { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { Redirect } from 'expo-router';
import { supabase } from '../src/lib/supabase';
import type { Role } from '../src/types/database';

export default function Index() {
  const [path, setPath] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    const route = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        if (mounted) setPath('/(auth)/login');
        return;
      }
      const { data, error } = await supabase.from('profiles').select('role').eq('id', session.user.id).single();
      if (mounted) setPath(!error && data?.role === 'teacher'
        ? '/(teacher)/dashboard'
        : !error && data?.role === 'student'
          ? '/(student)/dashboard'
          : '/(auth)/login');
    };
    void route();
    return () => { mounted = false; };
  }, []);

  if (!path) return <View style={{ flex: 1, justifyContent: 'center' }}><ActivityIndicator size="large" /></View>;
  return <Redirect href={path as never} />;
}
