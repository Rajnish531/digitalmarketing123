# GI DIGITAL — Database Schema & Future Supabase PostgreSQL Migration Plan

## Current Runtime Architecture
- **Database**: Google Cloud SQL for PostgreSQL (Developer Edition)
- **ORM**: Drizzle ORM (`drizzle-orm/node-postgres`)
- **Primary Keys**: UUID (`gen_random_uuid()`), timestamps with time zone (`timestamptz`)
- **Repository Layer**: All database queries are isolated inside `src/db/repository.ts`. React components never import database drivers or SQL directly.
- **Authentication**: Firebase Authentication (Google Sign-In popup + server-side cryptographic ID token verification via `firebase-admin`). Admin access requires an active row in `admin_users` or explicit inclusion in server-side `ADMIN_ALLOWED_EMAILS`.

## Tables
1. `admin_users` — Authorized team members, roles (`super_admin`, `admin`, `analyst`), Firebase UID link.
2. `services` — Editable service catalog content (slug, title, summary, deliverables, FAQs).
3. `audit_records` — Preliminary Growth Lab audit snapshots (`reference_code`, `tool_type`, `mode`, `findings_payload`, `limitations`).
4. `leads` — Permanent customer enquiries with consent flags/timestamp, UTM attribution, optional FK to `audit_records`, CRM status, assignment, and follow-up date.
5. `lead_notes` — Internal team follow-up notes linked via FK (`ON DELETE CASCADE`) to `leads`.
6. `notifications` — In-app new-enquiry and status-change alerts for the admin dashboard.
7. `activity_logs` — Audit trail for lead creation, updates, notes, and service changes.

## Exporting Your Data
1. Sign into `/admin` as an authorized administrator.
2. Click **Export JSON Snapshot** (`/api/admin/export/snapshot.json`) or **Export Leads CSV** (`/api/admin/leads/export.csv`).
3. Alternatively run `pg_dump` directly against your PostgreSQL database:
   ```bash
   pg_dump --format=custom --no-owner --no-privileges \
     -h <HOST> -U <USER> -d <DB_NAME> > gi_digital_backup.dump
   ```

## Migrating Later to Supabase PostgreSQL
1. **Create a Supabase project** and copy its PostgreSQL connection credentials.
2. **Apply schema**: Update `src/db/drizzle.config.ts` to point at Supabase (with `ssl: 'require'`) and run:
   ```bash
   npx drizzle-kit push --config=src/db/drizzle.config.ts
   ```
3. **Import data**: Restore your `pg_dump` backup (`pg_restore --no-owner --no-privileges -d <SUPABASE_URI> gi_digital_backup.dump`) or load rows from `gi-digital-postgres-export.json` in FK order: `admin_users` → `services` → `audit_records` → `leads` → `lead_notes` → `notifications` → `activity_logs`.
4. **Update pool config**: Replace `SQL_HOST`/`SQL_USER`/`SQL_PASSWORD`/`SQL_DB_NAME` inside `src/db/index.ts` with your Supabase connection details. No React components or business rules need rewriting.
5. **Switch authentication (optional)**: Replace `src/lib/firebase.ts` and `src/middleware/auth.ts` with Supabase Auth (`supabase.auth.getUser(jwt)`). Map existing `admin_users.email` to the new Supabase user `id` (`admin_users.uid`).
6. **Enable Row Level Security (RLS)** on Supabase tables if you ever expose PostgREST directly to browsers. Keep `leads`, `lead_notes`, `notifications`, and `activity_logs` restricted to authenticated admin roles only.

## Pre-Launch Security Checklist
- [ ] Verify `ADMIN_ALLOWED_EMAILS` is configured in production Secrets (or admin accounts provisioned via `src/db/bootstrap-admin.ts`).
- [ ] Confirm `/api/admin/*` returns `401` when unauthenticated and `403` for non-admin Google accounts.
- [ ] Keep all database credentials and API keys strictly server-side (never prefixed with `VITE_`).
- [ ] Review Privacy Policy & Terms contact details and update `VITE_CONTACT_EMAIL` and `VITE_WHATSAPP_NUMBER`.
- [ ] Configure optional free-tier CAPTCHA / SMTP email notification provider only if desired.
- [ ] Periodically export JSON/CSV backups before major edits.
