// Run with @electric-sql/pglite installed in a temporary directory and set
// OUTWIN_PGLITE_MODULE to that module's absolute path. No application dependency.
const { PGlite } = require(process.env.OUTWIN_PGLITE_MODULE || '@electric-sql/pglite');
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');

(async () => {
  const db = new PGlite();
  const tables = [
    'bookings', 'customers', 'blocked_slots', 'invoices', 'invoice_items',
    'invoice_history', 'payments', 'account_manager_assignments', 'assignments',
    'content_productions', 'crew_groups', 'manager_profiles', 'internal_messages',
    'meeting_notes', 'reports', 'whatsapp_logs', 'audit_logs', 'cron_job_logs',
    'customer_types', 'booking_statuses', 'payment_statuses', 'payment_methods',
    'space_types', 'time_slots', 'setups', 'services', 'price_config',
  ];
  const ids = {
    studio_manager: '00000000-0000-0000-0000-000000000001',
    account_manager: '00000000-0000-0000-0000-000000000002',
    management: '00000000-0000-0000-0000-000000000003',
  };
  await db.exec(`
    create role authenticated; create role anon; create role service_role bypassrls;
    create schema auth;
    create function auth.uid() returns uuid language sql as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
    create function auth.role() returns text language sql as $$ select nullif(current_setting('request.jwt.claim.role', true), '') $$;
    grant usage on schema public, auth to authenticated, anon, service_role;
    create table public.profiles(id uuid primary key, role text);
    insert into public.profiles values ${Object.entries(ids).map(([role, id]) => `('${id}', '${role}')`).join(',')};
  `);
  for (const table of tables) {
    await db.exec(`create table public.${table}(id integer primary key, note text);
      insert into public.${table} values(1, 'original');
      alter table public.${table} enable row level security;
      create policy legacy_allow_all on public.${table} for all to authenticated, anon using (true) with check (true);
      grant select, insert, update, delete on public.${table} to authenticated, anon, service_role;`);
  }
  await db.exec(`grant select, insert, update, delete on public.profiles to authenticated, service_role;
    create policy legacy_profile on public.profiles for all to authenticated using(true) with check(true);
    create function public.legacy_invoice_rpc() returns void language sql security definer as $$ update public.invoices set note = 'rpc' where id=1 $$;
    create function public.legacy_role_rpc() returns void language sql security definer as $$ update public.profiles set role='studio_manager' where id='${ids.account_manager}' $$;`);
  const migration = fs.readFileSync(path.join(__dirname, '../migrations/20261009000000_studio_dashboard_permissions.sql'), 'utf8');
  await db.exec(migration);
  await db.exec(migration);
  async function role(name, dbRole = 'authenticated') {
    await db.exec(`reset role; set request.jwt.claim.sub='${ids[name] || ''}'; set request.jwt.claim.role='${dbRole}'; set role ${dbRole};`);
  }
  async function denies(sql) {
    await assert.rejects(db.query(sql), error => error.code === '42501');
  }
  await role('account_manager');
  for (const table of tables) {
    assert.equal((await db.query(`select * from public.${table}`)).rows.length, 1);
    assert.equal((await db.query(`update public.${table} set note='illegal' where id=1 returning id`)).rows.length, 0);
    assert.equal((await db.query(`delete from public.${table} where id=1 returning id`)).rows.length, 0);
    await denies(`insert into public.${table} values(2, 'illegal')`);
  }
  await denies('select public.legacy_invoice_rpc()');
  await denies('select public.legacy_role_rpc()');
  await role('management');
  assert.equal((await db.query('select * from public.invoices')).rows.length, 0);
  await denies('insert into public.bookings values(2, \'illegal\')');
  await role('studio_manager');
  for (const table of tables) {
    assert.equal((await db.query(`update public.${table} set note='manager' where id=1 returning id`)).rows.length, 1);
    await db.query(`insert into public.${table} values(2, 'manager')`);
    assert.equal((await db.query(`delete from public.${table} where id=2 returning id`)).rows.length, 1);
  }
  await db.query('select public.legacy_invoice_rpc()');
  await role('', 'service_role');
  await db.query("insert into public.bookings values(3, 'public booking')");
  await role('', 'anon');
  assert.equal((await db.query('select * from public.price_config')).rows.length, 1);
  await denies('insert into public.invoices values(4, \'illegal\')');
  await db.close();
  console.log('PASS: migration applied twice; 28 tables enforce staff read/manager write; definer RPCs and role escalation blocked; service-role public booking and anonymous catalog reads preserved.');
})().catch(error => { console.error(error.message); process.exitCode = 1; });
