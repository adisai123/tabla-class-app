import { useState } from 'react';
import { Alert, Text } from 'react-native';
import { router } from 'expo-router';
import { Screen } from '../../src/components/Screen';
import { Field } from '../../src/components/Field';
import { PrimaryButton } from '../../src/components/PrimaryButton';
import { requestPasswordReset } from '../../src/services/auth';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const submit = async () => {
    try {
      setLoading(true);
      await requestPasswordReset(email.trim());
      Alert.alert('Check your email', 'If the account exists, a password reset link has been sent.');
      router.back();
    } catch (e) {
      Alert.alert('Unable to send reset email', e instanceof Error ? e.message : 'Try again.');
    } finally { setLoading(false); }
  };
  return <Screen>
    <Text style={{ fontSize: 28, fontWeight: '800', color: '#202A40' }}>Reset password</Text>
    <Field label="Account email" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
    <PrimaryButton title="Send reset link" onPress={submit} loading={loading} />
  </Screen>;
}
