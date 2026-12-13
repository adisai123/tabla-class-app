# Edge Functions

`create-student` is included as a starter. Deploy with Supabase CLI.

Still to implement:
- `generate-monthly-invoices`: scheduled monthly invoice generation.
- `create-payment-order`: create Razorpay order server-side.
- `verify-payment`: verify gateway webhook signature and update payment status.
- `send-notification`: dispatch Expo push and WhatsApp template notifications.
- Reminder scheduler and delivery log/retry handling.

Never put service-role, Razorpay secret, or WhatsApp access token in the Expo app.
