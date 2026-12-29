import { getViewer } from '@/lib/auth';
import { asUser } from '@/lib/db';
import { readStored } from '@/lib/storage';

/** Uploaded images are private: the database rules decide who may open each one. */
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const viewer = await getViewer();
  const none = new Response(null, { status: 404 });
  if (!viewer || viewer.status !== 'active' || !/^[0-9a-f-]{36}$/i.test(id)) return none;
  const [file] = await asUser(viewer.id, (sql) => sql<{ path: string; mime: string }>`select path, mime from files where id = ${id}`);
  const data = file && (await readStored(file.path));
  if (!data) return none;
  return new Response(new Uint8Array(data), {
    headers: { 'Content-Type': file.mime, 'Cache-Control': 'private, max-age=3600', 'X-Content-Type-Options': 'nosniff', 'Content-Security-Policy': "default-src 'none'" },
  });
}
