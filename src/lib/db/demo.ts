import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import { PGlite } from '@electric-sql/pglite';
import { makeSql, type Database } from './types';
import { bootstrap } from './bootstrap';

// One embedded database per process, shared by every bundle that Next.js creates.
const store = globalThis as typeof globalThis & { __cdbDemo?: Promise<PGlite> };

export const demoDir = () => path.resolve(/* turbopackIgnore: true */ process.cwd(), process.env.DEMO_DATA_DIR || '.data');

async function open() {
  await mkdir(demoDir(), { recursive: true });
  return bootstrap(path.join(demoDir(), 'pg'));
}

export const demoDatabase: Database = {
  async transaction(work) {
    const db = await (store.__cdbDemo ??= open());
    return db.transaction((tx) => work(makeSql((text, params) => tx.query(text, params as unknown[]))));
  },
};
