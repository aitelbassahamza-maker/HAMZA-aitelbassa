/** The browser never talks to Supabase itself, so scripts on the page have no reason to read the session. */
export const cookieOptions = { httpOnly: true, sameSite: 'lax' as const, path: '/', secure: (process.env.SITE_URL || process.env.RENDER_EXTERNAL_URL || '').startsWith('https://') };
