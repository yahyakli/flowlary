import { redirect } from 'next/navigation';
import MobileGoogleFinish from './screen';

export default async function MobileGoogleFinishPage({ searchParams }: {
  searchParams: Promise<{ redirect_uri?: string | string[] }>;
}) {
  const query = await searchParams;
  const redirectUri = typeof query.redirect_uri === 'string' ? query.redirect_uri : '';
  let callback: URL;
  try { callback = new URL(redirectUri); }
  catch { redirect('/login'); }

  const standaloneRedirect = callback.protocol === 'flowlary:' && callback.hostname === 'auth' && callback.pathname === '/callback';
  const expoGoRedirect = (callback.protocol === 'exp:' || callback.protocol === 'exps:') && !!callback.hostname && callback.pathname === '/--/auth/callback';
  if (!standaloneRedirect && !expoGoRedirect) redirect('/login');

  return <MobileGoogleFinish redirectUri={callback.toString()} />;
}
