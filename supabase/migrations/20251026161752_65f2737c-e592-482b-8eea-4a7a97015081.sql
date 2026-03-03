-- Create profiles table for additional user information
create table public.profiles (
  id uuid references auth.users(id) on delete cascade primary key,
  full_name text not null,
  email text not null,
  created_at timestamp with time zone default now()
);

-- Enable RLS on profiles
alter table public.profiles enable row level security;

-- Profiles policies
create policy "Users can view their own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users can insert their own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

create policy "Users can update their own profile"
  on public.profiles for update
  using (auth.uid() = id);

-- Create face_data table to store face descriptors
create table public.face_data (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  face_descriptor jsonb not null,
  created_at timestamp with time zone default now(),
  unique(user_id)
);

-- Enable RLS on face_data
alter table public.face_data enable row level security;

-- Face data policies
create policy "Users can view their own face data"
  on public.face_data for select
  using (auth.uid() = user_id);

create policy "Users can insert their own face data"
  on public.face_data for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own face data"
  on public.face_data for update
  using (auth.uid() = user_id);

-- Function to handle new user registration
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, email)
  values (
    new.id,
    new.raw_user_meta_data->>'full_name',
    new.email
  );
  return new;
end;
$$;

-- Trigger for new user creation
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();