-- Keep editor-friendly JSON documents and relational indices in sync in the same transaction.
create function public.sync_content_relations() returns trigger language plpgsql set search_path='' as $$
declare category uuid; tech text; tech_id uuid; image_url text; image_id uuid; image_order int := 0;
begin
 if tg_table_name='skills' then
  select id into category from public.skill_categories where title=new.data->>'category' limit 1;
  update public.skills set category_id=category where id=new.id and category_id is distinct from category;
  return new;
 end if;
 select id into category from public.project_categories where title=new.data->>'category' limit 1;
 update public.projects set category_id=category where id=new.id and category_id is distinct from category;
 delete from public.project_technologies where project_id=new.id;
 if jsonb_typeof(new.data->'technologies')='array' then
  for tech in select jsonb_array_elements_text(new.data->'technologies') loop
   select id into tech_id from public.technologies where title=tech limit 1;
   if tech_id is null then insert into public.technologies(title,published) values(tech,true) returning id into tech_id; end if;
   insert into public.project_technologies(project_id,technology_id) values(new.id,tech_id) on conflict do nothing;
  end loop;
 end if;
 delete from public.project_images where project_id=new.id;
 if jsonb_typeof(new.data->'gallery')='array' then
  for image_url in select jsonb_array_elements_text(new.data->'gallery') loop
   if image_url ~ '^/api/media/[a-f0-9-]{36}$' then
    image_id=substring(image_url from 12)::uuid;
    insert into public.project_images(title,project_id,media_id,published,sort_order,data) values(new.title,new.id,image_id,new.published,image_order,jsonb_build_object('url',image_url,'project_slug',new.data->>'slug'));
    image_order=image_order+1;
   end if;
  end loop;
 end if;
 return new;
end $$;
create trigger sync_project_relations after insert or update of data,published on public.projects for each row execute function public.sync_content_relations();
create trigger sync_skill_relations after insert or update of data on public.skills for each row execute function public.sync_content_relations();
-- At most one currently selected CV per locale, including concurrent saves.
create function public.select_current_resume() returns trigger language plpgsql set search_path='' as $$ begin
 if new.data->>'active'='true' then
  perform pg_advisory_xact_lock(hashtext('resume-'||(new.data->>'language')));
  update public.resumes set data=jsonb_set(data,'{active}','false'::jsonb) where id<>new.id and data->>'language'=new.data->>'language' and data->>'active'='true';
 end if;
 return new;
end $$;
create trigger select_resume before insert or update of data on public.resumes for each row execute function public.select_current_resume();
-- Rebuild indices for installations that applied the seed before this migration.
update public.projects set data=data;
update public.skills set data=data;
