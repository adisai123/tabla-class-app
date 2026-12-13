import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';

export function PrimaryButton({ title, onPress, loading, disabled }: {
  title: string; onPress: () => void; loading?: boolean; disabled?: boolean;
}) {
  return (
    <Pressable onPress={onPress} disabled={disabled || loading} style={[styles.button, (disabled || loading) && { opacity: 0.6 }]}>
      {loading ? <ActivityIndicator color="#FFF" /> : <Text style={styles.text}>{title}</Text>}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { backgroundColor: '#34466B', borderRadius: 12, padding: 15, alignItems: 'center' },
  text: { color: '#FFF', fontWeight: '700', fontSize: 16 },
});
