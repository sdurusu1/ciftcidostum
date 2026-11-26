-- =====================================================================
-- Uygulama Merkezi (Çiftçi Dostum ve sonraki uygulamalar) — Supabase şeması
-- Supabase panelinde: SQL Editor → New query → bu dosyanın tamamını yapıştırın → Run
-- Tekrar çalıştırmak güvenlidir (var olanları atlar / günceller).
-- =====================================================================
create extension if not exists pgcrypto;

-- ---------- Uygulamalar (merkezdeki her uygulama) ----------
create table if not exists public.apps(
  id text primary key,
  name text not null,
  url text,
  icon text,
  active boolean not null default true,
  created_at timestamptz not null default now()
);
insert into public.apps(id,name,icon) values('ciftci','Çiftçi Dostum','🌱') on conflict(id) do nothing;

-- ---------- Profiller ----------
create table if not exists public.profiles(
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text,
  phone text,
  role text not null default 'user' check (role in ('user','admin')),
  banned boolean not null default false,
  created_at timestamptz not null default now(),
  last_seen timestamptz
);

-- ---------- Ayarlar (public=true olanları kullanıcılar da okuyabilir) ----------
create table if not exists public.settings(
  key text primary key,
  value jsonb not null,
  public boolean not null default false,
  updated_at timestamptz not null default now()
);
insert into public.settings(key,value,public) values
 ('bank','{"bank":"","holder":"","iban":"","note":"Açıklama kısmına yalnızca referans kodunu yazın."}',true),
 ('support','{"email":"","whatsapp":""}',true),
 ('trial_days','7',true),
 ('features','{"tiers":{"demo":{"rehber":true,"konum":true,"takvim":true,"tahmin":true,"bahcem":true,"planlayici":true,"araclar":true,"ogren":true,"acemi":true,"takvimaktar":false,"ai":false,"ai_sor":false,"ai_fotoplan":false,"ai_usta":false,"ai_kontrol":false,"limits":{"plants":3,"ai_daily":0}},"expired":{"rehber":false,"konum":false,"takvim":false,"tahmin":false,"bahcem":false,"planlayici":false,"araclar":false,"ogren":false,"acemi":false,"takvimaktar":false,"ai":false,"ai_sor":false,"ai_fotoplan":false,"ai_usta":false,"ai_kontrol":false,"limits":{"plants":0,"ai_daily":0}},"abone":{"rehber":true,"konum":true,"takvim":true,"tahmin":true,"bahcem":true,"planlayici":true,"araclar":true,"ogren":true,"acemi":true,"takvimaktar":true,"ai":true,"ai_sor":true,"ai_fotoplan":true,"ai_usta":true,"ai_kontrol":true,"limits":{"plants":null}}}}',true),
 ('free_ai_daily','0',true),
 ('admin_emails','[]',false),
 ('family_emails','[]',false),
 ('ai','{"models":{"default":"claude-haiku-5-5","complex":"claude-sonnet-5-5"},"prices":{"claude-haiku-5-5":[0.10,0.50],"claude-sonnet-5-5":[2,10],"claude-opus-5-5":[4,20]},"daily_usd_cap":5,"max_tokens":4000}',false),
 ('usd_try','null',false)
on conflict(key) do nothing;

-- ---------- Planlar ----------
create table if not exists public.plans(
  id uuid primary key default gen_random_uuid(),
  app_id text references public.apps(id) on delete cascade,  -- null = tüm uygulamalar paketi
  name text not null,
  description text,
  price_try numeric(10,2) not null default 0,
  period_days int not null default 30 check (period_days>0),
  ai_daily_limit int not null default 30 check (ai_daily_limit>=0),
  features jsonb not null default '[]',
  active boolean not null default true,
  public boolean not null default true,
  sort int not null default 0,
  created_at timestamptz not null default now()
);
-- Sabit kimlikli başlangıç planları. Fiyatları yönetici panelinden siz belirleyin; aylık/yıllık planlar fiyat girilene kadar kapalıdır.
insert into public.plans(id,app_id,name,description,price_try,period_days,ai_daily_limit,active,public,sort) values
 ('00000000-0000-0000-0000-0000000000a1',null,'Aile','Aile üyeleri için ücretsiz, süresiz erişim',0,36500,50,true,false,0),
 ('00000000-0000-0000-0000-0000000000a2','ciftci','Aylık','Tüm özellikler + yapay zekâ',0,30,30,false,true,1),
 ('00000000-0000-0000-0000-0000000000a3','ciftci','Yıllık','Tüm özellikler + yapay zekâ, 12 ay',0,365,30,false,true,2)
on conflict(id) do nothing;

-- ---------- Abonelikler ----------
create table if not exists public.subscriptions(
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  plan_id uuid not null references public.plans(id),
  app_id text references public.apps(id),          -- null = planın kapsamı (plan.app_id)
  status text not null default 'active' check (status in ('active','cancelled')),
  starts_at timestamptz not null default now(),
  ends_at timestamptz not null,
  source text not null default 'admin' check (source in ('havale','admin','deneme','aile')),
  note text,
  payment_id uuid,
  created_by uuid,
  created_at timestamptz not null default now()
);
create index if not exists subscriptions_user_idx on public.subscriptions(user_id,ends_at desc);

-- ---------- Havale/EFT ödeme bildirimleri ----------
create table if not exists public.payments(
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  plan_id uuid not null references public.plans(id),
  amount numeric(10,2) not null,
  ref_code text not null unique,
  sender_name text,
  transfer_date date,
  receipt_path text,
  user_note text,
  status text not null default 'awaiting' check (status in ('awaiting','pending','approved','rejected','cancelled')),
  admin_note text,
  reviewed_by uuid,
  reviewed_at timestamptz,
  notified_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists payments_status_idx on public.payments(status,created_at desc);

-- ---------- Kullanıcı verisi (bahçe, plan, defter, konum, bülten …) ----------
create table if not exists public.user_data(
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  app_id text not null references public.apps(id) on delete cascade,
  key text not null,
  value jsonb not null,
  updated_at timestamptz not null default now(),
  primary key(user_id,app_id,key)
);

-- ---------- Yapay zekâ kullanımı ----------
create table if not exists public.ai_usage(
  id bigserial primary key,
  user_id uuid references auth.users(id) on delete set null,
  app_id text,
  model text,
  kind text,
  input_tokens int not null default 0,
  output_tokens int not null default 0,
  cost_usd numeric(12,6) not null default 0,
  ok boolean not null default true,
  created_at timestamptz not null default now()
);
create index if not exists ai_usage_user_idx on public.ai_usage(user_id,created_at desc);
create index if not exists ai_usage_time_idx on public.ai_usage(created_at desc);

-- ---------- Bildirim abonelikleri ----------
create table if not exists public.push_subs(
  endpoint text primary key,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  app_id text not null default 'ciftci',
  keys jsonb not null,
  prefs jsonb not null default '{"weather":true,"admin":true}',
  created_at timestamptz not null default now()
);

-- =====================================================================
-- Yardımcı işlevler
-- =====================================================================
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path=public as $$
  select exists(select 1 from public.profiles where id=auth.uid() and role='admin' and not banned)
$$;

create or replace function public.tr_today() returns timestamptz
language sql stable as $$ select (date_trunc('day', now() at time zone 'Europe/Istanbul')) at time zone 'Europe/Istanbul' $$;

create or replace function public.setting(k text) returns jsonb
language sql stable security definer set search_path=public as $$ select value from public.settings where key=k $$;

-- Yeni kullanıcı: profil + yönetici/aile/deneme
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path=public as $$
declare em text:=lower(coalesce(new.email,''));
begin
  insert into public.profiles(id,email,full_name,role)
  values(new.id,new.email,coalesce(new.raw_user_meta_data->>'full_name',''),
         case when exists(select 1 from jsonb_array_elements_text(coalesce(public.setting('admin_emails'),'[]')) e where lower(e)=em) then 'admin' else 'user' end)
  on conflict(id) do nothing;
  if exists(select 1 from jsonb_array_elements_text(coalesce(public.setting('family_emails'),'[]')) e where lower(e)=em) then
    insert into public.subscriptions(user_id,plan_id,ends_at,source,note)
    values(new.id,'00000000-0000-0000-0000-0000000000a1',now()+interval '100 years','aile','Aile listesinden otomatik');
  end if;
  return new;
end $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

-- Etkin abonelik (uygulama için)
create or replace function public.active_sub(p_user uuid, p_app text)
returns table(sub_id uuid, plan_id uuid, plan_name text, ends_at timestamptz, ai_daily_limit int, source text)
language sql stable security definer set search_path=public as $$
  select s.id,p.id,p.name,s.ends_at,p.ai_daily_limit,s.source
  from public.subscriptions s join public.plans p on p.id=s.plan_id
  where s.user_id=p_user and s.status='active' and now() between s.starts_at and s.ends_at
    and (coalesce(s.app_id,p.app_id) is null or coalesce(s.app_id,p.app_id)=p_app)
  order by p.ai_daily_limit desc, s.ends_at desc limit 1
$$;

-- Kullanıcının türü (admin / abone / demo / expired) ve açık özellikleri
create or replace function public.access_for(p_user uuid, p_app text) returns jsonb
language plpgsql stable security definer set search_path=public as $$
declare a record; pr record; used int; lim int; td int; tier text; demo_end timestamptz; f jsonb;
begin
  select * into pr from public.profiles where id=p_user;
  if pr.id is null then return jsonb_build_object('ok',false); end if;
  select * into a from public.active_sub(p_user,p_app);
  td:=coalesce((public.setting('trial_days'))::text::int,7);
  demo_end:=pr.created_at+make_interval(days=>td);
  tier:=case when pr.role='admin' then 'admin' when a.sub_id is not null then 'abone' when now()<demo_end then 'demo' else 'expired' end;
  f:=coalesce(public.setting('features')->'tiers'->(case when tier='admin' then 'abone' else tier end),'{}'::jsonb);
  select count(*) into used from public.ai_usage where user_id=p_user and ok and created_at>=public.tr_today();
  lim:=case when tier='admin' then 100000
            when coalesce((f->>'ai')::boolean,false)=false then 0
            when tier='abone' then a.ai_daily_limit
            else coalesce((f->'limits'->>'ai_daily')::int,0) end;
  return jsonb_build_object('ok',true,'email',pr.email,'full_name',pr.full_name,'role',pr.role,'banned',pr.banned,
    'tier',tier,'demo_ends_at',demo_end,'features',f,
    'active',a.sub_id is not null,'plan',a.plan_name,'plan_id',a.plan_id,'ends_at',a.ends_at,'source',a.source,
    'ai_limit',lim,'ai_used',used,
    'pending',(select count(*) from public.payments where user_id=p_user and status in ('awaiting','pending')));
end $$;

create or replace function public.my_access(p_app text) returns jsonb
language plpgsql stable security definer set search_path=public as $$
begin
  if auth.uid() is null then return jsonb_build_object('ok',false); end if;
  return public.access_for(auth.uid(),p_app);
end $$;

-- Ödeme başlat: referans kodu üretir
create or replace function public.create_payment(p_plan uuid) returns public.payments
language plpgsql security definer set search_path=public as $$
declare pl public.plans; r public.payments; code text; alphabet text:='ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; i int;
begin
  if auth.uid() is null then raise exception 'Giriş gerekli'; end if;
  select * into pl from public.plans where id=p_plan and active and public;
  if pl.id is null then raise exception 'Plan bulunamadı'; end if;
  if pl.price_try<=0 then raise exception 'Bu planın fiyatı henüz belirlenmedi'; end if;
  -- aynı plan için tamamlanmamış bildirimi yeniden kullan
  select * into r from public.payments where user_id=auth.uid() and plan_id=p_plan and status='awaiting' order by created_at desc limit 1;
  if r.id is not null then return r; end if;
  loop
    code:='CD';
    for i in 1..6 loop code:=code||substr(alphabet,1+floor(random()*length(alphabet))::int,1); end loop;
    exit when not exists(select 1 from public.payments where ref_code=code);
  end loop;
  insert into public.payments(user_id,plan_id,amount,ref_code) values(auth.uid(),p_plan,pl.price_try,code) returning * into r;
  return r;
end $$;

-- "Havaleyi yaptım" bildirimi
create or replace function public.submit_payment_notice(p_id uuid,p_sender text,p_date date,p_receipt text,p_note text) returns public.payments
language plpgsql security definer set search_path=public as $$
declare r public.payments;
begin
  update public.payments set sender_name=nullif(trim(p_sender),''),transfer_date=p_date,receipt_path=nullif(p_receipt,''),user_note=nullif(trim(p_note),''),status='pending',notified_at=now()
   where id=p_id and user_id=auth.uid() and status in ('awaiting','pending') returning * into r;
  if r.id is null then raise exception 'Ödeme kaydı bulunamadı'; end if;
  if r.sender_name is null then raise exception 'Gönderen adı gerekli'; end if;
  return r;
end $$;

create or replace function public.cancel_my_payment(p_id uuid) returns void
language sql security definer set search_path=public as $$
  update public.payments set status='cancelled' where id=p_id and user_id=auth.uid() and status in ('awaiting','pending')
$$;

-- ---------- Yönetici işlemleri ----------
create or replace function public.admin_grant(p_user uuid,p_plan uuid,p_days int,p_source text,p_note text,p_payment uuid default null) returns public.subscriptions
language plpgsql security definer set search_path=public as $$
declare pl public.plans; cur timestamptz; s public.subscriptions; d int;
begin
  if not public.is_admin() then raise exception 'Yetki yok'; end if;
  select * into pl from public.plans where id=p_plan; if pl.id is null then raise exception 'Plan yok'; end if;
  d:=coalesce(nullif(p_days,0),pl.period_days);
  -- aynı plan kapsamında süren abonelik varsa üzerine ekle
  select max(s2.ends_at) into cur from public.subscriptions s2 join public.plans p2 on p2.id=s2.plan_id
   where s2.user_id=p_user and s2.status='active' and s2.ends_at>now() and coalesce(p2.app_id,'*')=coalesce(pl.app_id,'*');
  insert into public.subscriptions(user_id,plan_id,starts_at,ends_at,source,note,payment_id,created_by)
   values(p_user,p_plan,now(),greatest(coalesce(cur,now()),now())+make_interval(days=>d),coalesce(p_source,'admin'),p_note,p_payment,auth.uid()) returning * into s;
  return s;
end $$;

create or replace function public.approve_payment(p_id uuid,p_note text default null) returns public.subscriptions
language plpgsql security definer set search_path=public as $$
declare r public.payments; s public.subscriptions;
begin
  if not public.is_admin() then raise exception 'Yetki yok'; end if;
  select * into r from public.payments where id=p_id for update;
  if r.id is null then raise exception 'Ödeme yok'; end if;
  if r.status='approved' then raise exception 'Bu ödeme zaten onaylandı'; end if;
  update public.payments set status='approved',admin_note=p_note,reviewed_by=auth.uid(),reviewed_at=now() where id=p_id;
  s:=public.admin_grant(r.user_id,r.plan_id,0,'havale',coalesce(p_note,'Havale '||r.ref_code),p_id);
  return s;
end $$;

create or replace function public.reject_payment(p_id uuid,p_note text) returns void
language plpgsql security definer set search_path=public as $$
begin
  if not public.is_admin() then raise exception 'Yetki yok'; end if;
  update public.payments set status='rejected',admin_note=p_note,reviewed_by=auth.uid(),reviewed_at=now() where id=p_id and status<>'approved';
end $$;

create or replace function public.admin_cancel_sub(p_id uuid) returns void
language plpgsql security definer set search_path=public as $$
begin
  if not public.is_admin() then raise exception 'Yetki yok'; end if;
  update public.subscriptions set status='cancelled' where id=p_id;
end $$;

create or replace function public.admin_set_user(p_user uuid,p_role text,p_banned boolean) returns void
language plpgsql security definer set search_path=public as $$
begin
  if not public.is_admin() then raise exception 'Yetki yok'; end if;
  if p_user=auth.uid() and (p_role<>'admin' or p_banned) then raise exception 'Kendi yöneticiliğinizi kaldıramazsınız'; end if;
  update public.profiles set role=coalesce(p_role,role),banned=coalesce(p_banned,banned) where id=p_user;
end $$;

create or replace function public.admin_stats() returns jsonb
language plpgsql stable security definer set search_path=public as $$
declare m timestamptz:=(date_trunc('month', now() at time zone 'Europe/Istanbul')) at time zone 'Europe/Istanbul';
begin
  if not public.is_admin() then raise exception 'Yetki yok'; end if;
  return jsonb_build_object(
    'users',(select count(*) from public.profiles),
    'new_week',(select count(*) from public.profiles where created_at>now()-interval '7 days'),
    'active_subs',(select count(distinct user_id) from public.subscriptions where status='active' and now() between starts_at and ends_at),
    'paying_subs',(select count(distinct user_id) from public.subscriptions where status='active' and source='havale' and now() between starts_at and ends_at),
    'pending',(select count(*) from public.payments where status='pending'),
    'revenue_month',(select coalesce(sum(amount),0) from public.payments where status='approved' and reviewed_at>=m),
    'revenue_total',(select coalesce(sum(amount),0) from public.payments where status='approved'),
    'ai_calls_today',(select count(*) from public.ai_usage where created_at>=public.tr_today()),
    'ai_cost_today',(select coalesce(sum(cost_usd),0) from public.ai_usage where created_at>=public.tr_today()),
    'ai_cost_month',(select coalesce(sum(cost_usd),0) from public.ai_usage where created_at>=m),
    'demo_users',(select count(*) from public.profiles p where p.role<>'admin' and p.created_at>now()-make_interval(days=>coalesce((public.setting('trial_days'))::text::int,7)) and not exists(select 1 from public.subscriptions s where s.user_id=p.id and s.status='active' and now() between s.starts_at and s.ends_at)),
    'expiring_week',(select count(*) from public.subscriptions where status='active' and source<>'aile' and ends_at between now() and now()+interval '7 days')
  );
end $$;

create or replace function public.admin_ai_daily(p_days int default 30) returns table(day date, calls bigint, users bigint, cost numeric, tin bigint, tout bigint)
language plpgsql stable security definer set search_path=public as $$
begin
  if not public.is_admin() then raise exception 'Yetki yok'; end if;
  return query select (created_at at time zone 'Europe/Istanbul')::date d,count(*),count(distinct user_id),coalesce(sum(cost_usd),0),coalesce(sum(input_tokens),0)::bigint,coalesce(sum(output_tokens),0)::bigint
   from public.ai_usage where created_at>now()-make_interval(days=>p_days) group by 1 order by 1 desc;
end $$;

create or replace function public.admin_ai_users(p_days int default 30) returns table(user_id uuid, email text, calls bigint, cost numeric)
language plpgsql stable security definer set search_path=public as $$
begin
  if not public.is_admin() then raise exception 'Yetki yok'; end if;
  return query select u.user_id,p.email,count(*),coalesce(sum(u.cost_usd),0) from public.ai_usage u left join public.profiles p on p.id=u.user_id
   where u.created_at>now()-make_interval(days=>p_days) group by 1,2 order by 4 desc limit 50;
end $$;

-- Kullanıcı son görülme
create or replace function public.touch() returns void
language sql security definer set search_path=public as $$ update public.profiles set last_seen=now() where id=auth.uid() $$;

-- =====================================================================
-- Satır düzeyi güvenlik (RLS)
-- =====================================================================
alter table public.apps enable row level security;
alter table public.profiles enable row level security;
alter table public.settings enable row level security;
alter table public.plans enable row level security;
alter table public.subscriptions enable row level security;
alter table public.payments enable row level security;
alter table public.user_data enable row level security;
alter table public.ai_usage enable row level security;
alter table public.push_subs enable row level security;

do $$ declare t text; begin
  for t in select unnest(array['apps','profiles','settings','plans','subscriptions','payments','user_data','ai_usage','push_subs']) loop
    execute format('drop policy if exists p_sel on public.%I; drop policy if exists p_ins on public.%I; drop policy if exists p_upd on public.%I; drop policy if exists p_del on public.%I; drop policy if exists p_admin on public.%I;',t,t,t,t,t);
  end loop; end $$;

create policy p_sel on public.apps for select using (true);
create policy p_admin on public.apps for all using (public.is_admin()) with check (public.is_admin());

create policy p_sel on public.profiles for select using (id=auth.uid() or public.is_admin());
create policy p_upd on public.profiles for update using (id=auth.uid()) with check (id=auth.uid());

create policy p_sel on public.settings for select using (public or public.is_admin());
create policy p_admin on public.settings for all using (public.is_admin()) with check (public.is_admin());

create policy p_sel on public.plans for select using ((active and public) or public.is_admin() or exists(select 1 from public.subscriptions s where s.plan_id=plans.id and s.user_id=auth.uid()));
create policy p_admin on public.plans for all using (public.is_admin()) with check (public.is_admin());

create policy p_sel on public.subscriptions for select using (user_id=auth.uid() or public.is_admin());
create policy p_admin on public.subscriptions for all using (public.is_admin()) with check (public.is_admin());

create policy p_sel on public.payments for select using (user_id=auth.uid() or public.is_admin());
create policy p_admin on public.payments for all using (public.is_admin()) with check (public.is_admin());

create policy p_sel on public.user_data for select using (user_id=auth.uid());
create policy p_ins on public.user_data for insert with check (user_id=auth.uid());
create policy p_upd on public.user_data for update using (user_id=auth.uid()) with check (user_id=auth.uid());
create policy p_del on public.user_data for delete using (user_id=auth.uid());

create policy p_sel on public.ai_usage for select using (user_id=auth.uid() or public.is_admin());

create policy p_sel on public.push_subs for select using (user_id=auth.uid());
create policy p_ins on public.push_subs for insert with check (user_id=auth.uid());
create policy p_upd on public.push_subs for update using (user_id=auth.uid()) with check (user_id=auth.uid());
create policy p_del on public.push_subs for delete using (user_id=auth.uid());

-- Profilde kullanıcı yalnızca ad ve telefonunu değiştirebilir
revoke update on public.profiles from authenticated, anon;
grant update(full_name,phone) on public.profiles to authenticated;
grant select on all tables in schema public to authenticated;
grant insert,update,delete on public.user_data,public.push_subs to authenticated;
grant insert,update,delete on public.apps,public.settings,public.plans,public.subscriptions,public.payments to authenticated; -- RLS yalnızca yöneticiye izin verir
grant usage on all sequences in schema public to authenticated;
revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.active_sub(uuid,text) from public, anon, authenticated;
revoke execute on function public.setting(text) from public, anon, authenticated;
revoke execute on function public.access_for(uuid,text) from public, anon, authenticated;
do $$ begin
  if exists(select 1 from pg_roles where rolname='service_role') then
    grant execute on function public.active_sub(uuid,text), public.setting(text), public.tr_today(), public.access_for(uuid,text) to service_role;
  end if;
end $$;

-- =====================================================================
-- Gerçek zamanlı eşitleme ve dosya depoları (yalnızca Supabase'de)
-- =====================================================================
do $$ begin
  if exists(select 1 from pg_publication where pubname='supabase_realtime') and not exists(select 1 from pg_publication_tables where pubname='supabase_realtime' and tablename='user_data') then
    alter publication supabase_realtime add table public.user_data;
  end if;
end $$;

do $$ begin
  if exists(select 1 from information_schema.schemata where schema_name='storage') then
    insert into storage.buckets(id,name,public) values('photos','photos',false) on conflict(id) do nothing;
    insert into storage.buckets(id,name,public) values('receipts','receipts',false) on conflict(id) do nothing;
    execute 'drop policy if exists cd_photos_own on storage.objects';
    execute 'drop policy if exists cd_receipts_ins on storage.objects';
    execute 'drop policy if exists cd_receipts_sel on storage.objects';
    execute $p$create policy cd_photos_own on storage.objects for all to authenticated using (bucket_id='photos' and (storage.foldername(name))[1]=auth.uid()::text) with check (bucket_id='photos' and (storage.foldername(name))[1]=auth.uid()::text)$p$;
    execute $p$create policy cd_receipts_ins on storage.objects for insert to authenticated with check (bucket_id='receipts' and (storage.foldername(name))[1]=auth.uid()::text)$p$;
    execute $p$create policy cd_receipts_sel on storage.objects for select to authenticated using (bucket_id='receipts' and ((storage.foldername(name))[1]=auth.uid()::text or public.is_admin()))$p$;
  end if;
end $$;

-- Güvenlik sıkılaştırma: giriş yapmamış kullanıcılar işlevleri çağıramaz
alter function public.tr_today() set search_path = public;
do $$ declare f text; begin
  foreach f in array array['admin_ai_daily(integer)','admin_ai_users(integer)','admin_cancel_sub(uuid)','admin_grant(uuid,uuid,integer,text,text,uuid)','admin_set_user(uuid,text,boolean)','admin_stats()','approve_payment(uuid,text)','cancel_my_payment(uuid)','create_payment(uuid)','is_admin()','my_access(text)','reject_payment(uuid,text)','submit_payment_notice(uuid,text,date,text,text)','touch()'] loop
    execute format('revoke execute on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
end $$;
