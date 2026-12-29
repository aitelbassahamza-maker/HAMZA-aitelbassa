import { redirect } from 'next/navigation';
import type { NextRequest } from 'next/server';
import { auth } from '@/lib/auth';
import { isLocale, defaultLocale } from '@/lib/i18n/config';

/** Target of the links in Supabase e-mails (see docs/DEPLOYMENT.md) and of the demo reset link. */
export async function GET(request: NextRequest, { params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale = isLocale(raw) ? raw : defaultLocale;
  const type = request.nextUrl.searchParams.get('type') === 'recovery' ? 'recovery' : 'signup';
  const code = await auth().verifyLink(request.nextUrl.searchParams.get('token_hash') ?? '', type);
  if (code !== 'ok') redirect(`/${locale}/${type === 'recovery' ? 'forgot' : 'login'}?error=expired`);
  redirect(`/${locale}/${type === 'recovery' ? 'reset' : 'enter'}`);
}
