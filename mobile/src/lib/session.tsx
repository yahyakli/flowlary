import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { AppState, DeviceEventEmitter } from 'react-native';
import { useQueryClient } from '@tanstack/react-query';
import * as Linking from 'expo-linking';
import * as Crypto from 'expo-crypto';
import { api, apiBase, preview } from './flowlary';
import { clearAccessToken, getAccessToken, saveAccessToken } from './mobile-token';

export type MobileUser = { id: string; name: string; email: string };
type SessionStatus = 'loading' | 'signed-out' | 'signed-in' | 'preview';
type SessionContextValue = {
  status: SessionStatus;
  user: MobileUser | null;
  signIn: (email: string, password: string) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  signUp: (name: string, email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
};

const Context = createContext<SessionContextValue>({
  status: preview ? 'preview' : 'loading', user: null,
  signIn: async () => {}, signInWithGoogle: async () => {}, signUp: async () => {}, signOut: async () => {},
});

export function SessionProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [status, setStatus] = useState<SessionStatus>(preview ? 'preview' : 'loading');
  const [user, setUser] = useState<MobileUser | null>(null);

  useEffect(() => {
    let mounted = true;
    const expired = DeviceEventEmitter.addListener('flowlary:auth-expired', () => {
      if (mounted) { setUser(null); setStatus('signed-out'); }
    });
    if (!preview) void (async () => {
      try {
        const token = await getAccessToken();
        if (!token) { if (mounted) setStatus('signed-out'); return; }
        const result = await api<{ user: MobileUser }>('/api/mobile/auth/session');
        if (mounted) { setUser(result.user); setStatus('signed-in'); }
      } catch {
        await clearAccessToken();
        if (mounted) { setUser(null); setStatus('signed-out'); }
      }
    })();
    return () => { mounted = false; expired.remove(); };
  }, []);

  async function signIn(email: string, password: string) {
    const result = await api<{ token: string; user: MobileUser }>('/api/mobile/auth/login', {
      method: 'POST', body: JSON.stringify({ email: email.trim(), password }),
    });
    await saveAccessToken(result.token);
    queryClient.clear();
    setUser(result.user); setStatus('signed-in');
  }

  async function signInWithGoogle() {
    if (!apiBase) throw new Error('Connect the app to your Flowlary server before using Google sign-in.');
    const randomHex = async () => Array.from(await Crypto.getRandomBytesAsync(32), byte => byte.toString(16).padStart(2, '0')).join('');
    const state = await randomHex();
    const verifier = await randomHex();
    const challenge = await Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, verifier, { encoding: Crypto.CryptoEncoding.HEX });
    const redirectUri = Linking.createURL('auth/callback');
    const callback = new URL('/api/mobile/auth/google/complete', apiBase);
    callback.searchParams.set('state', state);
    callback.searchParams.set('challenge', challenge);
    callback.searchParams.set('redirect_uri', redirectUri);
    const start = new URL('/mobile-google', apiBase);
    start.searchParams.set('callbackUrl', callback.pathname + callback.search);

    const browserState: { leftApp: boolean; returnedAt: number | null } = { leftApp: false, returnedAt: null };
    const appStateSubscription = AppState.addEventListener('change', state => {
      if (state !== 'active') browserState.leftApp = true;
      else if (browserState.leftApp && browserState.returnedAt === null) browserState.returnedAt = Date.now();
    });

    const deadline = Date.now() + 120_000;
    let tokenResult: { token: string; user: MobileUser } | null = null;
    try {
      await Linking.openURL(start.toString());
      while (Date.now() < deadline) {
        const response = await fetch(apiBase + '/api/mobile/auth/google/exchange', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ state, verifier }),
        });
        if (response.status === 202) {
          if (browserState.returnedAt !== null && Date.now() - browserState.returnedAt > 15_000) {
            throw new Error('Google sign-in was cancelled.');
          }
          await new Promise(resolve => setTimeout(resolve, 900));
          continue;
        }
        if (!response.ok) {
          const payload = await response.json().catch(() => null) as { error?: string } | null;
          throw new Error(payload?.error || 'Flowlary could not finish Google sign-in. Please try again.');
        }
        const payload = await response.json().catch(() => null) as { token?: unknown; user?: MobileUser } | null;
        if (!payload || typeof payload.token !== 'string' || !payload.token || !payload.user?.id || !payload.user.email) {
          throw new Error('The server completed Google sign-in without returning a valid session. Please try again.');
        }
        tokenResult = { token: payload.token, user: payload.user };
        break;
      }
    } finally {
      appStateSubscription.remove();
    }
    if (!tokenResult) throw new Error('Google sign-in did not finish. Please try again.');
    if (browserState.leftApp && browserState.returnedAt === null) {
      try { await Linking.openURL(redirectUri); } catch {}
    }
    await saveAccessToken(tokenResult.token);
    queryClient.clear();
    setUser(tokenResult.user); setStatus('signed-in');
  }

  async function signUp(name: string, email: string, password: string) {
    await api('/api/auth/register', { method: 'POST', body: JSON.stringify({ name: name.trim(), email: email.trim(), password }) });
    await signIn(email, password);
  }

  async function signOut() {
    await clearAccessToken();
    queryClient.clear();
    setUser(null); setStatus(preview ? 'preview' : 'signed-out');
  }

  return <Context.Provider value={{ status, user, signIn, signInWithGoogle, signUp, signOut }}>{children}</Context.Provider>;
}

export const useSession = () => useContext(Context);
