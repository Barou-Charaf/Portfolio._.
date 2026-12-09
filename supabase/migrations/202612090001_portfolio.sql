-- Run once in Supabase SQL Editor or with `supabase db push`.
create extension if not exists pgcrypto;
create table public.administrators (user_id uuid primary key references auth.users(id) on delete cascade, created_at timestamptz not null default now());
alter table public.administrators enable row level security;
create function public.is_admin() returns boolean language sql stable security definer set search_path = '' as $$ select exists(select 1 from public.administrators where user_id = (select auth.uid())); $$;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;
create policy admin_self on public.administrators for select to authenticated using (user_id = (select auth.uid()));
-- Only the SQL owner / service role can enroll administrators. No browser can promote itself.
create table public.profiles (id uuid primary key default gen_random_uuid(), data jsonb not null default '{}', updated_at timestamptz not null default now());
create table public.site_settings (like public.profiles including all);
do $$ declare t text; begin
 foreach t in array array['projects','project_categories','technologies','skill_categories','skills','experiences','education','certifications','resumes','media','social_links','project_images'] loop
 execute format('create table public.%I (id uuid primary key default gen_random_uuid(), title text not null check (char_length(title) between 1 and 200), title_fr text not null default '''', description text not null default '''', description_fr text not null default '''', published boolean not null default false, sort_order integer not null default 0, data jsonb not null default ''{}'', created_at timestamptz not null default now(), updated_at timestamptz not null default now())',t);
 execute format('create index on public.%I (published,sort_order)',t);
 end loop;
end $$;
alter table public.projects add column category_id uuid references public.project_categories(id) on delete set null;
alter table public.skills add column category_id uuid references public.skill_categories(id) on delete set null;
alter table public.project_images add column project_id uuid not null references public.projects(id) on delete cascade;
alter table public.project_images add column media_id uuid not null references public.media(id) on delete cascade;
create index on public.project_images(project_id);
create unique index project_slug_unique on public.projects ((data->>'slug'));
create table public.project_technologies(project_id uuid references public.projects(id) on delete cascade, technology_id uuid references public.technologies(id) on delete cascade, primary key(project_id,technology_id));
create table public.contact_messages(id uuid primary key default gen_random_uuid(), name text not null, email text not null, subject text not null, message text not null, status text not null default 'unread' check(status in ('unread','read','archived')), created_at timestamptz not null default now());
create index on public.contact_messages(status,created_at desc);
create table public.activity_logs(id uuid primary key default gen_random_uuid(), actor uuid references auth.users(id) on delete set null, action text not null, resource text not null, record_id uuid, created_at timestamptz not null default now());
create table public.contact_rate_limits(key text primary key, window_start timestamptz not null default now(), attempts int not null default 1);
alter table public.contact_rate_limits enable row level security;
create function public.submit_contact(p_key text,p_name text,p_email text,p_subject text,p_message text) returns uuid language plpgsql security definer set search_path='' as $$
declare used_attempts integer; result uuid;
begin
 if char_length(p_name) not between 2 and 100 or char_length(p_email)>254 or p_email !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$' or char_length(p_subject) not between 3 and 160 or char_length(p_message) not between 20 and 5000 then raise exception 'Invalid message'; end if;
 insert into public.contact_rate_limits as limits (key) values(p_key) on conflict(key) do update set attempts=case when limits.window_start < now()-interval '1 hour' then 1 else limits.attempts+1 end, window_start=case when limits.window_start < now()-interval '1 hour' then now() else limits.window_start end returning limits.attempts into used_attempts;
 if used_attempts>5 then raise exception 'Rate limit exceeded'; end if;
 delete from public.contact_rate_limits where window_start < now()-interval '48 hours';
 insert into public.contact_messages(name,email,subject,message) values(p_name,p_email,p_subject,p_message) returning id into result;
 return result;
end $$;
revoke all on function public.submit_contact(text,text,text,text,text) from public,anon,authenticated;
grant execute on function public.submit_contact(text,text,text,text,text) to service_role;
create function public.track_change() returns trigger language plpgsql security definer set search_path='' as $$ begin
 if tg_op='UPDATE' then new.updated_at=now(); end if;
 insert into public.activity_logs(actor,action,resource,record_id) values(auth.uid(),lower(tg_op),tg_table_name,case when tg_op='DELETE' then old.id else new.id end);
 if tg_op='DELETE' then return old; end if; return new;
end $$;
do $$ declare t text; begin
 foreach t in array array['profiles','site_settings','projects','project_categories','technologies','skill_categories','skills','experiences','education','certifications','resumes','media','social_links','project_images'] loop
 execute format('alter table public.%I enable row level security',t);
 execute format('create policy admin_all on public.%I for all to authenticated using (public.is_admin()) with check (public.is_admin())',t);
 if t in ('profiles','site_settings') then
 execute format('create policy public_read on public.%I for select to anon,authenticated using (true)',t);
 elsif t='project_images' then
 execute 'create policy public_read on public.project_images for select to anon,authenticated using (published and exists(select 1 from public.projects p where p.id=project_id and p.published))';
 else
 execute format('create policy public_read on public.%I for select to anon,authenticated using (published)',t);
 end if;
 execute format('create trigger audit_change before insert or update or delete on public.%I for each row execute function public.track_change()',t);
 end loop;
end $$;
alter table public.project_technologies enable row level security;
create policy admin_all on public.project_technologies for all to authenticated using(public.is_admin()) with check(public.is_admin());
create policy public_read on public.project_technologies for select to anon,authenticated using(exists(select 1 from public.projects p where p.id=project_id and p.published));
alter table public.contact_messages enable row level security;
create policy admin_all on public.contact_messages for all to authenticated using(public.is_admin()) with check(public.is_admin());
alter table public.activity_logs enable row level security;
create policy admin_read on public.activity_logs for select to authenticated using(public.is_admin());
-- Private storage. Public files are exposed only through the metadata-gated /api/media/:id endpoint.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values('portfolio','portfolio',false,10485760,array['image/jpeg','image/png','image/webp','application/pdf']) on conflict(id) do nothing;
create policy admin_storage on storage.objects for all to authenticated using(bucket_id='portfolio' and public.is_admin()) with check(bucket_id='portfolio' and public.is_admin());
