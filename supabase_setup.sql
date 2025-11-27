-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- MEMBERS Table
create table if not exists members (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users(id), -- Link to Supabase Auth
  name text not null,
  email text unique not null,
  role text default 'member', -- Added role column
  grade text default '6th Kyu',
  total_hours numeric default 0,
  last_attendance timestamp with time zone,
  join_date date default current_date,
  avatar text,
  status text default 'Active',
  mastered_techniques text[] default '{}',
  section text default 'Adult',
  assigned_weapon_id uuid
);

-- SESSIONS Table
create table if not exists sessions (
  id uuid primary key default uuid_generate_v4(),
  date timestamp with time zone not null,
  type text not null,
  attendee_ids uuid[] default '{}',
  duration numeric default 1.5,
  taught_technique_ids text[] default '{}'
);

-- PAYMENTS Table
create table if not exists payments (
  id uuid primary key default uuid_generate_v4(),
  member_id uuid references members(id) on delete cascade,
  amount numeric not null,
  date timestamp with time zone default now(),
  type text not null,
  status text default 'Paid'
);

-- INVENTORY Table
create table if not exists inventory (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  type text not null,
  condition text default 'Good',
  assigned_to_member_id uuid references members(id) on delete set null,
  purchase_date date
);

-- SETTINGS Table (Singleton)
create table if not exists settings (
  id serial primary key,
  club_name text default 'Aikido Club',
  teacher_name text default 'Sensei',
  hours_for_grade numeric default 20,
  session_duration numeric default 1.5,
  session_types jsonb default '["Regular", "Seminar", "Private"]',
  currency text default 'USD',
  dark_mode boolean default false,
  theme text default 'default', -- Added theme column
  language text default 'fr',
  default_session_time text default '18:30' -- Added default_session_time column
);

-- Insert default settings if not exists
insert into settings (id, club_name)
values (1, 'Aikido Club')
on conflict (id) do nothing;

-- ROW LEVEL SECURITY (RLS)

-- Enable RLS
alter table members enable row level security;
alter table sessions enable row level security;
alter table payments enable row level security;
alter table inventory enable row level security;
alter table settings enable row level security;

-- POLICIES

-- Helper function to check if user is admin
create or replace function is_admin()
returns boolean as $$
begin
  return exists (
    select 1 from members
    where user_id = auth.uid()
    and role = 'admin'
  );
end;
$$ language plpgsql security definer;

-- Helper function to check if user is coach/teacher
create or replace function is_coach()
returns boolean as $$
begin
  return exists (
    select 1 from members
    where user_id = auth.uid()
    and role in ('teacher', 'coach')
  );
end;
$$ language plpgsql security definer;

-- Settings: Everyone can read, only Admins can update
drop policy if exists "Enable read access for all users" on settings;
create policy "Enable read access for all users" on settings for select using (true);

drop policy if exists "Enable update for admins" on settings;
create policy "Enable update for admins" on settings for update using (is_admin());

-- Members:
-- Admins can do everything.
-- Members can read their own data.
drop policy if exists "Members can view their own profile" on members;
create policy "Members can view their own profile" on members for select
using (auth.uid() = user_id);

drop policy if exists "Admins can view all members" on members;
create policy "Admins can view all members" on members for select
using (is_admin());

drop policy if exists "Coaches can view all members" on members;
create policy "Coaches can view all members" on members for select
using (is_coach());

drop policy if exists "Admins can insert members" on members;
create policy "Admins can insert members" on members for insert
with check (is_admin());

drop policy if exists "Coaches can insert members" on members;
create policy "Coaches can insert members" on members for insert
with check (is_coach() and role <> 'admin');

drop policy if exists "Admins can update members" on members;
create policy "Admins can update members" on members for update
using (is_admin());

drop policy if exists "Coaches can update members" on members;
create policy "Coaches can update members" on members for update
using (is_coach())
with check (is_coach() and role <> 'admin');

drop policy if exists "Admins can delete members" on members;
create policy "Admins can delete members" on members for delete
using (is_admin());

-- Sessions:
-- Everyone can read sessions (schedule).
-- Only Admins can insert/update/delete.
drop policy if exists "Everyone can view sessions" on sessions;
create policy "Everyone can view sessions" on sessions for select using (true);

drop policy if exists "Admins can manage sessions" on sessions;
create policy "Admins can manage sessions" on sessions for all using (is_admin());

drop policy if exists "Coaches can manage sessions" on sessions;
create policy "Coaches can manage sessions" on sessions for all using (is_coach());

-- Inventory:
-- Admins manage inventory.
drop policy if exists "Admins manage inventory" on inventory;
create policy "Admins manage inventory" on inventory for all using (is_admin());

drop policy if exists "Coaches manage inventory" on inventory;
create policy "Coaches manage inventory" on inventory for all using (is_coach());

-- Payments:
-- Members can view their own payments.
-- Admins view all.
drop policy if exists "Members view own payments" on payments;
create policy "Members view own payments" on payments for select
using ( auth.uid() in (select user_id from members where id = member_id) );

drop policy if exists "Admins manage payments" on payments;
create policy "Admins manage payments" on payments for all using (is_admin());

-- TRIGGER to handle new user signup
-- When a user signs up, if their email matches a member, link them.
create or replace function link_member_to_user() returns trigger as $$
begin
  update members
  set user_id = new.id
  where email = new.email;
  return new;
end;
$$ language plpgsql security definer;

create or replace trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure link_member_to_user();
