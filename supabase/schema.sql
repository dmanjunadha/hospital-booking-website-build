-- MediCare hospital booking schema (Supabase / Postgres)
-- Run once on a fresh project. Seed data lives in supabase/seed.sql.

begin;

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  role text not null default 'patient' check (role in ('patient', 'doctor', 'admin')),
  full_name text,
  phone text,
  gender text check (gender in ('male', 'female', 'other')),
  dob date,
  blood_group text check (blood_group in ('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-')),
  avatar_url text,
  medical_history text,
  created_at timestamptz not null default now()
);

create table public.departments (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  description text not null default '',
  icon text not null default 'stethoscope',
  created_at timestamptz not null default now()
);

create table public.doctors (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid unique references public.profiles(id) on delete set null,
  full_name text not null,
  avatar_url text,
  department_id uuid not null references public.departments(id) on delete restrict,
  specialization text not null,
  diseases_treated text[] not null default '{}',
  qualification text not null default '',
  experience_years int not null default 0 check (experience_years >= 0 and experience_years <= 70),
  fee numeric(10, 2) not null default 0 check (fee >= 0),
  bio text not null default '',
  rating numeric(2, 1) not null default 0 check (rating >= 0 and rating <= 5),
  review_count int not null default 0,
  created_at timestamptz not null default now()
);

create table public.doctor_availability (
  id uuid primary key default gen_random_uuid(),
  doctor_id uuid not null references public.doctors(id) on delete cascade,
  day_of_week smallint not null check (day_of_week between 0 and 6),
  start_time time not null,
  end_time time not null,
  slot_duration_minutes int not null default 30 check (slot_duration_minutes between 10 and 120),
  check (end_time > start_time),
  unique (doctor_id, day_of_week)
);

create table public.appointments (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid not null references public.profiles(id) on delete cascade,
  doctor_id uuid not null references public.doctors(id) on delete restrict,
  appointment_date date not null,
  time_slot time not null,
  reason text not null check (char_length(reason) between 3 and 1000),
  status text not null default 'pending' check (status in ('pending', 'confirmed', 'completed', 'cancelled')),
  created_at timestamptz not null default now()
);

-- One active booking per doctor/date/slot. Cancelled bookings free the slot.
create unique index appointments_unique_active_slot
  on public.appointments (doctor_id, appointment_date, time_slot)
  where status <> 'cancelled';
create index appointments_patient_idx on public.appointments (patient_id);
create index appointments_doctor_date_idx on public.appointments (doctor_id, appointment_date);

create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  appointment_id uuid not null unique references public.appointments(id) on delete cascade,
  patient_id uuid not null references public.profiles(id) on delete cascade,
  doctor_id uuid not null references public.doctors(id) on delete cascade,
  rating smallint not null check (rating between 1 and 5),
  comment text check (char_length(comment) <= 1000),
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Helper functions
-- ---------------------------------------------------------------------------

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

create or replace function public.current_doctor_id()
returns uuid language sql stable security definer set search_path = '' as $$
  select id from public.doctors where profile_id = auth.uid() limit 1;
$$;

-- Public slot occupancy (times only, no patient data).
create or replace function public.get_booked_slots(p_doctor_id uuid, p_date date)
returns setof time language sql stable security definer set search_path = '' as $$
  select time_slot from public.appointments
  where doctor_id = p_doctor_id and appointment_date = p_date and status <> 'cancelled';
$$;

-- New auth users always start as patients; role is never taken from metadata.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, email, full_name, role)
  values (new.id, new.email, nullif(new.raw_user_meta_data ->> 'full_name', ''), 'patient')
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Server-side slot validation: date in future, slot inside the doctor's schedule grid.
create or replace function public.validate_appointment_slot()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  avail public.doctor_availability%rowtype;
  offset_minutes int;
begin
  if tg_op = 'UPDATE'
     and new.appointment_date = old.appointment_date
     and new.time_slot = old.time_slot then
    return new;
  end if;

  if new.appointment_date < current_date then
    raise exception 'Appointment date must be today or later';
  end if;

  select * into avail from public.doctor_availability
  where doctor_id = new.doctor_id and day_of_week = extract(dow from new.appointment_date)::smallint;

  if not found then
    raise exception 'Doctor is not available on this day';
  end if;

  offset_minutes := extract(epoch from (new.time_slot - avail.start_time))::int / 60;
  if new.time_slot < avail.start_time
     or new.time_slot + make_interval(mins => avail.slot_duration_minutes) > avail.end_time
     or offset_minutes % avail.slot_duration_minutes <> 0 then
    raise exception 'Selected time slot is outside the doctor''s schedule';
  end if;

  return new;
end;
$$;

create trigger appointments_validate_slot
  before insert or update of appointment_date, time_slot on public.appointments
  for each row execute function public.validate_appointment_slot();

-- Role-aware status / reschedule rules.
create or replace function public.enforce_appointment_rules()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  is_adm boolean := public.is_admin();
  is_doc boolean := new.doctor_id = public.current_doctor_id();
begin
  if uid is null then
    return new; -- trusted server roles (migrations, service role)
  end if;

  if tg_op = 'INSERT' then
    if not is_adm then
      new.status := 'pending';
    end if;
    return new;
  end if;

  if new.patient_id <> old.patient_id or new.doctor_id <> old.doctor_id then
    raise exception 'Patient and doctor cannot be changed';
  end if;

  if is_adm then
    return new;
  end if;

  if is_doc then
    if new.appointment_date <> old.appointment_date or new.time_slot <> old.time_slot then
      raise exception 'Doctors cannot reschedule appointments';
    end if;
    if new.status <> old.status and not (
      (old.status = 'pending' and new.status in ('confirmed', 'cancelled')) or
      (old.status = 'confirmed' and new.status in ('completed', 'cancelled'))
    ) then
      raise exception 'Invalid status change';
    end if;
    return new;
  end if;

  if old.patient_id = uid then
    if old.status in ('completed', 'cancelled') then
      raise exception 'This appointment can no longer be changed';
    end if;
    if new.status <> old.status and new.status <> 'cancelled' then
      raise exception 'Patients can only cancel appointments';
    end if;
    if new.appointment_date <> old.appointment_date or new.time_slot <> old.time_slot then
      new.status := 'pending';
    end if;
    return new;
  end if;

  raise exception 'Not allowed';
end;
$$;

create trigger appointments_enforce_rules
  before insert or update on public.appointments
  for each row execute function public.enforce_appointment_rules();

-- Keep doctor rating in sync with reviews.
create or replace function public.refresh_doctor_rating()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  target uuid := coalesce(new.doctor_id, old.doctor_id);
begin
  update public.doctors d
  set rating = coalesce((select round(avg(r.rating)::numeric, 1) from public.reviews r where r.doctor_id = target), d.rating),
      review_count = (select count(*) from public.reviews r where r.doctor_id = target)
  where d.id = target;
  return null;
end;
$$;

create trigger reviews_refresh_rating
  after insert or update or delete on public.reviews
  for each row execute function public.refresh_doctor_rating();

-- Admin: link a doctor record to a registered user account (promotes to doctor).
create or replace function public.admin_link_doctor_account(p_doctor_id uuid, p_email text)
returns void language plpgsql security definer set search_path = '' as $$
declare
  target_profile uuid;
begin
  if not public.is_admin() then
    raise exception 'Not authorized';
  end if;

  select id into target_profile from public.profiles where lower(email) = lower(trim(p_email));
  if target_profile is null then
    raise exception 'No registered user with that email';
  end if;

  update public.profiles set role = 'patient'
  where id = (select profile_id from public.doctors where id = p_doctor_id) and role = 'doctor';

  update public.doctors set profile_id = target_profile where id = p_doctor_id;
  update public.profiles set role = 'doctor' where id = target_profile and role <> 'admin';
end;
$$;

-- ---------------------------------------------------------------------------
-- Grants + Row Level Security
-- ---------------------------------------------------------------------------

alter table public.profiles enable row level security;
alter table public.departments enable row level security;
alter table public.doctors enable row level security;
alter table public.doctor_availability enable row level security;
alter table public.appointments enable row level security;
alter table public.reviews enable row level security;

revoke all on public.profiles, public.departments, public.doctors,
  public.doctor_availability, public.appointments, public.reviews from anon, authenticated;

revoke execute on function public.admin_link_doctor_account(uuid, text) from public, anon;
grant execute on function public.admin_link_doctor_account(uuid, text) to authenticated;
grant execute on function public.get_booked_slots(uuid, date) to anon, authenticated;
grant execute on function public.is_admin() to anon, authenticated;
grant execute on function public.current_doctor_id() to anon, authenticated;

-- profiles
grant select on public.profiles to authenticated;
grant update (full_name, phone, gender, dob, blood_group, avatar_url, medical_history) on public.profiles to authenticated;

create policy profiles_select on public.profiles for select to authenticated using (
  id = auth.uid()
  or public.is_admin()
  or exists (
    select 1 from public.appointments a
    where a.patient_id = profiles.id and a.doctor_id = public.current_doctor_id()
  )
);
create policy profiles_update_own on public.profiles for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());

-- departments
grant select on public.departments to anon, authenticated;
grant insert, update, delete on public.departments to authenticated;
create policy departments_read on public.departments for select to anon, authenticated using (true);
create policy departments_admin_insert on public.departments for insert to authenticated with check (public.is_admin());
create policy departments_admin_update on public.departments for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy departments_admin_delete on public.departments for delete to authenticated using (public.is_admin());

-- doctors
grant select on public.doctors to anon, authenticated;
grant insert (full_name, avatar_url, department_id, specialization, diseases_treated, qualification, experience_years, fee, bio)
  on public.doctors to authenticated;
grant update (full_name, avatar_url, department_id, specialization, diseases_treated, qualification, experience_years, fee, bio)
  on public.doctors to authenticated;
grant delete on public.doctors to authenticated;
create policy doctors_read on public.doctors for select to anon, authenticated using (true);
create policy doctors_admin_insert on public.doctors for insert to authenticated with check (public.is_admin());
create policy doctors_admin_update on public.doctors for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy doctors_admin_delete on public.doctors for delete to authenticated using (public.is_admin());

-- doctor_availability
grant select on public.doctor_availability to anon, authenticated;
grant insert, update, delete on public.doctor_availability to authenticated;
create policy availability_read on public.doctor_availability for select to anon, authenticated using (true);
create policy availability_manage_insert on public.doctor_availability for insert to authenticated
  with check (public.is_admin() or doctor_id = public.current_doctor_id());
create policy availability_manage_update on public.doctor_availability for update to authenticated
  using (public.is_admin() or doctor_id = public.current_doctor_id())
  with check (public.is_admin() or doctor_id = public.current_doctor_id());
create policy availability_manage_delete on public.doctor_availability for delete to authenticated
  using (public.is_admin() or doctor_id = public.current_doctor_id());

-- appointments
grant select on public.appointments to authenticated;
grant insert (patient_id, doctor_id, appointment_date, time_slot, reason) on public.appointments to authenticated;
grant update (appointment_date, time_slot, status) on public.appointments to authenticated;
grant delete on public.appointments to authenticated;
create policy appointments_select on public.appointments for select to authenticated using (
  patient_id = auth.uid() or doctor_id = public.current_doctor_id() or public.is_admin()
);
create policy appointments_insert_own on public.appointments for insert to authenticated
  with check (patient_id = auth.uid());
create policy appointments_update on public.appointments for update to authenticated
  using (patient_id = auth.uid() or doctor_id = public.current_doctor_id() or public.is_admin())
  with check (patient_id = auth.uid() or doctor_id = public.current_doctor_id() or public.is_admin());
create policy appointments_admin_delete on public.appointments for delete to authenticated
  using (public.is_admin());

-- reviews
grant select on public.reviews to anon, authenticated;
grant insert (appointment_id, patient_id, doctor_id, rating, comment) on public.reviews to authenticated;
create policy reviews_read on public.reviews for select to anon, authenticated using (true);
create policy reviews_insert_own on public.reviews for insert to authenticated with check (
  patient_id = auth.uid()
  and exists (
    select 1 from public.appointments a
    where a.id = reviews.appointment_id
      and a.patient_id = auth.uid()
      and a.doctor_id = reviews.doctor_id
      and a.status = 'completed'
  )
);

-- Public reviewer names without exposing private profile data.
create or replace view public.doctor_reviews_public
with (security_invoker = false) as
  select r.id, r.doctor_id, r.rating, r.comment, r.created_at,
         coalesce(split_part(p.full_name, ' ', 1), 'Patient') as reviewer_name
  from public.reviews r
  left join public.profiles p on p.id = r.patient_id;
revoke all on public.doctor_reviews_public from anon, authenticated;
grant select on public.doctor_reviews_public to anon, authenticated;

commit;
