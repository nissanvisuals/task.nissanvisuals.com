-- Supabase → SQL Editor এ পুরোটা পেস্ট করে Run করুন
create extension if not exists pgcrypto;
create table companies(id uuid primary key default gen_random_uuid(),name text not null,share_token uuid not null default gen_random_uuid(),created_at timestamptz default now());
create table works(id uuid primary key default gen_random_uuid(),company_id uuid not null references companies on delete cascade,type text not null,platform text,format text,category text,variation text,title text not null,link text,ext_url text,media_url text,count int default 1,date date not null,status text default 'Published',note text,created_at timestamptz default now());
create index on works(company_id,date);
create table other_cats(id uuid primary key default gen_random_uuid(),name text not null,variations text[] default '{}');
alter table companies enable row level security;alter table works enable row level security;alter table other_cats enable row level security;
create policy admin_all on companies for all to authenticated using(true) with check(true);
create policy admin_all on works for all to authenticated using(true) with check(true);
create policy admin_all on other_cats for all to authenticated using(true) with check(true);
-- ক্লায়েন্টের পাবলিক রিপোর্ট: শুধু গোপন টোকেন জানা থাকলে ওই এক কোম্পানির ডাটা
create function public_report(t uuid) returns json language sql security definer set search_path=public as $$
 select json_build_object('name',c.name,'works',coalesce((select json_agg(json_build_object('type',w.type,'platform',w.platform,'format',w.format,'category',w.category,'variation',w.variation,'title',w.title,'link',w.link,'ext_url',w.ext_url,'media_url',w.media_url,'count',w.count,'date',w.date,'note',w.note) order by w.date desc) from works w where w.company_id=c.id),'[]'::json)) from companies c where c.share_token=t $$;
grant execute on function public_report(uuid) to anon;
-- মিডিয়া ফাইলের বাকেট
insert into storage.buckets(id,name,public) values('media','media',true) on conflict do nothing;
create policy media_up on storage.objects for insert to authenticated with check(bucket_id='media');
create policy media_del on storage.objects for delete to authenticated using(bucket_id='media');
