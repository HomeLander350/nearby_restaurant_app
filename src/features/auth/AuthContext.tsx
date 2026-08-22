import { createContext, useContext, useEffect, useMemo, useState, type PropsWithChildren } from 'react';

import { authService } from '../../services/authService';
import type { AuthSession } from '../../types/api';

interface AuthContextValue {
  session?: AuthSession;
  isRestoring: boolean;
  completeGoogleSignIn: (idToken: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: PropsWithChildren) {
  const [session, setSession] = useState<AuthSession>();
  const [isRestoring, setRestoring] = useState(true);

  useEffect(() => {
    void authService.getStoredSession().then(setSession).finally(() => setRestoring(false));
  }, []);

  const value = useMemo<AuthContextValue>(() => ({
    session,
    isRestoring,
    async completeGoogleSignIn(idToken) { setSession(await authService.signInWithGoogle(idToken)); },
    async signOut() { await authService.signOut(); setSession(undefined); },
  }), [isRestoring, session]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider.');
  return context;
}
