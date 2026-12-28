-- Run this in your Supabase SQL Editor (itegrityprokwt project)
create extension if not exists pgcrypto;

create table if not exists public.spotlot_users (
  id uuid primary key default gen_random_uuid(),
  username text not null unique,
  email text not null unique,
  password_hash text not null,
  role text not null default 'Pro',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.spotlot_users enable row level security;

create table if not exists public.spotlot_vendors (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.spotlot_users(id) on delete set null,
  shop_name text not null,
  email text not null,
  mobile_no text not null,
  branch_type text not null,
  iban_number text,
  commercial_registration_doc text,
  address text not null,
  created_at timestamptz not null default now()
);

alter table public.spotlot_vendors enable row level security;

create table if not exists public.spotlot_item (
  item_cd serial primary key,
  global_item_cd integer,
  en varchar not null,
  ar varchar not null,
  category_cd integer not null default 1,
  brand_cd integer not null default 1,
  unit_cd integer not null default 5,
  tax_rate numeric(10, 4) not null default 0,
  item_status_cd integer not null default 1,
  bar_cd varchar,
  image_url text,
  created_at timestamptz not null default now()
);

alter table public.spotlot_item enable row level security;

create table if not exists public.spotlot_item_variety (
  variety_id serial primary key,
  item_cd integer not null references public.spotlot_item(item_cd) on delete cascade,
  varieties jsonb not null default '[]'::jsonb,
  unit_price numeric(12, 4) not null default 0,
  selling_price numeric(12, 4) not null default 0,
  max_discount_percent numeric(6, 3) not null default 0
);

alter table public.spotlot_item_variety enable row level security;

create table if not exists public.spotlot_store (
  store_id serial primary key,
  company_cd integer not null default 69,
  branch_cd integer not null default 2,
  en varchar not null,
  ar varchar not null,
  in_store_sale integer not null default 1,
  online_order integer not null default 1,
  delivery_fulfillment integer not null default 1,
  user_cd integer,
  created_at timestamptz not null default now()
);

alter table public.spotlot_store enable row level security;

create table if not exists public.spotlot_item_stock (
  stock_id serial primary key,
  item_cd integer not null references public.spotlot_item(item_cd) on delete cascade,
  variety_id integer references public.spotlot_item_variety(variety_id) on delete set null,
  branch_cd integer not null default 2,
  qty numeric(12, 3) not null default 0,
  store_id integer not null default 1 references public.spotlot_store(store_id) on delete cascade,
  updated_at timestamptz not null default now()
);

alter table public.spotlot_item_stock enable row level security;

create table if not exists public.spotlot_category_ref (
  id serial primary key,
  parent_id integer references public.spotlot_category_ref(id) on delete cascade,
  en varchar not null,
  ar varchar not null,
  variant_one_name integer,
  variant_two_name integer,
  variant_one_multiple boolean not null default false,
  variant_two_multiple boolean not null default false,
  unit_cd integer,
  image_ratio integer,
  approved integer not null default 1
);

alter table public.spotlot_category_ref enable row level security;

insert into public.spotlot_category_ref (id, parent_id, en, ar, variant_one_name, variant_two_name, variant_one_multiple, variant_two_multiple, unit_cd, image_ratio, approved)
values
  (1, null, 'Drinks', 'شرب', 4, 3, false, false, 6, null, 1),
  (2, 1, 'Coka-cola', 'كوكا كولا', 3, 4, true, true, 6, 2, 1),
  (3, 1, 'Pipsi cola', 'بيبسي كولا', 3, 4, false, false, 6, 2, 1),
  (4, null, 'test', 'test', 3, 4, false, false, 6, 1, 0),
  (5, 4, 'Test', 'test', 3, 4, false, false, 6, 2, 0)
on conflict (id) do nothing;

select setval(pg_get_serial_sequence('public.spotlot_category_ref', 'id'), coalesce(max(id), 1))
from public.spotlot_category_ref;

create table if not exists public.spotlot_unit_ref (
  unit_cd serial primary key,
  en varchar not null,
  ar varchar not null
);

alter table public.spotlot_unit_ref enable row level security;

insert into public.spotlot_unit_ref (unit_cd, en, ar)
values
  (4, 'piece', 'حبة'),
  (5, 'Meter', 'متر'),
  (6, 'Milliliters', 'مليلتر'),
  (7, 'Liter', 'لتر')
on conflict (unit_cd) do nothing;

select setval(pg_get_serial_sequence('public.spotlot_unit_ref', 'unit_cd'), coalesce(max(unit_cd), 1))
from public.spotlot_unit_ref;

create table if not exists public.spotlot_variant_name_ref (
  variant_name_cd serial primary key,
  variant_name varchar not null,
  en varchar not null,
  ar varchar not null,
  unit_cd integer references public.spotlot_unit_ref(unit_cd) on delete set null
);

alter table public.spotlot_variant_name_ref enable row level security;

insert into public.spotlot_variant_name_ref (variant_name_cd, variant_name, en, ar, unit_cd)
values
  (1, 'Fabric color', 'Color', 'اللون', null),
  (2, 'Fabric width', 'Width', 'العرض', 5),
  (3, 'drinks Package type', 'Packaging Type', 'نوع العبوة', null),
  (4, 'Drink volume', 'Volume', 'الحجم', 6)
on conflict (variant_name_cd) do nothing;

select setval(pg_get_serial_sequence('public.spotlot_variant_name_ref', 'variant_name_cd'), coalesce(max(variant_name_cd), 1))
from public.spotlot_variant_name_ref;

create table if not exists public.spotlot_variant_ref (
  variant_cd serial primary key,
  en varchar not null,
  ar varchar not null,
  variant_name_cd integer references public.spotlot_variant_name_ref(variant_name_cd) on delete cascade
);

alter table public.spotlot_variant_ref enable row level security;

insert into public.spotlot_variant_ref (variant_cd, en, ar, variant_name_cd)
values
  (2, 'Red', 'أحمر', 1),
  (3, '90', '90', 2),
  (4, 'Glass Bottle', 'عبوة زجاجية', 3),
  (5, 'Plastic Bottle', 'عبوة بلاستيكية', 3),
  (6, '100', '100', 2),
  (7, '250', '250', 4),
  (8, '330', '330', 4)
on conflict (variant_cd) do nothing;

select setval(pg_get_serial_sequence('public.spotlot_variant_ref', 'variant_cd'), coalesce(max(variant_cd), 1))
from public.spotlot_variant_ref;
