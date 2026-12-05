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
