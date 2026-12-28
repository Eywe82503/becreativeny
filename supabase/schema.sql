-- BE Creative admin portal: run once in Supabase > SQL Editor
create table if not exists admins (email text primary key);

create or replace function is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from admins where lower(email) = lower(coalesce(auth.jwt()->>'email','')))
$$;

create table if not exists customers (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  name text not null check (length(name) between 1 and 200),
  company text, phone text, email text, address text, notes text
);

create table if not exists quotes (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  customer_id bigint references customers(id) on delete set null,
  status text not null default 'new' check (status in ('new','sent','approved','lost')),
  source text not null default 'admin' check (source in ('admin','website')),
  contact_name text check (length(contact_name) <= 200),
  contact_phone text check (length(contact_phone) <= 50),
  contact_email text check (length(contact_email) <= 200),
  item_number text check (length(item_number) <= 50),
  quantity text check (length(quantity) <= 100),
  needed_by text check (length(needed_by) <= 100),
  request text check (length(request) <= 5000),
  tax_rate numeric not null default 0,
  notes text
);

create table if not exists quote_items (
  id bigint generated always as identity primary key,
  quote_id bigint not null references quotes(id) on delete cascade,
  description text not null,
  qty numeric not null default 1,
  unit_price numeric not null default 0,
  sort int not null default 0
);

create sequence if not exists invoice_number_seq start 2051;

create table if not exists invoices (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  number int not null unique default nextval('invoice_number_seq'),
  customer_id bigint references customers(id) on delete set null,
  quote_id bigint references quotes(id) on delete set null,
  status text not null default 'unpaid' check (status in ('unpaid','paid','void')),
  issue_date date not null default current_date,
  due_date date,
  paid_on date,
  tax_rate numeric not null default 0,
  notes text
);

create table if not exists invoice_items (
  id bigint generated always as identity primary key,
  invoice_id bigint not null references invoices(id) on delete cascade,
  description text not null,
  qty numeric not null default 1,
  unit_price numeric not null default 0,
  sort int not null default 0
);

alter table admins enable row level security;
alter table customers enable row level security;
alter table quotes enable row level security;
alter table quote_items enable row level security;
alter table invoices enable row level security;
alter table invoice_items enable row level security;

drop policy if exists admin_read_self on admins;
create policy admin_read_self on admins for select to authenticated using (is_admin());
do $$ declare t text; begin
  foreach t in array array['customers','quotes','quote_items','invoices','invoice_items'] loop
    execute format('drop policy if exists admin_all on %I', t);
    execute format('create policy admin_all on %I for all to authenticated using (is_admin()) with check (is_admin())', t);
  end loop;
end $$;

-- the website's Request a Quote form may only add a new request, never read anything
drop policy if exists website_insert on quotes;
create policy website_insert on quotes for insert to anon
  with check (source = 'website' and status = 'new' and customer_id is null and notes is null and tax_rate = 0);
grant insert on quotes to anon;
grant usage on sequence invoice_number_seq to authenticated;

insert into admins(email) values ('info@becreativeny.com') on conflict do nothing;
revoke execute on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;
-- table access for the signed-in role (row level security still limits it to the admin)
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on public.customers, public.quotes, public.quote_items, public.invoices, public.invoice_items to authenticated;
grant select on public.admins to authenticated;
grant usage, select on all sequences in schema public to authenticated;
