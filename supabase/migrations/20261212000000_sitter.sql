-- Only the explicitly typed handover, never the owner's stored pet or family record.
begin;
create table if not exists public.sitter_passes (
 code uuid primary key default gen_random_uuid(),
 creator uuid not null references auth.users(id) on delete cascade,
 guest uuid references auth.users(id) on delete cascade,
 pet text not null check(length(pet) between 1 and 150),
 instructions text not null check(length(instructions) between 1 and 2000),
 expires timestamptz not null,
 events jsonb not null default '[]'::jsonb
);
alter table public.sitter_passes enable row level security;
revoke all on public.sitter_passes from public, anon, authenticated;
create index if not exists sitter_creator on public.sitter_passes(creator);
create index if not exists sitter_guest on public.sitter_passes(guest);
create or replace function public.sitter_manage(op text, token uuid default null, pet_name text default null, notes text default null, days integer default null, task_no integer default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid(); p public.sitter_passes; result jsonb;
begin
 if uid is null then raise exception 'sign in'; end if;
 delete from public.sitter_passes where creator=uid and expires<=now();
 if op='create' then
  if days is null or days not between 1 and 30 or btrim(notes)='' or btrim(pet_name)='' then raise exception 'invalid pass'; end if;
  insert into public.sitter_passes(creator,pet,instructions,expires)
   values(uid,pet_name,notes,now()+days*interval '24 hours');
 elsif op='claim' then
  update public.sitter_passes set guest=uid where code=token and creator<>uid and guest is null and expires>now();
  if not found then raise exception 'unavailable'; end if;
 elsif op='revoke' then
  delete from public.sitter_passes where code=token and creator=uid;
 elsif op='done' then
  select * into p from public.sitter_passes where guest=uid and code=token and expires>now() for update;
  if not found or task_no is null or task_no<0 or task_no>=cardinality(string_to_array(p.instructions,chr(10))) then raise exception 'unavailable'; end if;
  if not exists(select 1 from jsonb_array_elements(p.events) e where (e->>'task')::integer=task_no and (e->>'at')::timestamptz>now()-interval '1 minute') then
   update public.sitter_passes set events=(select jsonb_agg(v order by n) from jsonb_array_elements(jsonb_build_array(jsonb_build_object('task',task_no,'at',now()))||p.events) with ordinality as x(v,n) where n<=100) where code=token;
  end if;
 elsif op is distinct from 'list' then raise exception 'invalid operation'; end if;
 select coalesce(jsonb_agg(jsonb_build_object('code',code,'owner',creator=uid,'taken',guest is not null,'pet',pet,'notes',instructions,'expires',expires,'events',events) order by expires),'[]'::jsonb)
 into result from public.sitter_passes where (creator=uid or guest=uid) and expires>now();
 return result;
end $$;
revoke all on function public.sitter_manage(text,uuid,text,text,integer,integer) from public,anon;
grant execute on function public.sitter_manage(text,uuid,text,text,integer,integer) to authenticated;
commit;
