import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { DeviceEventEmitter } from 'react-native';
import * as Linking from 'expo-linking';
import * as Crypto from 'expo-crypto';
import * as WebBrowser from 'expo-web-browser';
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

    const result = await WebBrowser.openAuthSessionAsync(start.toString(), redirectUri);
    if (result.type !== 'success') throw new Error('Google sign-in was cancelled.');
    const callbackResult = new URL(result.url);
    const expectedRedirect = new URL(redirectUri);
    if (callbackResult.protocol !== expectedRedirect.protocol || callbackResult.host !== expectedRedirect.host || callbackResult.pathname !== expectedRedirect.pathname) {
      throw new Error('Google returned an invalid sign-in response.');
    }
    const callbackError = callbackResult.searchParams.get('error');
    if (callbackError === 'google_session_missing') {
      throw new Error('Google sign-in finished, but Flowlary did not receive the Google session. Check the deployed Google callback settings and try again.');
    }
    if (callbackError === 'google_server_error') {
      throw new Error('Flowlary could not finish Google sign-in because the server failed. Please try again; if it repeats, check the Vercel function logs.');
    }
    const code = callbackResult.searchParams.get('code');
    if (!code || callbackResult.searchParams.get('state') !== state) throw new Error('Google sign-in could not be verified. Please try again.');
    const tokenResult = await api<{ token: string; user: MobileUser }>('/api/mobile/auth/google/exchange', {
      method: 'POST', body: JSON.stringify({ code, state, verifier }),
    });
    await saveAccessToken(tokenResult.token);
    setUser(tokenResult.user); setStatus('signed-in');
  }

  async function signUp(name: string, email: string, password: string) {
    await api('/api/auth/register', { method: 'POST', body: JSON.stringify({ name: name.trim(), email: email.trim(), password }) });
    await signIn(email, password);
  }

  async function signOut() {
    await clearAccessToken();
    setUser(null); setStatus(preview ? 'preview' : 'signed-out');
  }

  return <Context.Provider value={{ status, user, signIn, signInWithGoogle, signUp, signOut }}>{children}</Context.Provider>;
}

export const useSession = () => useContext(Context);
