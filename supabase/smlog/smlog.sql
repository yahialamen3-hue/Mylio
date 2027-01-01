-- Mylio social media time: each row is one "app opened" (o) or "app closed" (c) sent by an iPhone Shortcuts automation.
-- d = random id made by Mylio on the phone (no name, no number). Rows older than 60 days are removed by the function.
create table if not exists sm_ev (
  id bigint generated always as identity primary key,
  d text not null,
  a text not null,
  e text not null check (e in ('o','c')),
  at timestamptz not null default now()
);
create index if not exists sm_ev_d_at on sm_ev (d, at);
alter table sm_ev enable row level security;          -- no policies: only the function (service role) writes
grant select, insert, delete on sm_ev to service_role; -- new projects don't grant this by default

-- Mylio reads its own events (needs the id)
create or replace function sm_get(p_d text, p_from timestamptz)
returns table (a text, e text, at timestamptz)
language sql stable security definer set search_path = public as $$
  select a, e, at from sm_ev
  where d = p_d and length(p_d) >= 16 and at >= p_from
  order by at limit 20000
$$;
revoke all on function sm_get(text, timestamptz) from public;
grant execute on function sm_get(text, timestamptz) to anon;
