-- Dashboard access: both staff roles read; only studio_manager writes.
-- Restrictive policies also constrain older permissive policies. The write
-- trigger covers SECURITY DEFINER RPCs, which can bypass table RLS.
begin;

create or replace function public.studio_dashboard_role()
returns text
language sql stable security definer
set search_path = ''
as $$
  select role from public.profiles where id = (select auth.uid());
$$;
revoke all on function public.studio_dashboard_role() from public;
grant execute on function public.studio_dashboard_role() to authenticated, service_role;

create or replace function public.enforce_studio_dashboard_write()
returns trigger
language plpgsql security definer
set search_path = ''
as $$
begin
  -- Keep the server-only public booking action and database maintenance working.
  if auth.role() = 'service_role'
     or (auth.uid() is null and auth.role() is null
         and session_user in ('postgres', 'supabase_admin'))
     or (TG_TABLE_NAME = 'profiles' and TG_OP = 'INSERT'
         and auth.uid() is null and auth.role() is null
         and session_user = 'supabase_auth_admin') then
    if TG_OP = 'DELETE' then return OLD; end if;
    return NEW;
  end if;
  if public.studio_dashboard_role() is distinct from 'studio_manager' then
    raise exception 'Only studio_manager can modify dashboard data.' using errcode = '42501';
  end if;
  if TG_OP = 'DELETE' then return OLD; end if;
  return NEW;
end;
$$;
revoke all on function public.enforce_studio_dashboard_write() from public;

do $$
declare
  target text;
  private_tables text[] := array[
    'bookings', 'customers', 'blocked_slots', 'invoices', 'invoice_items',
    'invoice_history', 'payments', 'account_manager_assignments', 'assignments',
    'content_productions', 'crew_groups', 'manager_profiles', 'internal_messages',
    'meeting_notes', 'reports', 'whatsapp_logs', 'audit_logs', 'cron_job_logs'
  ];
  catalog_tables text[] := array[
    'customer_types', 'booking_statuses', 'payment_statuses', 'payment_methods',
    'space_types', 'time_slots', 'setups', 'services', 'price_config'
  ];
begin
  foreach target in array private_tables || catalog_tables || array['profiles'] loop
    if to_regclass(format('public.%I', target)) is null then
      raise exception 'Missing dashboard table: %', target;
    end if;
    execute format('alter table public.%I enable row level security', target);
      execute format('drop policy if exists studio_dashboard_insert_guard on public.%I', target);
      execute format('create policy studio_dashboard_insert_guard on public.%I as restrictive for insert to public with check (public.studio_dashboard_role() = ''studio_manager'')', target);
      execute format('drop policy if exists studio_dashboard_update_guard on public.%I', target);
      execute format('create policy studio_dashboard_update_guard on public.%I as restrictive for update to public using (public.studio_dashboard_role() = ''studio_manager'') with check (public.studio_dashboard_role() = ''studio_manager'')', target);
      execute format('drop policy if exists studio_dashboard_delete_guard on public.%I', target);
      execute format('create policy studio_dashboard_delete_guard on public.%I as restrictive for delete to public using (public.studio_dashboard_role() = ''studio_manager'')', target);
    execute format('drop policy if exists studio_dashboard_manager_access on public.%I', target);
    execute format('create policy studio_dashboard_manager_access on public.%I for all to authenticated using (public.studio_dashboard_role() = ''studio_manager'') with check (public.studio_dashboard_role() = ''studio_manager'')', target);
    execute format('grant select, insert, update, delete on public.%I to authenticated', target);
    execute format('drop trigger if exists studio_dashboard_write_guard on public.%I', target);
    execute format('create trigger studio_dashboard_write_guard before insert or update or delete on public.%I for each row execute function public.enforce_studio_dashboard_write()', target);
  end loop;

  foreach target in array private_tables loop
    execute format('drop policy if exists studio_dashboard_read_guard on public.%I', target);
    execute format('create policy studio_dashboard_read_guard on public.%I as restrictive for select to public using (public.studio_dashboard_role() in (''studio_manager'', ''account_manager''))', target);
    execute format('drop policy if exists studio_dashboard_staff_read on public.%I', target);
    execute format('create policy studio_dashboard_staff_read on public.%I for select to authenticated using (public.studio_dashboard_role() in (''studio_manager'', ''account_manager''))', target);
  end loop;
  -- Both roles can inspect catalogs; anonymous catalog SELECT policies stay intact.
  foreach target in array catalog_tables loop
    execute format('drop policy if exists studio_dashboard_staff_read on public.%I', target);
    execute format('create policy studio_dashboard_staff_read on public.%I for select to authenticated using (public.studio_dashboard_role() in (''studio_manager'', ''account_manager''))', target);
  end loop;
end;
$$;

commit;
