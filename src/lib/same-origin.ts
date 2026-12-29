/** Refuses requests sent by another website. Server actions already have this check; route handlers need it. */
export function sameOrigin(request: Request): boolean {
  const origin = request.headers.get('origin');
  if (!origin) return false;
  const host = request.headers.get('x-forwarded-host') ?? request.headers.get('host');
  try { return new URL(origin).host === host; } catch { return false; }
}
