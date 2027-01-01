import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { DeviceEventEmitter } from 'react-native';
import { api, apiBase, preview } from './flowlary';
import { clearAccessToken, getAccessToken, saveAccessToken } from './mobile-token';

export type MobileUser = { id: string; name: string; email: string };
type SessionStatus = 'loading' | 'signed-out' | 'signed-in' | 'preview';
type SessionContextValue = {
  status: SessionStatus;
  user: MobileUser | null;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (name: string, email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
};

const Context = createContext<SessionContextValue>({
  status: preview ? 'preview' : 'loading', user: null,
  signIn: async () => {}, signUp: async () => {}, signOut: async () => {},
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

  async function signUp(name: string, email: string, password: string) {
    await api('/api/auth/register', { method: 'POST', body: JSON.stringify({ name: name.trim(), email: email.trim(), password }) });
    await signIn(email, password);
  }

  async function signOut() {
    await clearAccessToken();
    setUser(null); setStatus(preview ? 'preview' : 'signed-out');
  }

  return <Context.Provider value={{ status, user, signIn, signUp, signOut }}>{children}</Context.Provider>;
}

export const useSession = () => useContext(Context);
