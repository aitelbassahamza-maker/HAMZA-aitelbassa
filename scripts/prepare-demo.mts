/**
 * Creates the empty demo database ahead of time, during the build. This one-off step needs about 700 MB of memory,
 * more than a small server has. The tables and samples are still added at the first start, so their dates stay recent.
 */
import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import { PGlite } from '@electric-sql/pglite';

const dir = path.resolve(process.env.DEMO_DATA_DIR || '.data');
await mkdir(dir, { recursive: true });
const db = await PGlite.create({ dataDir: path.join(dir, 'pg') });
await db.close();
console.log(`Demo database ready in ${dir}`);
