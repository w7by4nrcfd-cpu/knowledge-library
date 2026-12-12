create table if not exists public.academy_events (
  user_id uuid not null references auth.users(id) on delete cascade,
  event_id text not null check (length(event_id) between 1 and 100),
  payload jsonb not null check (jsonb_typeof(payload) = 'object' and payload->>'id' = event_id),
  received_at timestamptz not null default now(),
  primary key (user_id,event_id)
);
alter table public.academy_events enable row level security;
revoke all on public.academy_events from anon;
grant select, insert on public.academy_events to authenticated;
drop policy if exists academy_read_own on public.academy_events;
create policy academy_read_own on public.academy_events for select to authenticated using ((select auth.uid())=user_id);
drop policy if exists academy_insert_own on public.academy_events;
create policy academy_insert_own on public.academy_events for insert to authenticated with check ((select auth.uid())=user_id);
