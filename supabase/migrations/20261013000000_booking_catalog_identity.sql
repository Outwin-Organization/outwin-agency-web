-- Stable catalog identity. Labels remain editable; financial snapshots remain immutable.
begin;

alter table public.services add column if not exists service_key text;
create unique index if not exists services_service_key_unique
  on public.services(service_key) where service_key is not null;

-- Adopt only unambiguous exact historical names; preserve all existing service rows.
do $$
declare
  definition record;
  candidates uuid[];
begin
  for definition in select * from (values
    ('video', 'ريلز ومحتوى سوشيال', 'Video/Reels', array['إنتاج فيديو', 'ريلز ومحتوى سوشيال', 'Video', 'Video/Reels', 'Reels']),
    ('podcast', 'بودكاست', 'Podcast', array['بودكاست', 'Podcast']),
    ('product', 'تصوير منتجات', 'Product photography', array['تصوير منتجات', 'Product photography', 'Product Photography']),
    ('interview', 'مقابلات وبرامج حوارية', 'Interviews', array['مقابلات وبرامج حوارية', 'برنامج حواري ومقابلات', 'Interview', 'Interviews']),
    ('brand', 'إعلان تجاري', 'Commercial', array['إعلان تجاري', 'محتوى للبراندات', 'Brand', 'Commercial']),
    ('photo', 'تصوير فوتوغرافي', 'Photography', array['تصوير فوتوغرافي', 'Photography', 'Photo']),
    ('photographer_rental', 'تأجير للمصورين', 'Photographer rental', array['تأجير للمصورين', 'Photographer rental']),
    ('other', 'خدمة الاستوديو', 'Studio service', array['خدمة الاستوديو', 'Studio service'])
  ) as definitions(key, name_ar, name_en, aliases)
  loop
    if not exists(select 1 from public.services where service_key = definition.key) then
      select array_agg(id) into candidates from public.services
        where service_key is null
          and (service_name_ar = any(definition.aliases) or service_name_en = any(definition.aliases));
      if cardinality(candidates) = 1 then
        update public.services set service_key = definition.key where id = candidates[1];
      else
        insert into public.services(service_key, service_name_ar, service_name_en)
          values(definition.key, definition.name_ar, definition.name_en);
      end if;
    end if;
  end loop;
end;
$$;

alter table public.bookings
  add column if not exists space_type_id uuid references public.space_types(id) on delete restrict,
  add column if not exists service_id uuid references public.services(id) on delete restrict,
  add column if not exists setup_id uuid references public.setups(id) on delete restrict,
  add column if not exists session_price_config_id uuid references public.price_config(id) on delete restrict;
alter table public.invoice_items
  add column if not exists price_config_id uuid references public.price_config(id) on delete restrict;
create index if not exists bookings_space_type_id_idx on public.bookings(space_type_id);
create index if not exists bookings_service_id_idx on public.bookings(service_id);
create index if not exists bookings_setup_id_idx on public.bookings(setup_id);
create index if not exists bookings_session_price_config_id_idx on public.bookings(session_price_config_id);
create index if not exists invoice_items_price_config_id_idx on public.invoice_items(price_config_id);

create or replace function public.booking_catalog_reference_id(catalog text, reference text)
returns uuid language plpgsql stable set search_path = '' as $$
declare
  matches uuid[];
  canonical text := reference;
begin
  if reference is null or btrim(reference) = '' then return null; end if;
  if catalog = 'services' then
    canonical := case lower(replace(btrim(reference), '-', '_'))
      when 'reels' then 'video' when 'social' then 'video'
      when 'social_media' then 'video' when 'podcast_show' then 'podcast'
      when 'products' then 'product' when 'product_photography' then 'product'
      when 'photography_products' then 'product' when 'interviews' then 'interview'
      when 'talk_show' then 'interview' when 'commercial' then 'brand'
      when 'commercial_ad' then 'brand' when 'tvc' then 'brand'
      else lower(replace(btrim(reference), '-', '_')) end;
    select array_agg(id) into matches from public.services where id::text = reference;
    if cardinality(matches) = 1 then return matches[1]; end if;
    select array_agg(id) into matches from public.services where service_key = canonical;
    if cardinality(matches) = 1 then return matches[1]; end if;
    select array_agg(id) into matches from public.services
      where service_name_ar = reference or service_name_en = reference;
  elsif catalog = 'space_types' then
    select array_agg(id) into matches from public.space_types where id::text = reference;
    if cardinality(matches) = 1 then return matches[1]; end if;
    select array_agg(id) into matches from public.space_types where space_key = reference;
    if cardinality(matches) = 1 then return matches[1]; end if;
    select array_agg(id) into matches from public.space_types
      where space_name_ar = reference or space_name_en = reference;
  elsif catalog = 'setups' then
    select array_agg(id) into matches from public.setups where id::text = reference;
    if cardinality(matches) = 1 then return matches[1]; end if;
    select array_agg(id) into matches from public.setups where setup_key = reference;
    if cardinality(matches) = 1 then return matches[1]; end if;
    select array_agg(id) into matches from public.setups
      where setup_name_ar = reference or setup_name_en = reference;
  else
    raise exception 'Unsupported booking catalog';
  end if;
  if cardinality(matches) = 1 then return matches[1]; end if;
  return null;
end;
$$;

create or replace function public.booking_session_price_key(session_reference text)
returns text language sql immutable set search_path = '' as $$
  select case session_reference
    when 'reels-space-only' then 'session_video_space_only_hourly'
    when 'reels-basic' then 'session_video_basic_hourly'
    when 'reels-professional' then 'session_video_professional_hourly'
    when 'podcast-solo' then 'session_podcast_solo_hourly'
    when 'podcast-duo' then 'session_podcast_duo_hourly'
    when 'podcast-pro' then 'session_podcast_pro_hourly'
    when 'product-space-only' then 'session_product_space_only_hourly'
    when 'product-basic' then 'session_product_basic_hourly'
    when 'product-professional' then 'session_product_professional_hourly'
    when 'interview-basic' then 'session_interview_basic_hourly'
    when 'interview-professional' then 'session_interview_professional_hourly'
    when 'commercial-professional' then 'session_brand_professional_hourly'
    when 'commercial-custom' then 'session_brand_premium_hourly'
    when 'outdoor-basic' then 'session_outdoor_basic_hourly'
    when 'outdoor-professional' then 'session_outdoor_professional_hourly'
    else session_reference end;
$$;

-- Add references without rewriting labels, snapshots, prices, or issued invoice content.
update public.bookings set
  space_type_id = public.booking_catalog_reference_id('space_types', space_type),
  service_id = public.booking_catalog_reference_id('services', service_type),
  setup_id = public.booking_catalog_reference_id('setups', setup_type),
  session_price_config_id = (
    select id from public.price_config where key = public.booking_session_price_key(session_key)
  );
-- Equality-based availability reads use the space UUID. Do not bypass any existing
-- overlap constraint: inconsistent legacy overlaps must be resolved before rollout.
update public.bookings as booking set space_type = case
  when space.space_key = 'outdoor' then 'outdoor' else booking.space_type_id::text end
  from public.space_types as space where booking.space_type_id = space.id;
update public.blocked_slots as slot set space_type = case
  when space.space_key = 'outdoor' then 'outdoor' else space.id::text end
  from public.space_types as space
  where public.booking_catalog_reference_id('space_types', slot.space_type) = space.id;
-- Issued invoices are immutable. Even metadata-only UPDATEs may be protected by
-- existing installations' invoice guards, so only drafts receive a backfill.
update public.invoice_items as item set price_config_id = (
  select id from public.price_config where key = public.booking_session_price_key(item_key)
) where exists(select 1 from public.invoices as invoice
  where invoice.id = item.invoice_id and invoice.status = 'draft');

create or replace function public.sync_booking_catalog_identity()
returns trigger language plpgsql set search_path = '' as $$
declare
  resolved uuid;
begin
  if TG_OP = 'INSERT' then
    resolved := public.booking_catalog_reference_id('space_types', new.space_type);
    if resolved is not null and new.space_type_id is not null and resolved <> new.space_type_id then
      raise exception 'Space reference does not match space_type_id' using errcode = '23514';
    end if;
    resolved := public.booking_catalog_reference_id('services', new.service_type);
    if resolved is not null and new.service_id is not null and resolved <> new.service_id then
      raise exception 'Service reference does not match service_id' using errcode = '23514';
    end if;
    resolved := public.booking_catalog_reference_id('setups', new.setup_type);
    if resolved is not null and new.setup_id is not null and resolved <> new.setup_id then
      raise exception 'Setup reference does not match setup_id' using errcode = '23514';
    end if;
    resolved := (select id from public.price_config where key = public.booking_session_price_key(new.session_key));
    if resolved is not null and new.session_price_config_id is not null and resolved <> new.session_price_config_id then
      raise exception 'Session reference does not match session_price_config_id' using errcode = '23514';
    end if;
    new.space_type_id := coalesce(new.space_type_id, public.booking_catalog_reference_id('space_types', new.space_type));
    new.service_id := coalesce(new.service_id, public.booking_catalog_reference_id('services', new.service_type));
    new.setup_id := coalesce(new.setup_id, public.booking_catalog_reference_id('setups', new.setup_type));
    new.session_price_config_id := coalesce(new.session_price_config_id,
      (select id from public.price_config where key = public.booking_session_price_key(new.session_key)));
  else
    if new.space_type is distinct from old.space_type then
      resolved := public.booking_catalog_reference_id('space_types', new.space_type);
      if new.space_type_id is distinct from old.space_type_id and new.space_type_id is not null and new.space_type_id is distinct from resolved then
        raise exception 'Space reference does not match space_type_id' using errcode = '23514';
      end if;
      new.space_type_id := resolved;
    end if;
    if new.service_type is distinct from old.service_type then
      resolved := public.booking_catalog_reference_id('services', new.service_type);
      if new.service_id is distinct from old.service_id and new.service_id is not null and new.service_id is distinct from resolved then
        raise exception 'Service reference does not match service_id' using errcode = '23514';
      end if;
      new.service_id := resolved;
    end if;
    if new.setup_type is distinct from old.setup_type then
      resolved := public.booking_catalog_reference_id('setups', new.setup_type);
      if new.setup_id is distinct from old.setup_id and new.setup_id is not null and new.setup_id is distinct from resolved then
        raise exception 'Setup reference does not match setup_id' using errcode = '23514';
      end if;
      new.setup_id := resolved;
    end if;
    if new.session_key is distinct from old.session_key then
      resolved := (select id from public.price_config where key = public.booking_session_price_key(new.session_key));
      if new.session_price_config_id is distinct from old.session_price_config_id and new.session_price_config_id is not null and new.session_price_config_id is distinct from resolved then
        raise exception 'Session reference does not match session_price_config_id' using errcode = '23514';
      end if;
      new.session_price_config_id := resolved;
    end if;
  end if;
  -- Keep scalar compatibility for availability queries and older readers.
  if new.space_type_id is not null then
    new.space_type := case when (select space_key from public.space_types where id = new.space_type_id) = 'outdoor'
      then 'outdoor' else new.space_type_id::text end;
  end if;
  if new.service_id is not null then
    new.service_type := (select coalesce(service_key, id::text) from public.services where id = new.service_id);
  end if;
  if new.setup_id is not null then new.setup_type := new.setup_id::text; end if;
  resolved := (select id from public.price_config where key = public.booking_session_price_key(new.session_key));
  if resolved is not null and new.session_price_config_id is not null and resolved <> new.session_price_config_id then
    raise exception 'Session reference does not match session_price_config_id' using errcode = '23514';
  end if;
  return new;
end;
$$;
drop trigger if exists sync_booking_catalog_identity on public.bookings;
create trigger sync_booking_catalog_identity
  before insert or update of space_type, service_type, setup_type, session_key,
    space_type_id, service_id, setup_id, session_price_config_id
  on public.bookings for each row execute function public.sync_booking_catalog_identity();

create or replace function public.sync_blocked_slot_space_identity()
returns trigger language plpgsql set search_path = '' as $$
declare canonical_id uuid;
begin
  if new.space_type is distinct from 'outdoor' then
    canonical_id := public.booking_catalog_reference_id('space_types', new.space_type);
    if canonical_id is not null then
      new.space_type := case when (select space_key from public.space_types where id = canonical_id) = 'outdoor'
        then 'outdoor' else canonical_id::text end;
    end if;
  end if;
  return new;
end;
$$;
drop trigger if exists sync_blocked_slot_space_identity on public.blocked_slots;
create trigger sync_blocked_slot_space_identity before insert or update of space_type
  on public.blocked_slots for each row execute function public.sync_blocked_slot_space_identity();

create or replace function public.sync_invoice_item_price_identity()
returns trigger language plpgsql set search_path = '' as $$
declare resolved uuid;
begin
  resolved := (select id from public.price_config where key = public.booking_session_price_key(new.item_key));
  if TG_OP = 'INSERT' then
    if resolved is not null and new.price_config_id is not null and resolved <> new.price_config_id then
      raise exception 'Invoice item reference does not match price_config_id' using errcode = '23514';
    end if;
    new.price_config_id := coalesce(new.price_config_id,
      resolved);
  elsif new.item_key is distinct from old.item_key then
    if new.price_config_id is distinct from old.price_config_id and new.price_config_id is not null and new.price_config_id is distinct from resolved then
      raise exception 'Invoice item reference does not match price_config_id' using errcode = '23514';
    end if;
    new.price_config_id := resolved;
  elsif resolved is not null and new.price_config_id is not null and resolved <> new.price_config_id then
    raise exception 'Invoice item reference does not match price_config_id' using errcode = '23514';
  end if;
  return new;
end;
$$;
drop trigger if exists sync_invoice_item_price_identity on public.invoice_items;
create trigger sync_invoice_item_price_identity
  before insert or update of item_key, price_config_id on public.invoice_items
  for each row execute function public.sync_invoice_item_price_identity();

-- Catalog revisions invalidate draft provenance through the existing requirements
-- version comparison. Issued invoices and their item snapshots are never rewritten.
create or replace function public.invalidate_booking_catalog_requirements()
returns trigger language plpgsql set search_path = '' as $$
declare
  names_changed boolean;
  pricing_changed boolean;
begin
  if TG_TABLE_NAME = 'price_config' then
    if TG_OP = 'INSERT' then
      names_changed := true;
      pricing_changed := true;
    else
      names_changed := new.name_ar is distinct from old.name_ar or new.name_en is distinct from old.name_en;
      pricing_changed := new.price is distinct from old.price or new.is_active is distinct from old.is_active;
    end if;
    if not names_changed and not pricing_changed then return new; end if;
    update public.bookings as booking set
      requirements_version = coalesce(booking.requirements_version, 1) + 1,
      requirements_snapshot = case when jsonb_typeof(booking.requirements_snapshot) = 'object'
        then jsonb_set(booking.requirements_snapshot, '{version}', to_jsonb(coalesce(booking.requirements_version, 1) + 1))
        else booking.requirements_snapshot end
    where
      -- Package prices stay pinned. Only their edited names invalidate drafts.
      (names_changed and (booking.session_price_config_id = new.id
        or public.booking_session_price_key(booking.session_key) = new.key
        or booking.requirements_snapshot #>> '{session,price_config_id}' = new.id::text
        or public.booking_session_price_key(booking.requirements_snapshot #>> '{session,key}') = new.key))
      or exists(select 1 from jsonb_array_elements(case
          when jsonb_typeof(booking.requirements_snapshot->'addons') = 'array'
            then booking.requirements_snapshot->'addons' else '[]'::jsonb end) as addon
        where addon->>'price_config_id' = new.id::text
          or (addon->'price_keys') ? new.key)
      -- Legacy booking requirements and supplementary services not in addons.
      or (booking.custom_teleprompter and new.key = 'teleprompter_session')
      or (booking.custom_gimbal and new.key = 'gimbal_slider_session')
      or (booking.custom_extra_lighting and new.key = 'rgb_lighting')
      or (coalesce(booking.custom_cameras, '') not in ('', '0') and new.key = 'extra_camera_session')
      or (new.key = 'script_writing' and booking.script_status in ('need_script', 'need_help'))
      or (new.key = 'script_review' and booking.script_status = 'review')
      or (booking.needs_editing = 'yes' and
        ((new.key = 'editing_video_full' and booking.editing_type in ('full_video', 'full-video'))
        or (new.key = 'editing_podcast_full' and booking.editing_type in ('podcast', 'podcast_ep', 'podcast-ep'))
        or (new.key = 'editing_reel_basic' and coalesce(booking.editing_type, 'reels') in ('reels', 'reel'))))
      or (new.key = 'overtime_hourly' and coalesce(booking.overtime_hours, 0) > 0)
      or (new.key = 'no_portfolio_fee_percentage' and booking.no_portfolio_fee);
  elsif TG_TABLE_NAME = 'space_types' then
    if new.space_name_ar is not distinct from old.space_name_ar
      and new.space_name_en is not distinct from old.space_name_en then return new; end if;
    update public.bookings as booking set
      requirements_version = coalesce(booking.requirements_version, 1) + 1,
      requirements_snapshot = case when jsonb_typeof(booking.requirements_snapshot) = 'object'
        then jsonb_set(booking.requirements_snapshot, '{version}', to_jsonb(coalesce(booking.requirements_version, 1) + 1))
        else booking.requirements_snapshot end
    where booking.space_type_id = new.id;
  elsif TG_TABLE_NAME = 'services' then
    if new.service_name_ar is not distinct from old.service_name_ar
      and new.service_name_en is not distinct from old.service_name_en then return new; end if;
    update public.bookings as booking set
      requirements_version = coalesce(booking.requirements_version, 1) + 1,
      requirements_snapshot = case when jsonb_typeof(booking.requirements_snapshot) = 'object'
        then jsonb_set(booking.requirements_snapshot, '{version}', to_jsonb(coalesce(booking.requirements_version, 1) + 1))
        else booking.requirements_snapshot end
    where booking.service_id = new.id;
  elsif TG_TABLE_NAME = 'setups' then
    if new.setup_name_ar is not distinct from old.setup_name_ar
      and new.setup_name_en is not distinct from old.setup_name_en then return new; end if;
    update public.bookings as booking set
      requirements_version = coalesce(booking.requirements_version, 1) + 1,
      requirements_snapshot = case when jsonb_typeof(booking.requirements_snapshot) = 'object'
        then jsonb_set(booking.requirements_snapshot, '{version}', to_jsonb(coalesce(booking.requirements_version, 1) + 1))
        else booking.requirements_snapshot end
    where booking.setup_id = new.id;
  end if;
  return new;
end;
$$;
drop trigger if exists invalidate_booking_price_requirements on public.price_config;
create trigger invalidate_booking_price_requirements after insert or update of name_ar, name_en, price, is_active
  on public.price_config for each row execute function public.invalidate_booking_catalog_requirements();
drop trigger if exists invalidate_booking_space_requirements on public.space_types;
create trigger invalidate_booking_space_requirements after update of space_name_ar, space_name_en
  on public.space_types for each row execute function public.invalidate_booking_catalog_requirements();
drop trigger if exists invalidate_booking_service_requirements on public.services;
create trigger invalidate_booking_service_requirements after update of service_name_ar, service_name_en
  on public.services for each row execute function public.invalidate_booking_catalog_requirements();
drop trigger if exists invalidate_booking_setup_requirements on public.setups;
create trigger invalidate_booking_setup_requirements after update of setup_name_ar, setup_name_en
  on public.setups for each row execute function public.invalidate_booking_catalog_requirements();

revoke all on function public.booking_catalog_reference_id(text, text) from public;
revoke all on function public.booking_session_price_key(text) from public;
revoke all on function public.sync_booking_catalog_identity() from public;
revoke all on function public.sync_invoice_item_price_identity() from public;
revoke all on function public.sync_blocked_slot_space_identity() from public;
revoke all on function public.invalidate_booking_catalog_requirements() from public;
grant execute on function public.booking_catalog_reference_id(text, text) to authenticated, service_role;
grant execute on function public.booking_session_price_key(text) to authenticated, service_role;

commit;
