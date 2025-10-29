-- Create tables for mental health care application

-- Drop and recreate user_auth table
drop table if exists user_auth cascade;

create table user_auth (
  id uuid default gen_random_uuid() primary key,
  email text unique not null,
  password text not null, -- Note: In production, use proper password hashing
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable Row Level Security (RLS)
alter table user_auth enable row level security;

-- Drop and recreate user_profiles table
drop table if exists user_profiles cascade;

create table user_profiles (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  email text unique not null,
  role text not null check (role in ('patient', 'therapist', 'admin')),
  ethereum_address text unique not null,
  age integer,
  gender text,
  specialization text,
  license text,
  consultation_fee text,
  is_verified boolean default false,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable Row Level Security (RLS)
alter table user_profiles enable row level security;

-- Drop and recreate appointments table
drop table if exists appointments cascade;

create table appointments (
  id uuid default gen_random_uuid() primary key,
  patient_id uuid references user_profiles(id) not null,
  therapist_id uuid references user_profiles(id) not null,
  date date not null,
  time time not null,
  status text not null check (status in ('pending', 'confirmed', 'completed', 'cancelled')),
  notes text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable Row Level Security (RLS)
alter table appointments enable row level security;

-- Drop existing policies if they exist
drop policy if exists "Users can access their own auth data" on user_auth;
drop policy if exists "Anyone can insert into user_auth" on user_auth;
drop policy if exists "Public read access to user_auth" on user_auth;
drop policy if exists "Public insert access to user_auth" on user_auth;
drop policy if exists "Public update access to user_auth" on user_auth;
drop policy if exists "Users can view their own profile" on user_profiles;
drop policy if exists "Users can update their own profile" on user_profiles;
drop policy if exists "Anyone can create a new profile" on user_profiles;
drop policy if exists "Public read access to user_profiles" on user_profiles;
drop policy if exists "Public update access to user_profiles" on user_profiles;
drop policy if exists "Public insert access to user_profiles" on user_profiles;
drop policy if exists "Patients and therapists can view their appointments" on appointments;
drop policy if exists "Patients can create appointments" on appointments;
drop policy if exists "Patients and therapists can update their appointments" on appointments;

-- Create policies for user_auth
create policy "Public read access to user_auth"
  on user_auth for select
  using ( true );

create policy "Public insert access to user_auth"
  on user_auth for insert
  with check ( true );

create policy "Public update access to user_auth"
  on user_auth for update
  using ( true );

-- Create policies for user_profiles
create policy "Public read access to user_profiles"
  on user_profiles for select
  using ( true );

create policy "Public update access to user_profiles"
  on user_profiles for update
  using ( true );

create policy "Public insert access to user_profiles"
  on user_profiles for insert
  with check ( true );

-- Create policies for appointments
create policy "Patients and therapists can view their appointments"
  on appointments for select
  using (
    auth.uid() in (
      select id from user_profiles where id = patient_id or id = therapist_id
    )
  );

create policy "Patients can create appointments"
  on appointments for insert
  with check (
    auth.uid() in (
      select id from user_profiles where id = patient_id
    )
  );

create policy "Patients and therapists can update their appointments"
  on appointments for update
  using (
    auth.uid() in (
      select id from user_profiles where id = patient_id or id = therapist_id
    )
  );

-- Drop existing indexes if they exist
drop index if exists user_profiles_email_idx;
drop index if exists user_profiles_ethereum_address_idx;
drop index if exists appointments_patient_id_idx;
drop index if exists appointments_therapist_id_idx;
drop index if exists appointments_date_time_idx;
drop index if exists user_auth_email_idx;

-- Create indexes for better performance
create index if not exists user_profiles_email_idx on user_profiles(email);
create index if not exists user_profiles_ethereum_address_idx on user_profiles(ethereum_address);
create index if not exists appointments_patient_id_idx on appointments(patient_id);
create index if not exists appointments_therapist_id_idx on appointments(therapist_id);
create index if not exists appointments_date_time_idx on appointments(date, time);
create index if not exists user_auth_email_idx on user_auth(email);