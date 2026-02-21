-- Supabase SQL: Create the orders table
-- Run this in the Supabase SQL Editor

create table if not exists orders (
  order_id uuid primary key default gen_random_uuid(),
  created_at timestamptz default now(),
  status text not null default 'created',
  tshirt_color text not null,
  tshirt_size text not null,
  print_zone text not null,
  image_url text,
  text_overlay jsonb,
  user_email text not null,
  vendor_notified_at timestamptz
);

-- Create the storage bucket for print files (run once)
-- insert into storage.buckets (id, name, public)
-- values ('print-files', 'print-files', false)
-- on conflict do nothing;
