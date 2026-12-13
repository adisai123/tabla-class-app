import { Text, TextInput, TextInputProps, StyleSheet, View } from 'react-native';

export function Field({ label, ...props }: TextInputProps & { label: string }) {
  return (
    <View style={{ gap: 7 }}>
      <Text style={styles.label}>{label}</Text>
      <TextInput placeholderTextColor="#8A8A8A" style={styles.input} {...props} />
    </View>
  );
}

const styles = StyleSheet.create({
  label: { color: '#343434', fontWeight: '600' },
  input: { backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E4E0D8', borderRadius: 12, padding: 13, color: '#222' },
});
