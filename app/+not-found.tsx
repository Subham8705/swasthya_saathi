import { palette } from '@/theme';
import { Link, Stack } from 'expo-router';
import { Home } from 'lucide-react-native';
import { StyleSheet, Text, View } from 'react-native';

export default function NotFoundScreen() {
  return (
    <>
      <Stack.Screen options={{ title: 'Not found' }} />
      <View style={styles.container}>
        <Home size={40} color={palette.primary} strokeWidth={1.8} />
        <Text style={styles.text}>This screen doesn't exist.</Text>
        <Link href="/" style={styles.link}>
          <Text style={styles.linkText}>Go to home screen</Text>
        </Link>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    backgroundColor: palette.background,
    gap: 8,
  },
  text: { fontSize: 18, fontFamily: 'Inter-SemiBold', color: palette.textPrimary },
  link: { marginTop: 8, paddingVertical: 12, paddingHorizontal: 20 },
  linkText: { fontSize: 15, fontFamily: 'Inter-SemiBold', color: palette.primary },
});
