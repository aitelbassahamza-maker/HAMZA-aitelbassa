import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';
import { cookieOptions } from '@/lib/auth/cookie-options';
import { defaultLocale, isLocale } from '@/lib/i18n/config';

/** Adds the language to the address and keeps the Supabase session fresh. It grants no access. */
export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const isApi = pathname.startsWith('/api/');
  if (!isApi && !isLocale(pathname.split('/')[1])) {
    const saved = request.cookies.get('locale')?.value;
    const locale = isLocale(saved) ? saved : defaultLocale;
    return NextResponse.redirect(new URL(`/${locale}${pathname === '/' ? '' : pathname}${search}`, request.url));
  }

  let response = NextResponse.next({ request });
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (url && key) {
    const supabase = createServerClient(url, key, {
      cookieOptions,
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (list, headers) => {
          for (const { name, value } of list) request.cookies.set(name, value);
          response = NextResponse.next({ request });
          for (const { name, value, options } of list) response.cookies.set(name, value, options);
          for (const [name, value] of Object.entries(headers ?? {})) response.headers.set(name, value);
        },
      },
    });
    await supabase.auth.getClaims();
  }
  if (!isApi) {
    const locale = pathname.split('/')[1];
    if (request.cookies.get('locale')?.value !== locale) {
      response.cookies.set('locale', locale, { path: '/', maxAge: 31536000, sameSite: 'lax' });
    }
  }
  return response;
}

export const config = { matcher: ['/((?!_next/|favicon.ico|icon.png|apple-icon.png|brand/|photos/|robots.txt|sitemap.xml).*)'] };
