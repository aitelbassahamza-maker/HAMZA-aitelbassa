import 'server-only';
import { Pool, types } from 'pg';
import { env } from '@/lib/env';
import { makeSql, type Database } from './types';

// Same JavaScript types as the demo database: numbers for bigint/numeric, plain text for dates.
types.setTypeParser(20, Number);
types.setTypeParser(1700, Number);
types.setTypeParser(1082, (value) => value);

const store = globalThis as typeof globalThis & { __cdbPool?: Pool };
const pool = () => (store.__cdbPool ??= new Pool({ connectionString: env.databaseUrl, max: 5 }));

export const postgresDatabase: Database = {
  async transaction(work) {
    const client = await pool().connect();
    try {
      await client.query('begin');
      const result = await work(makeSql((text, params) => client.query(text, params)));
      await client.query('commit');
      return result;
    } catch (error) {
      await client.query('rollback').catch(() => {});
      throw error;
    } finally {
      client.release();
    }
  },
};
