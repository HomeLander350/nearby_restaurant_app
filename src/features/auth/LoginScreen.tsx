import { useEffect, useState } from 'react';
import * as Google from 'expo-auth-session/providers/google';
import * as WebBrowser from 'expo-web-browser';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';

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

  const isDisabled = !hasGoogleOAuthConfiguration || !request || isSubmitting;

  return (
    <View className="flex-1 items-center justify-center bg-canvas p-6">
      <Pressable
        className="absolute left-5 top-[66px] size-10 items-center justify-center rounded-full bg-white"
        onPress={onBack}
      >
        <Text className="-mt-1 text-[34px] font-light text-[#233128]">‹</Text>
      </Pressable>
      <View className="w-full max-w-[430px] items-center rounded-[26px] border border-[#E4ECE5] bg-white p-7">
        <View className="size-[60px] items-center justify-center rounded-full bg-[#DFF3E6]">
          <Text className="text-[27px] text-primary">✦</Text>
        </View>
        <Text className="mt-5 text-center text-2xl font-extrabold text-ink">Save places you love</Text>
        <Text className="mt-2.5 text-center text-sm leading-[21px] text-[#68766D]">
          Sign in to keep your favourites available across devices. Discover and directions are always available as a
          guest.
        </Text>
        <Pressable
          className={`mt-[25px] min-h-[52px] w-full items-center justify-center rounded-[14px] px-[18px] ${
            isDisabled ? 'bg-[#A9B8AE]' : 'bg-primary'
          }`}
          disabled={isDisabled}
          onPress={() => {
            setError(undefined);
            void promptAsync();
          }}
        >
          {isSubmitting ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text className="text-[15px] font-extrabold text-white">Continue with Google</Text>
          )}
        </Pressable>
        {!hasGoogleOAuthConfiguration && (
          <Text className="mt-[15px] text-center text-xs leading-[18px] text-[#8A6752]">
            Google sign-in is not configured yet. Add the EXPO_PUBLIC_GOOGLE_* client IDs to enable it.
          </Text>
        )}
        {error && <Text className="mt-[15px] text-center text-xs leading-[18px] text-[#B94B3F]">{error}</Text>}
      </View>
    </View>
  );
}
