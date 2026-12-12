begin;
-- Optional private QR. No owner contact, family data or finder identity in public responses.
create table if not exists public.finder_tags (
 id uuid primary key default gen_random_uuid(),
 creator uuid not null references auth.users(id) on delete cascade,
 pet_key text not null check(length(pet_key) between 1 and 150),
 pet text not null check(length(pet) between 1 and 150),
 lost boolean not null default false,
 scanned timestamptz,
 reports jsonb not null default '[]'::jsonb,
 unique(creator,pet_key)
);
alter table public.finder_tags enable row level security;
revoke all on public.finder_tags from public,anon,authenticated;
create or replace function public.manage_finder(op text, k text, n text default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid(); item public.finder_tags;
begin
 if uid is null then raise exception 'sign in'; end if;
 if op='create' then
 insert into public.finder_tags(creator,pet_key,pet) values(uid,k,n) on conflict(creator,pet_key) do update set pet=excluded.pet;
 elsif op='lost' or op='home' then
 update public.finder_tags set lost=(op='lost') where creator=uid and pet_key=k;
 elsif op='clear' then update public.finder_tags set reports='[]'::jsonb,scanned=null where creator=uid and pet_key=k;
 elsif op='delete' then delete from public.finder_tags where creator=uid and pet_key=k;
 end if;
 select * into item from public.finder_tags where creator=uid and pet_key=k;
 if not found then return null; end if;
 return to_jsonb(item)-'creator';
end $$;
create or replace function public.open_finder(token uuid, message text default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare item public.finder_tags;
begin
 select * into item from public.finder_tags where id=token for update;
 if not found then return null; end if;
 if message is not null then
  if length(btrim(message)) not between 1 and 400 or (item.reports->0->>'at')::timestamptz>now()-interval '30 seconds' then raise exception 'invalid or too frequent'; end if;
  update public.finder_tags set reports=(select jsonb_agg(v order by n) from jsonb_array_elements(jsonb_build_array(jsonb_build_object('at',now(),'text',message))||item.reports) with ordinality as x(v,n) where n<=20) where id=token;
 elsif item.scanned is null or item.scanned<now()-interval '1 minute' then
  update public.finder_tags set scanned=now() where id=token;
 end if;
 return jsonb_build_object('pet',item.pet,'lost',item.lost);
end $$;
revoke all on function public.manage_finder(text,text,text) from public,anon;
grant execute on function public.manage_finder(text,text,text) to authenticated;
revoke all on function public.open_finder(uuid,text) from public;
grant execute on function public.open_finder(uuid,text) to anon,authenticated;
commit;
