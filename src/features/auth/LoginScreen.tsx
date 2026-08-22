import { useEffect, useState } from 'react';
import * as Google from 'expo-auth-session/providers/google';
import * as WebBrowser from 'expo-web-browser';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { env, hasGoogleOAuthConfiguration } from '../../config/env';
import { useAuth } from './AuthContext';

WebBrowser.maybeCompleteAuthSession();

interface LoginScreenProps { onBack: () => void; onComplete: () => void; }

export function LoginScreen({ onBack, onComplete }: LoginScreenProps) {
  const { completeGoogleSignIn } = useAuth();
  const [error, setError] = useState<string>();
  const [isSubmitting, setSubmitting] = useState(false);
  const [request, response, promptAsync] = Google.useIdTokenAuthRequest({
    expoClientId: env.google.expoClientId,
    iosClientId: env.google.iosClientId,
    androidClientId: env.google.androidClientId,
    webClientId: env.google.webClientId,
  });

  useEffect(() => {
    const idToken = response?.type === 'success' ? response.params.id_token : undefined;
    if (!idToken) return;
    setSubmitting(true);
    void completeGoogleSignIn(idToken).then(onComplete).catch((reason: unknown) => {
      setError(reason instanceof Error ? reason.message : 'Google sign-in could not be completed.');
    }).finally(() => setSubmitting(false));
  }, [completeGoogleSignIn, onComplete, response]);

  return <View style={styles.page}>
    <Pressable onPress={onBack} style={styles.back}><Text style={styles.backText}>‹</Text></Pressable>
    <View style={styles.card}>
      <View style={styles.icon}><Text style={styles.iconText}>✦</Text></View>
      <Text style={styles.title}>Save places you love</Text>
      <Text style={styles.copy}>Sign in to keep your favourites available across devices. Discover and directions are always available as a guest.</Text>
      <Pressable disabled={!hasGoogleOAuthConfiguration || !request || isSubmitting} onPress={() => { setError(undefined); void promptAsync(); }} style={[styles.googleButton, (!hasGoogleOAuthConfiguration || !request || isSubmitting) && styles.disabled]}>
        {isSubmitting ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.googleText}>Continue with Google</Text>}
      </Pressable>
      {!hasGoogleOAuthConfiguration && <Text style={styles.notice}>Google sign-in is not configured yet. Add the EXPO_PUBLIC_GOOGLE_* client IDs to enable it.</Text>}
      {error && <Text style={styles.error}>{error}</Text>}
    </View>
  </View>;
}

const styles = StyleSheet.create({
  page: { alignItems: 'center', backgroundColor: '#F7FAF6', flex: 1, justifyContent: 'center', padding: 24 },
  back: { alignItems: 'center', backgroundColor: '#FFFFFF', borderRadius: 20, height: 40, justifyContent: 'center', left: 20, position: 'absolute', top: 66, width: 40 }, backText: { color: '#233128', fontSize: 34, fontWeight: '300', marginTop: -4 },
  card: { alignItems: 'center', backgroundColor: '#FFFFFF', borderColor: '#E4ECE5', borderRadius: 26, borderWidth: 1, maxWidth: 430, padding: 28, width: '100%' }, icon: { alignItems: 'center', backgroundColor: '#DFF3E6', borderRadius: 30, height: 60, justifyContent: 'center', width: 60 }, iconText: { color: '#177C50', fontSize: 27 },
  title: { color: '#1C2A21', fontSize: 24, fontWeight: '800', marginTop: 20, textAlign: 'center' }, copy: { color: '#68766D', fontSize: 14, lineHeight: 21, marginTop: 10, textAlign: 'center' },
  googleButton: { alignItems: 'center', backgroundColor: '#177C50', borderRadius: 14, justifyContent: 'center', marginTop: 25, minHeight: 52, paddingHorizontal: 18, width: '100%' }, disabled: { backgroundColor: '#A9B8AE' }, googleText: { color: '#FFFFFF', fontSize: 15, fontWeight: '800' }, notice: { color: '#8A6752', fontSize: 12, lineHeight: 18, marginTop: 15, textAlign: 'center' }, error: { color: '#B94B3F', fontSize: 12, lineHeight: 18, marginTop: 15, textAlign: 'center' },
});
