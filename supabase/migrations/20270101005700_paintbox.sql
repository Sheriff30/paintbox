-- Paintbox, in its own schema: the Supabase project is shared by the portfolio's apps.
create schema if not exists paintbox;
grant usage on schema paintbox to anon, authenticated, service_role;

create function paintbox.are_colors(p_colors text[]) returns boolean language sql immutable set search_path = '' as $$
  select array_length(p_colors, 1) = 5 and bool_and(coalesce(c ~ '^#[0-9A-F]{6}$', false)) from unnest(p_colors) c
$$;

create table paintbox.palettes (
  id uuid primary key default gen_random_uuid(),
  -- Nobody's, when it came with the app.
  user_id uuid references auth.users on delete cascade,
  name text not null check (char_length(btrim(name)) between 1 and 40),
  mode text not null check (mode in ('random', 'monochrome', 'analogous', 'complementary', 'triadic')),
  colors text[] not null check (paintbox.are_colors(colors)),
  is_public boolean not null default true,
  likes integer not null default 0,
  created_at timestamptz not null default now(),
  -- The same five colours are kept once.
  unique (user_id, colors)
);
create index palettes_new on paintbox.palettes (created_at desc) where is_public;
create index palettes_liked on paintbox.palettes (likes desc, created_at desc) where is_public;

create table paintbox.likes (
  palette uuid not null references paintbox.palettes on delete cascade,
  user_id uuid not null references auth.users on delete cascade,
  primary key (palette, user_id)
);
create index likes_user on paintbox.likes (user_id);

alter table paintbox.palettes enable row level security;
alter table paintbox.likes enable row level security;
create policy "own palettes" on paintbox.palettes for select to authenticated using (user_id = (select auth.uid()));
create policy "own names" on paintbox.palettes for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "own removals" on paintbox.palettes for delete to authenticated using (user_id = (select auth.uid()));
create policy "own likes" on paintbox.likes for select to authenticated using (user_id = (select auth.uid()));
grant select, delete on paintbox.palettes to authenticated;
grant update (name, is_public) on paintbox.palettes to authenticated;
grant select on paintbox.likes to authenticated;

-- Likes are counted as they come and go, so the wall can be sorted by them.
create function paintbox.count_like() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  update paintbox.palettes set likes = likes + case tg_op when 'INSERT' then 1 else -1 end where id = coalesce(new.palette, old.palette);
  return null;
end $$;
create trigger count_like after insert or delete on paintbox.likes for each row execute function paintbox.count_like();

create function paintbox.keep(p_name text, p_mode text, p_colors text[], p_is_public boolean) returns uuid language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid := (select auth.uid());
  v_id uuid;
begin
  if v_user is null then raise exception 'signed out' using errcode = '42501'; end if;
  -- One at a time for each person, so that two at once can't both be the last.
  perform pg_advisory_xact_lock(hashtextextended('paintbox.palettes' || v_user, 0));
  if (select count(*) from paintbox.palettes where user_id = v_user) >= 300 then raise exception 'full' using errcode = 'P0001'; end if;
  insert into paintbox.palettes (user_id, name, mode, colors, is_public) values (v_user, btrim(p_name), p_mode, p_colors, p_is_public)
  on conflict (user_id, colors) do update set name = excluded.name, mode = excluded.mode, is_public = excluded.is_public
  returning id into v_id;
  return v_id;
end $$;

-- The wall: what people showed. Each page is 24, and one more tells whether there is another.
create function paintbox.wall(p_mode text, p_sort text, p_page integer)
returns table (id uuid, name text, mode text, colors text[], author text, likes integer, is_liked boolean, is_mine boolean)
language sql stable security definer set search_path = '' as $$
  select p.id, p.name, p.mode, p.colors, nullif(btrim(left(u.raw_user_meta_data ->> 'display_name', 40)), ''), p.likes,
    exists (select 1 from paintbox.likes l where l.palette = p.id and l.user_id = (select auth.uid())),
    coalesce(p.user_id = (select auth.uid()), false)
  from paintbox.palettes p left join auth.users u on u.id = p.user_id
  where p.is_public and (p_mode = '' or p.mode = p_mode)
  order by case when p_sort = 'liked' then p.likes end desc, p.created_at desc, p.id
  limit 25 offset least(greatest(p_page, 0), 200) * 24
$$;

create function paintbox.like(p_id uuid, p_on boolean) returns void language plpgsql security definer set search_path = '' as $$
declare v_user uuid := (select auth.uid());
begin
  if v_user is null then raise exception 'signed out' using errcode = '42501'; end if;
  if p_on then
    insert into paintbox.likes (palette, user_id) select p.id, v_user from paintbox.palettes p where p.id = p_id and p.is_public on conflict do nothing;
  else
    delete from paintbox.likes where palette = p_id and user_id = v_user;
  end if;
end $$;

revoke execute on all functions in schema paintbox from public;
grant execute on function paintbox.wall to anon, authenticated;
grant execute on function paintbox.keep, paintbox.like to authenticated;
-- The check on the table runs as whoever writes to it.
grant execute on function paintbox.are_colors to authenticated;

insert into paintbox.palettes (name, mode, colors, likes, created_at) values
  ('Peach skin', 'random', '{#F292C7,#00588A,#836F00,#B8EDD9,#003626}', 3, now() - interval '440 hours'),
  ('Honeycomb', 'monochrome', '{#E2DFC4,#B0B070,#847500,#4D4500,#383100}', 40, now() - interval '429 hours'),
  ('Fig', 'analogous', '{#D7E1F7,#A0A2DD,#7159A1,#643E77,#3C203A}', 27, now() - interval '418 hours'),
  ('Clear morning', 'complementary', '{#F6DAC5,#56B4DF,#007CC5,#783D00,#472200}', 14, now() - interval '407 hours'),
  ('Swimming lane', 'triadic', '{#E8F4FF,#A4BE8C,#2C6EAA,#793241,#461D24}', 51, now() - interval '396 hours'),
  ('Bougainvillea', 'random', '{#213700,#9A3EA2,#ABA4F8,#F2E3C3,#005070}', 38, now() - interval '385 hours'),
  ('Apricot jam', 'monochrome', '{#F9E8D1,#D6A65F,#9B6100,#623F00,#3B2100}', 25, now() - interval '374 hours'),
  ('Lagoon', 'analogous', '{#BFEAD4,#28C6A9,#007A75,#005960,#002D37}', 12, now() - interval '363 hours'),
  ('Blue hour', 'complementary', '{#DEECFF,#82B9EE,#965F00,#254186,#432800}', 49, now() - interval '352 hours'),
  ('Brick lane', 'triadic', '{#FFD1D2,#86B861,#B73040,#265400,#02274F}', 36, now() - interval '341 hours'),
  ('Ink bottle', 'random', '{#CBB13F,#4957DC,#005E5E,#EAE4FF,#3F1D00}', 23, now() - interval '330 hours'),
  ('Copper roof', 'monochrome', '{#C5E5E3,#89C9C2,#007E79,#00655F,#003431}', 10, now() - interval '319 hours'),
  ('Faded denim', 'analogous', '{#CBE8EC,#8DC4DD,#2C6BA7,#344278,#2D2548}', 47, now() - interval '308 hours'),
  ('Beetroot', 'complementary', '{#CFF4E1,#E68ECF,#00794B,#761061,#002D1E}', 34, now() - interval '297 hours'),
  ('Hibiscus', 'triadic', '{#D7FBFA,#E4A95C,#885D00,#6E237E,#00312E}', 21, now() - interval '286 hours'),
  ('Old brass', 'random', '{#005548,#C6B550,#FFE7F0,#07295E,#9B6E00}', 8, now() - interval '275 hours'),
  ('Sugar beet', 'monochrome', '{#F2DCE9,#D4A3C4,#924F83,#612F55,#46223C}', 45, now() - interval '264 hours'),
  ('Terracotta roof', 'analogous', '{#E7DBC4,#D1AA81,#A76035,#823D2F,#3C1B1E}', 32, now() - interval '253 hours'),
  ('Guava', 'complementary', '{#FBE0E8,#62C1B7,#A24361,#7F2F4F,#003025}', 19, now() - interval '242 hours'),
  ('Cinnamon', 'triadic', '{#CCE8E4,#B39CD0,#9B6926,#005F5D,#2A1F39}', 6, now() - interval '231 hours'),
  ('Rosehip', 'random', '{#B2157F,#7D0054,#D3FAEF,#002918,#F2A964}', 43, now() - interval '220 hours'),
  ('Pool tiles', 'monochrome', '{#DBFCEC,#2CC998,#008965,#005840,#003124}', 30, now() - interval '209 hours'),
  ('Plum skin', 'analogous', '{#FFE1F5,#D298E4,#8455D1,#383795,#022D64}', 17, now() - interval '198 hours'),
  ('Lavender row', 'complementary', '{#ECE1FE,#ADC278,#7B48B0,#3D5600,#29183E}', 4, now() - interval '187 hours'),
  ('Flamingo', 'triadic', '{#FFE1E6,#4DB0F4,#007EC2,#861235,#263200}', 41, now() - interval '176 hours'),
  ('Mint tea', 'random', '{#3D1B01,#6EBD91,#005D3C,#F3D7EA,#008478}', 28, now() - interval '165 hours'),
  ('Basil', 'monochrome', '{#CBE6C2,#8AC06F,#2B8200,#1A6000,#0E3500}', 15, now() - interval '154 hours'),
  ('Dragon fruit', 'analogous', '{#FBD9DE,#DB95BA,#974F9C,#65408F,#232247}', 52, now() - interval '143 hours'),
  ('Ultramarine', 'complementary', '{#FDF1D6,#99ACFF,#856200,#2E41A8,#2A2000}', 39, now() - interval '132 hours'),
  ('Aubergine', 'triadic', '{#CBEBE4,#D9A277,#7A5FB1,#6F3A00,#00352E}', 26, now() - interval '121 hours'),
  ('Olive press', 'random', '{#3F192C,#00673A,#797A00,#E8F1DC,#D69F6B}', 13, now() - interval '110 hours'),
  ('Marmalade', 'monochrome', '{#F5DCCB,#DBA076,#AE5D12,#7E4200,#3D1E02}', 50, now() - interval '99 hours'),
  ('Fern', 'analogous', '{#CAE5DE,#8FC1A5,#54874E,#3F5015,#2F2C07}', 37, now() - interval '88 hours'),
  ('Pomegranate', 'complementary', '{#FFECEC,#EA8A8E,#B63B39,#005E63,#002B2C}', 24, now() - interval '77 hours'),
  ('Kite weather', 'triadic', '{#FFEBF5,#51C1F4,#766700,#005B75,#470F36}', 11, now() - interval '66 hours'),
  ('Moss', 'random', '{#797800,#E08E79,#E0F6E9,#842F1F,#442047}', 48, now() - interval '55 hours'),
  ('Crocus', 'monochrome', '{#DCD9FA,#B1B1F0,#6E60C2,#44367E,#2B2452}', 35, now() - interval '44 hours'),
  ('Night train', 'complementary', '{#EAE3BF,#96A7F9,#877500,#624D00,#1B275C}', 9, now() - interval '22 hours'),
  ('Siwa night', 'triadic', '{#E9F0FF,#F38C82,#2362CD,#006702,#4A1010}', 46, now() - interval '11 hours');
