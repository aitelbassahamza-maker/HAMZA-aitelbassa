import 'server-only';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import sharp from 'sharp';
import { asSystem } from '@/lib/db';
import { demoDir } from '@/lib/db/demo';
import { isDemo } from '@/lib/env';
import { supabaseAdmin } from '@/lib/auth/supabase';
import { sniffImage, MAX_UPLOAD_BYTES, type ImageType } from './image';

interface FileStore {
  put(key: string, data: Buffer, mime: string): Promise<void>;
  get(key: string): Promise<Buffer | null>;
}

const local: FileStore = {
  async put(key, data) {
    const target = path.join(demoDir(), 'files', key);
    await mkdir(path.dirname(target), { recursive: true });
    await writeFile(target, data);
  },
  get: (key) => readFile(path.join(demoDir(), 'files', key)).catch(() => null),
};

const BUCKET = 'uploads'; // private bucket, created by scripts/migrate.mts
const supabase: FileStore = {
  async put(key, data, mime) {
    const { error } = await supabaseAdmin().storage.from(BUCKET).upload(key, data, { contentType: mime });
    if (error) throw error;
  },
  async get(key) {
    const { data } = await supabaseAdmin().storage.from(BUCKET).download(key);
    return data ? Buffer.from(await data.arrayBuffer()) : null;
  },
};

const store = () => (isDemo() ? local : supabase);
const MAX_FILES = 200;

export type UploadResult = { id: string } | { error: 'too_big' | 'bad_type' | 'too_many' };

/**
 * Draws the picture again at a reasonable size. This removes hidden data (GPS position, scripts appended
 * to the file), turns the photo the right way up, and leaves only JPG and PNG, which PDF files accept.
 */
async function normalize(received: Buffer): Promise<{ data: Buffer; type: ImageType } | null> {
  try {
    const image = sharp(received, { limitInputPixels: 50_000_000 });
    const { hasAlpha } = await image.metadata();
    const sized = image.rotate().resize(1600, 1600, { fit: 'inside', withoutEnlargement: true });
    return hasAlpha
      ? { data: await sized.png().toBuffer(), type: { mime: 'image/png', ext: 'png' } }
      : { data: await sized.jpeg({ quality: 82 }).toBuffer(), type: { mime: 'image/jpeg', ext: 'jpg' } };
  } catch {
    return null; // starts like an image but cannot be opened
  }
}

/** Checks the real content of the file, stores it privately and records its owner. */
export async function saveImage(coopId: string, kind: 'logo' | 'product', file: File): Promise<UploadResult> {
  if (file.size > MAX_UPLOAD_BYTES) return { error: 'too_big' };
  const received = Buffer.from(await file.arrayBuffer());
  if (!sniffImage(received)) return { error: 'bad_type' };
  const [{ count }] = await asSystem((sql) => sql<{ count: number }>`select count(*)::int as count from files where cooperative_id = ${coopId}`);
  if (count >= MAX_FILES) return { error: 'too_many' };
  const clean = await normalize(received);
  if (!clean) return { error: 'bad_type' };
  const { data, type } = clean;
  const key = `${coopId}/${randomUUID()}.${type.ext}`;
  await store().put(key, data, type.mime);
  const [row] = await asSystem((sql) => sql<{ id: string }>`
    insert into files (cooperative_id, kind, path, mime, size_bytes, original_name)
    values (${coopId}, ${kind}, ${key}, ${type.mime}, ${data.length}, ${file.name.slice(0, 120)}) returning id`);
  return { id: row.id };
}

export const readStored = (key: string) => store().get(key);
