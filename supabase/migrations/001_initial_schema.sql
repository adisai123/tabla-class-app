-- Tabla Class App - starter schema
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  role text not null check (role in ('teacher','student')),
  phone text,
  created_at timestamptz not null default now()
);

create table if not exists public.students (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null references auth.users(id),
  user_id uuid unique references auth.users(id) on delete set null,
  name text not null,
  phone text,
  email text,
  billing_type text not null default 'per_class' check (billing_type in ('per_class','monthly')),
  fee_rate numeric(12,2) not null default 0 check (fee_rate >= 0),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.classes (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students(id),
  teacher_id uuid not null references auth.users(id),
  class_date timestamptz not null,
  duration_minutes integer not null default 60 check (duration_minutes > 0),
  status text not null default 'scheduled' check (status in ('scheduled','completed','cancelled')),
  notes text,
  cancellation_reason text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.invoices (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students(id),
  teacher_id uuid not null references auth.users(id),
  billing_month date not null,
  amount numeric(12,2) not null check (amount >= 0),
  due_date date not null,
  status text not null default 'unpaid' check (status in ('unpaid','partially_paid','paid')),
  created_at timestamptz not null default now(),
  unique(student_id,billing_month)
);

create table if not exists public.fee_charges (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students(id),
  teacher_id uuid not null references auth.users(id),
  class_id uuid unique references public.classes(id),
  invoice_id uuid unique references public.invoices(id),
  description text not null,
  amount numeric(12,2) not null check (amount >= 0),
  charge_date date not null default current_date,
  created_at timestamptz not null default now(),
  check ((class_id is not null and invoice_id is null) or (class_id is null and invoice_id is not null))
);

create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students(id),
  teacher_id uuid not null references auth.users(id),
  amount numeric(12,2) not null check (amount > 0),
  payment_mode text not null check (payment_mode in ('UPI','CASH','BANK_TRANSFER','ONLINE')),
  payment_status text not null default 'completed' check (payment_status in ('pending','completed','failed','refunded')),
  payment_date timestamptz not null default now(),
  transaction_reference text unique,
  remarks text,
  created_at timestamptz not null default now()
);

create table if not exists public.payment_allocations (
  id uuid primary key default gen_random_uuid(),
  payment_id uuid not null references public.payments(id),
  fee_charge_id uuid not null references public.fee_charges(id),
  amount numeric(12,2) not null check (amount > 0),
  created_at timestamptz not null default now(),
  unique(payment_id,fee_charge_id)
);

create table if not exists public.device_tokens (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  expo_push_token text not null,
  platform text not null check (platform in ('ios','android')),
  created_at timestamptz not null default now(),
  unique(user_id,expo_push_token)
);

create index if not exists idx_students_teacher on public.students(teacher_id);
create index if not exists idx_students_user on public.students(user_id);
create index if not exists idx_classes_student_date on public.classes(student_id,class_date);
create index if not exists idx_classes_teacher_date on public.classes(teacher_id,class_date);
create index if not exists idx_payments_student on public.payments(student_id);
create index if not exists idx_fee_charges_student on public.fee_charges(student_id);
create index if not exists idx_invoices_student_month on public.invoices(student_id,billing_month);

create or replace function public.create_class_charge()
returns trigger language plpgsql security definer set search_path = ''
as $$
declare v_type text; v_fee numeric(12,2);
begin
  if new.status = 'completed' and (tg_op = 'INSERT' or old.status is distinct from 'completed') then
    select billing_type, fee_rate into v_type, v_fee
    from public.students where id = new.student_id;
    if v_type = 'per_class' then
      insert into public.fee_charges(student_id,teacher_id,class_id,description,amount,charge_date)
      values(new.student_id,new.teacher_id,new.id,'Tabla class fee',v_fee,(new.class_date at time zone 'Asia/Kolkata')::date)
      on conflict (class_id) do nothing;
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists class_completed_charge on public.classes;
create trigger class_completed_charge after insert or update of status on public.classes
for each row execute function public.create_class_charge();

create or replace function public.create_invoice_charge()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.fee_charges(student_id,teacher_id,invoice_id,description,amount,charge_date)
  values(new.student_id,new.teacher_id,new.id,'Monthly tabla class fee',new.amount,new.billing_month)
  on conflict (invoice_id) do nothing;
  return new;
end;
$$;

drop trigger if exists invoice_charge_created on public.invoices;
create trigger invoice_charge_created after insert on public.invoices
for each row execute function public.create_invoice_charge();

create or replace function public.owns_student(p_student_id uuid)
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.students s
    where s.id = p_student_id
      and (s.teacher_id = (select auth.uid()) or s.user_id = (select auth.uid()))
  );
$$;

revoke all on function public.owns_student(uuid) from public;
grant execute on function public.owns_student(uuid) to authenticated;

alter table public.profiles enable row level security;
alter table public.students enable row level security;
alter table public.classes enable row level security;
alter table public.invoices enable row level security;
alter table public.fee_charges enable row level security;
alter table public.payments enable row level security;
alter table public.payment_allocations enable row level security;
alter table public.device_tokens enable row level security;

drop policy if exists "profile_select_self" on public.profiles;
create policy "profile_select_self" on public.profiles for select to authenticated
using (id = (select auth.uid()));

drop policy if exists "teacher_students_all" on public.students;
create policy "teacher_students_all" on public.students for all to authenticated
using (teacher_id = (select auth.uid()))
with check (teacher_id = (select auth.uid()));

drop policy if exists "student_select_self" on public.students;
create policy "student_select_self" on public.students for select to authenticated
using (user_id = (select auth.uid()));

drop policy if exists "teacher_classes_all" on public.classes;
create policy "teacher_classes_all" on public.classes for all to authenticated
using (teacher_id = (select auth.uid()) and public.owns_student(student_id))
with check (teacher_id = (select auth.uid()) and public.owns_student(student_id));

drop policy if exists "student_classes_select" on public.classes;
create policy "student_classes_select" on public.classes for select to authenticated
using (exists (select 1 from public.students s where s.id = student_id and s.user_id = (select auth.uid())));

drop policy if exists "teacher_invoices_all" on public.invoices;
create policy "teacher_invoices_all" on public.invoices for all to authenticated
using (teacher_id = (select auth.uid()) and public.owns_student(student_id))
with check (teacher_id = (select auth.uid()) and public.owns_student(student_id));

drop policy if exists "student_invoices_select" on public.invoices;
create policy "student_invoices_select" on public.invoices for select to authenticated
using (public.owns_student(student_id));

drop policy if exists "teacher_charges_all" on public.fee_charges;
create policy "teacher_charges_all" on public.fee_charges for all to authenticated
using (teacher_id = (select auth.uid()) and public.owns_student(student_id))
with check (teacher_id = (select auth.uid()) and public.owns_student(student_id));

drop policy if exists "student_charges_select" on public.fee_charges;
create policy "student_charges_select" on public.fee_charges for select to authenticated
using (public.owns_student(student_id));

drop policy if exists "teacher_payments_all" on public.payments;
create policy "teacher_payments_all" on public.payments for all to authenticated
using (teacher_id = (select auth.uid()) and public.owns_student(student_id))
with check (teacher_id = (select auth.uid()) and public.owns_student(student_id));

drop policy if exists "student_payments_select" on public.payments;
create policy "student_payments_select" on public.payments for select to authenticated
using (public.owns_student(student_id));

drop policy if exists "teacher_allocations_all" on public.payment_allocations;
create policy "teacher_allocations_all" on public.payment_allocations for all to authenticated
using (
  exists(select 1 from public.payments p where p.id = payment_id and p.teacher_id = (select auth.uid()))
)
with check (
  exists (
    select 1 from public.payments p
    join public.fee_charges fc on fc.id = fee_charge_id
    where p.id = payment_id and p.teacher_id = (select auth.uid())
      and p.student_id = fc.student_id
  )
);

drop policy if exists "student_allocations_select" on public.payment_allocations;
create policy "student_allocations_select" on public.payment_allocations for select to authenticated
using (
  exists(select 1 from public.payments p where p.id = payment_id and public.owns_student(p.student_id))
);

drop policy if exists "device_tokens_self" on public.device_tokens;
create policy "device_tokens_self" on public.device_tokens for all to authenticated
using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));

create or replace view public.student_summary with (security_invoker = true) as
select
  s.id as student_id,
  s.name,
  s.phone,
  s.billing_type,
  s.fee_rate,
  count(distinct c.id) filter(where c.status = 'completed') as classes_done,
  count(distinct c.id) filter(where c.status = 'scheduled') as future_classes,
  coalesce(ch.total_billed,0) as total_billed,
  coalesce(pay.total_paid,0) as total_paid,
  coalesce(ch.total_billed,0) - coalesce(pay.total_paid,0) as pending_fee
from public.students s
left join public.classes c on c.student_id = s.id
left join (select student_id,sum(amount) total_billed from public.fee_charges group by student_id) ch on ch.student_id = s.id
left join (select student_id,sum(amount) total_paid from public.payments where payment_status = 'completed' group by student_id) pay on pay.student_id = s.id
where s.is_active = true
group by s.id,ch.total_billed,pay.total_paid;

grant select on public.student_summary to authenticated;

-- Realtime for live schedule and payment updates
do $$
begin
  alter publication supabase_realtime add table public.classes;
exception when duplicate_object then null;
end $$;
do $$
begin
  alter publication supabase_realtime add table public.payments;
exception when duplicate_object then null;
end $$;
