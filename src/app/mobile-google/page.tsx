import { redirect } from 'next/navigation';
import GoogleSignInStart from './start';

export default async function MobileGooglePage({ searchParams }: {
  searchParams: Promise<{ callbackUrl?: string | string[] }>;
}) {
  const query = await searchParams;
  const callbackUrl = typeof query.callbackUrl === 'string' ? query.callbackUrl : '';
  let parsed: URL;
  try { parsed = new URL(callbackUrl, 'https://flowlary.invalid'); }
  catch { redirect('/login'); }
  if (parsed.origin !== 'https://flowlary.invalid' || parsed.pathname !== '/api/mobile/auth/google/complete') redirect('/login');
  const state = parsed.searchParams.get('state') ?? '';
  const challenge = parsed.searchParams.get('challenge') ?? '';
  const redirectUri = parsed.searchParams.get('redirect_uri') ?? '';
  let appRedirect: URL;
  try { appRedirect = new URL(redirectUri); }
  catch { redirect('/login'); }
  const standaloneRedirect = appRedirect.protocol === 'flowlary:' && appRedirect.hostname === 'auth' && appRedirect.pathname === '/callback';
  const expoGoRedirect = (appRedirect.protocol === 'exp:' || appRedirect.protocol === 'exps:') && !!appRedirect.hostname && appRedirect.pathname === '/--/auth/callback';
  if (!/^[a-f0-9]{64}$/i.test(state) || !/^[a-f0-9]{64}$/i.test(challenge) || (!standaloneRedirect && !expoGoRedirect)) redirect('/login');

  return <GoogleSignInStart callbackUrl={parsed.pathname + parsed.search} />;
}
