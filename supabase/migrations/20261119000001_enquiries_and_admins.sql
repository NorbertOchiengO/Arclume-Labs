-- ARCLUME LABS: stored enquiries and admin access.
-- Apply once to the dedicated "arclume-labs" Supabase project (never to another project).

create table public.admins (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  email      text not null,
  created_at timestamptz not null default now()
);

create table public.enquiries (
  id                uuid primary key default gen_random_uuid(),
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),
  name              text not null check (char_length(name) between 2 and 120),
  email             text not null check (char_length(email) between 5 and 254),
  organization      text check (char_length(organization) <= 160),
  phone             text check (char_length(phone) <= 30),
  interest          text not null check (char_length(interest) between 1 and 160),
  budget            text check (char_length(budget) <= 80),
  message           text not null check (char_length(message) between 20 and 4000),
  status            text not null default 'new' check (status in ('new', 'in_progress', 'resolved', 'archived')),
  internal_notes    text not null default '' check (char_length(internal_notes) <= 8000),
  notification_sent boolean not null default false,
  ip_hash           text   -- one-way hash, used only to limit spam
);

create index enquiries_status_created_idx on public.enquiries (status, created_at desc);
create index enquiries_ip_hash_created_idx on public.enquiries (ip_hash, created_at desc);

create function public.set_updated_at() returns trigger language plpgsql set search_path = '' as $$
begin new.updated_at = now(); return new; end $$;

create trigger enquiries_set_updated_at before update on public.enquiries
  for each row execute function public.set_updated_at();

-- True only for signed-in users listed in public.admins. Used by every admin policy.
create function public.is_admin() returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.admins where user_id = (select auth.uid()))
$$;
revoke all on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

alter table public.admins enable row level security;
alter table public.enquiries enable row level security;

-- Nobody can read or write through the public API unless they are a listed admin.
revoke all on public.admins, public.enquiries from anon, authenticated;

grant select on public.admins to authenticated;
create policy "admin reads own admin row" on public.admins
  for select to authenticated using (user_id = (select auth.uid()));

grant select, delete on public.enquiries to authenticated;
grant update (status, internal_notes) on public.enquiries to authenticated;  -- nothing else is editable
create policy "admins read enquiries"   on public.enquiries for select to authenticated using (public.is_admin());
create policy "admins update enquiries" on public.enquiries for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "admins delete enquiries" on public.enquiries for delete to authenticated using (public.is_admin());
-- There is deliberately no INSERT policy: enquiries are created only by /api/enquiries with the service role key.
