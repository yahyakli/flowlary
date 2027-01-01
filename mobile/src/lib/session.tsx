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

    type AuthResult = Awaited<ReturnType<typeof WebBrowser.openAuthSessionAsync>>;
    const browserState: { result: AuthResult | null; error: unknown } = { result: null, error: null };
    const browserSession = WebBrowser.openAuthSessionAsync(start.toString(), redirectUri);
    void browserSession.then(result => { browserState.result = result; }).catch(error => { browserState.error = error; });

    const expectedRedirect = new URL(redirectUri);
    const deadline = Date.now() + 120_000;
    let tokenResult: { token: string; user: MobileUser } | null = null;
    try {
      while (Date.now() < deadline) {
        if (browserState.error) throw new Error('Could not open the Google sign-in tab. Please try again.');

        if (browserState.result?.type === 'success') {
          const callbackResult = new URL(browserState.result.url);
          if (callbackResult.protocol !== expectedRedirect.protocol || callbackResult.host !== expectedRedirect.host || callbackResult.pathname !== expectedRedirect.pathname) {
            throw new Error('Google returned an invalid sign-in response.');
          }
          if (callbackResult.searchParams.get('state') !== state) throw new Error('Google sign-in could not be verified. Please try again.');
          const callbackError = callbackResult.searchParams.get('error');
          if (callbackError === 'google_session_missing') {
            throw new Error('Google sign-in finished, but Flowlary did not receive the Google session. Check the deployed Google callback settings and try again.');
          }
          if (callbackError === 'google_server_error') {
            throw new Error('Flowlary could not finish Google sign-in because the server failed. Please try again; if it repeats, check the Vercel function logs.');
          }
        }

        const response = await fetch(apiBase + '/api/mobile/auth/google/exchange', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ state, verifier }),
        });
        if (response.status === 202) {
          if (browserState.result && browserState.result.type !== 'success') throw new Error('Google sign-in was cancelled.');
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
      try { WebBrowser.dismissAuthSession(); } catch {}
    }
    if (!tokenResult) throw new Error('Google sign-in did not finish. Please try again.');
    await saveAccessToken(tokenResult.token);
    setUser(tokenResult.user); setStatus('signed-in');
    try { await Linking.openURL(redirectUri); } catch {}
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
