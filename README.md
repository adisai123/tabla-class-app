# Tabla Class App

Expo + React Native + TypeScript + Expo Router + Supabase starter for an individual tabla-teaching business.

## Included

- Teacher/student route groups and role-aware entry routing
- Supabase Auth client with SecureStore persistence on native
- Student CRUD starter
- Individual class scheduling, completion and cancellation
- Student schedule with Supabase Realtime refresh
- Manual payment recording and payment history
- Supabase migration with core tables, billing ledger, RLS and summary view
- Expo push-token registration starter
- Edge Function starter for teacher-created student invitations

## Requirements
npm install lucide-react-native@latest
npx expo install react-native-svg
npx expo install --fix
- Node.js LTS
- Expo-compatible Android/iOS development environment
- Supabase project
- EAS project ID for push notifications

## Setup

```bash
npm install
cp .env.example .env
```

Fill `.env` with your Supabase project URL and publishable key.

Apply the migration:

```bash
npx supabase login
npx supabase link --project-ref YOUR_PROJECT_REF
npx supabase db push
```

Or paste `supabase/migrations/001_initial_schema.sql` into Supabase SQL Editor.

Start:

```bash
npx expo start
```

## Create the first teacher

1. Create the teacher account using Supabase Dashboard > Authentication > Users.
2. Copy the user's UUID.
3. Insert a profile row using the SQL editor:

```sql
insert into public.profiles (id, full_name, role)
values ('AUTH_USER_UUID', 'Teacher Name', 'teacher');
```

Do not allow public users to set their own role.

## Teacher-created student accounts

Deploy the `create-student` Edge Function and configure its secrets:

```bash
npx supabase secrets set SUPABASE_URL=https://YOUR_PROJECT.supabase.co
npx supabase secrets set SUPABASE_SERVICE_ROLE_KEY=YOUR_SERVICE_ROLE_KEY
```

Deploy:

```bash
npx supabase functions deploy create-student
```

Call it from a signed-in teacher session. The function checks the caller's teacher profile, invites the student by email, creates the student profile and links the student record.

## Billing model

- `per_class`: when a class changes to `completed`, a database trigger creates one fee charge using the fee rate at that time.
- `monthly`: create an invoice for the billing month; a trigger creates its fee charge.
- Payments are recorded separately.
- `payment_allocations` links a payment to one or more fee charges.

The included dashboard summary shows aggregate charges and completed payments. For reliable outstanding balances, use allocations and the per-charge balance query; do not treat overpayment as a negative unpaid amount.

## Important production work

This is a runnable starter, not a finished audited payment system.

Before production:
- Review RLS policies against your exact deployment and test as both teacher and student.
- Restrict profile creation and role changes to trusted server-side workflows.
- Add transactional payment allocation and advance-credit handling.
- Add invoice generation schedule and due-date policies.
- Add Razorpay order creation and webhook signature verification in Edge Functions.
- Add WhatsApp Business Cloud API templates and consent/opt-out handling.
- Add notification scheduling, cancellation/rescheduling reconciliation and delivery logging.
- Add audit logging and immutable financial transaction rules.
- Configure EAS Build, push credentials, app identifiers and privacy disclosures.

Never put the Supabase service-role key, Razorpay secret or WhatsApp token in the mobile app.
