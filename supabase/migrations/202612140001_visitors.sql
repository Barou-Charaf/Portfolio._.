-- Anonymous browser counts only. No IP, URL history, email, or profile data.
create table public.portfolio_visitors (
  key text primary key check (key ~ '^[0-9a-f]{64}$')
);
alter table public.portfolio_visitors enable row level security;
revoke all on public.portfolio_visitors from anon, authenticated;
grant select, insert on public.portfolio_visitors to service_role;

create function public.record_portfolio_visitor(p_key text) returns bigint
language plpgsql security definer set search_path = '' as $$
declare total bigint;
begin
  if p_key is null or p_key !~ '^[0-9a-f]{64}$' then raise exception 'Invalid visitor key'; end if;
  insert into public.portfolio_visitors(key) values (p_key) on conflict (key) do nothing;
  select count(*) into total from public.portfolio_visitors;
  return total;
end $$;
revoke all on function public.record_portfolio_visitor(text) from public, anon, authenticated;
grant execute on function public.record_portfolio_visitor(text) to service_role;
