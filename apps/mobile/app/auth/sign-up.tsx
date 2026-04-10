import { useSignUp } from '@clerk/clerk-expo';
import { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, useColorScheme, KeyboardAvoidingView, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, Link } from 'expo-router';
import { Colors, Radius, Spacing, Typography } from '@/constants/Colors';
import { Zap } from 'lucide-react-native';
import { api } from '@/lib/api';

export default function SignUpScreen() {
  const { signUp, setActive, isLoaded } = useSignUp();
  const router = useRouter();
  const scheme = useColorScheme();
  const colors = scheme === 'dark' ? Colors.dark : Colors.light;
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSignUp = async () => {
    if (!isLoaded) return;
    setLoading(true);
    setError('');
    try {
      const result = await signUp.create({ emailAddress: email, password, firstName: name });
      await setActive({ session: result.createdSessionId });
      // Sync to DB
      await api.post('/users/register', { email, name }).catch(() => {});
      router.replace('/tabs');
    } catch (e: unknown) {
      setError((e as { errors?: Array<{ longMessage?: string }> })?.errors?.[0]?.longMessage || 'Sign up failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: colors.background }]} edges={['top', 'bottom']}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.kav}>
        <View style={styles.center}>
          <View style={[styles.logoBox, { backgroundColor: colors.accent }]}>
            <Zap size={28} color="#fff" fill="#fff" />
          </View>
          <Text style={[styles.title, { color: colors.label }]}>Create account</Text>
          <Text style={[styles.subtitle, { color: colors.secondaryLabel }]}>Join Swiplash</Text>
        </View>

        <View style={styles.form}>
          {error ? (
            <View style={[styles.errorBox, { backgroundColor: `${colors.red}15` }]}>
              <Text style={[styles.errorText, { color: colors.red }]}>{error}</Text>
            </View>
          ) : null}

          <TextInput
            style={[styles.input, { backgroundColor: colors.surface, color: colors.label, borderColor: colors.separator }]}
            placeholder="Full name"
            placeholderTextColor={colors.tertiaryLabel}
            value={name}
            onChangeText={setName}
            autoCapitalize="words"
          />
          <TextInput
            style={[styles.input, { backgroundColor: colors.surface, color: colors.label, borderColor: colors.separator }]}
            placeholder="Email"
            placeholderTextColor={colors.tertiaryLabel}
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
          />
          <TextInput
            style={[styles.input, { backgroundColor: colors.surface, color: colors.label, borderColor: colors.separator }]}
            placeholder="Password"
            placeholderTextColor={colors.tertiaryLabel}
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />

          <TouchableOpacity
            onPress={handleSignUp}
            disabled={loading}
            style={[styles.btn, { backgroundColor: colors.accent, opacity: loading ? 0.7 : 1 }]}
            activeOpacity={0.8}
          >
            <Text style={styles.btnText}>{loading ? 'Creating account…' : 'Create Account'}</Text>
          </TouchableOpacity>

          <Link href="/auth/sign-in" asChild>
            <TouchableOpacity style={styles.link}>
              <Text style={[styles.linkText, { color: colors.secondaryLabel }]}>
                Already have an account?{' '}
                <Text style={{ color: colors.accent, fontWeight: '600' }}>Sign in</Text>
              </Text>
            </TouchableOpacity>
          </Link>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  kav: { flex: 1, justifyContent: 'center', paddingHorizontal: Spacing.xl },
  center: { alignItems: 'center', marginBottom: Spacing.xl },
  logoBox: { width: 64, height: 64, borderRadius: 20, alignItems: 'center', justifyContent: 'center', marginBottom: Spacing.md },
  title: { ...Typography.title1, marginBottom: 4 },
  subtitle: { ...Typography.body },
  form: { gap: Spacing.md },
  input: {
    height: 52,
    borderRadius: Radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: Spacing.md,
    ...Typography.body,
  },
  btn: { height: 52, borderRadius: Radius.xl, alignItems: 'center', justifyContent: 'center' },
  btnText: { ...Typography.headline, color: '#fff' },
  link: { alignItems: 'center', paddingTop: 4 },
  linkText: { ...Typography.subheadline },
  errorBox: { borderRadius: Radius.md, padding: Spacing.md },
  errorText: { ...Typography.subheadline },
});
