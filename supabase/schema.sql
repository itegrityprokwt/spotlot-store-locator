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
