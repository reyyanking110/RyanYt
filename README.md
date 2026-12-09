# RyanYt

**Create. Automate. Grow.** A Next.js creator-workflow workspace with Supabase Auth and private video uploads, plus an optional FastAPI video-inspection service. YouTube/AI production integrations remain separate follow-up work; this repository does not pretend those flows are active.

## Implemented

- Existing responsive creator workspace and local rules-based SEO metadata draft endpoint (not an LLM; review suggestions before use).
- Supabase email/password registration and sign-in, email confirmation callback, password reset/update, sign-out, and cookie session refresh through Next.js `proxy.ts`.
- The dashboard is gated behind a verified Supabase user when Supabase env vars are set. When not configured, the local UI preview stays available, but upload is disabled.
- Private raw-video storage workflow: browser-side file-type/size checks, 50 MB per-file cap, user-prefixed random object paths, private Supabase Storage upload, metadata row creation, rollback attempt if the row insert fails, and per-user upload history.
- RLS migration for the private `raw-videos` bucket and `video_assets` metadata table. Storage read/insert/update/delete is restricted to the authenticated user's UUID folder; table rows are restricted by `user_id`.
- FastAPI `/inspect` endpoint for temporary size/type validation and FFprobe inspection. It does not persist or transform video.
- Dashboard does not fabricate channel analytics or upload statuses.

## Not implemented yet

FFmpeg editing/render queues, subtitles/captions, thumbnail generation, YouTube OAuth, YouTube publishing/scheduling, real YouTube Analytics sync, and admin/user management are not included in this stage. We have intentionally stopped at authentication and upload groundwork rather than marking later phases complete.

## Local setup: Supabase Auth and storage

1. A dedicated Supabase project named **RyanYt** has been created in `ap-south-1` (project ref `nwgrripkvpczfvyetotj`). The unrelated pre-existing connected project was not changed.
2. Migration [`supabase/migrations/202612090001_private_video_uploads.sql`](supabase/migrations/202612090001_private_video_uploads.sql) has been applied to that dedicated project. A follow-up [`20261209102447_video_assets_authenticated_policy.sql`](supabase/migrations/20261209102447_video_assets_authenticated_policy.sql) narrows metadata access to the authenticated role. The private bucket, 50 MiB cap and owner RLS policies are in place. Do not make `raw-videos` public.
3. Email signups and confirmation-required mode are enabled. Redirect allow-list entries include local development and the current Arena preview. Add your deployed origin (`https://your-domain/**`) before production signup. Default Supabase email delivery limits may require configuring SMTP for production.
4. Local `.env.local` is configured with the dedicated project's URL and publishable key; it is gitignored. No service-role/secret key is in the application environment. For a fresh checkout, set local values as below (the publishable/anon key is safe to expose in the browser; never use a service-role/secret key here):

```bash
cp .env.example .env.local
# Set NEXT_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
# Set NEXT_PUBLIC_SUPABASE_ANON_KEY=<publishable-or-anon-key>
```

5. Run the app:

```bash
npm install
npm run dev
```

Create an account, confirm the email, sign in, then choose **Upload a video**. Supported types are MP4, MOV, WebM and MKV. Files are capped at 50 MB to keep this implementation compatible with standard Supabase Storage uploads and free-tier limits. Larger files need a verified resumable/TUS upload implementation and plan-appropriate storage limits; the app rejects them rather than silently using a non-resumable request.

The server uses Supabase Auth's signed session cookies via `@supabase/ssr`; user identity is checked with `auth.getUser()` and data access is independently protected by RLS. The browser receives only the publishable/anon key. Do not deploy with a service-role key in any `NEXT_PUBLIC_*` variable.

## Vercel multi-service layout

`vercel.json` defines two services: `app` (Next.js) and `backend` (FastAPI). Only `app` receives public traffic through the catch-all rewrite. `backend` remains internal because `/inspect` is not yet authenticated; there is deliberately no public `/api/*` rewrite to FastAPI, so existing Next.js `/api/health` and `/api/metadata` routes are preserved. The app declares a service binding to the internal backend URL as `VIDEO_API_URL`; the health route uses that runtime binding to probe the backend `/health` endpoint. Do not define `VIDEO_API_URL` manually in Vercel environment variables.

Use `vercel dev` to run both services and exercise the binding locally. Plain `npm run dev` does not inject Vercel service bindings, so its health response reports the video service as `unconfigured`. No Vercel project is currently linked to this repository; project creation/deployment is separate from this repo configuration.

## FastAPI optional inspection service

Requirements: Python 3.10+ and FFmpeg/FFprobe installed.

```bash
python -m venv .venv
. .venv/bin/activate
pip install -r backend/requirements.txt
uvicorn backend.main:app --host 0.0.0.0 --port 8000
```

The inspection route stores input temporarily and deletes it after FFprobe returns. It is not currently called by the authenticated upload flow. Do not expose it publicly until it has authenticated user identity, request quotas and private object-storage integration.

## Verification and limitations

```bash
npm run typecheck
npm run build
npm audit
python -m compileall -q backend
```

The dedicated Supabase Auth, database, REST and Storage services are healthy; the migration, private bucket, 50 MiB storage cap and RLS policies have been verified on project `nwgrripkvpczfvyetotj`. The local preview is configured and the unauthenticated root returns the sign-in screen. A RyanYt Vercel project was not present, so production hosting variables have not been configured and no deployment was made. End-to-end account/email/upload tests are still pending: they require two test inboxes you control (for confirmation, reset and cross-user testing). No test accounts, file objects, service-role keys or database passwords have been created/stored by the app. No Supabase service-role key belongs in this repository.

Production readiness still needs rate limiting, email delivery configuration, object lifecycle cleanup, audit/abuse monitoring, resumable upload support for larger media, and automated RLS integration tests. Published-video features must preserve explicit user approval and YouTube API policy compliance.
