import { useState } from 'react';
import { Alert, StyleSheet, Text } from 'react-native';
import { router } from 'expo-router';
import { Screen } from '../../src/components/Screen';
import { Field } from '../../src/components/Field';
import { PrimaryButton } from '../../src/components/PrimaryButton';
import { signIn } from '../../src/services/auth';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    try {
      setLoading(true);
      await signIn(email.trim(), password);
      router.replace('/');
    } catch (e) {
      Alert.alert('Sign in failed', e instanceof Error ? e.message : 'Please try again.');
    } finally { setLoading(false); }
  };

  return (
    <Screen contentStyle={styles.container}>
      <Text style={styles.eyebrow}>TABLA CLASS</Text>
      <Text style={styles.title}>Welcome back</Text>
      <Text style={styles.subtitle}>Sign in to manage your classes and practice schedule.</Text>
      <Field label="Email" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
      <Field label="Password" value={password} onChangeText={setPassword} secureTextEntry />
      <PrimaryButton title="Sign in" onPress={submit} loading={loading} />
      <Text style={styles.link} onPress={() => router.push('/(auth)/forgot-password')}>Forgot password?</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, justifyContent: 'center' },
  eyebrow: { color: '#A2763E', fontWeight: '800', letterSpacing: 3 },
  title: { color: '#202A40', fontSize: 32, fontWeight: '800' },
  subtitle: { color: '#707070', lineHeight: 22, marginBottom: 12 },
  link: { color: '#34466B', textAlign: 'center', fontWeight: '600', padding: 12 },
});
