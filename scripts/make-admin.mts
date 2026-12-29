/** Gives the administrator role to an existing account: npm run make-admin -- person@example.com */
import { connect } from './connect';

const email = process.argv[2]?.trim().toLowerCase();
if (!email) { console.error('Usage: npm run make-admin -- person@example.com'); process.exit(1); }
const db = await connect();
try {
  await db.query('begin');
  const { rows } = await db.query(`update public.profiles p set role = 'admin' where lower(email) = $1
    and not exists (select 1 from public.payments y join public.cooperatives c on c.id = y.cooperative_id where c.owner_id = p.id) returning id`, [email]);
  if (!rows.length) throw new Error('No account with this address, or the account already has invoices as a client. Create a separate account for administration.');
  // Administrators are not clients: the empty business created at registration is removed.
  await db.query('delete from public.cooperatives where owner_id = $1', [rows[0].id]);
  await db.query('commit');
  console.log(`${email} is now an administrator.`);
} catch (error) {
  await db.query('rollback');
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
} finally {
  await db.end();
}
