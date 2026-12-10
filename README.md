# RyanYt

**Create. Automate. Grow.** A Next.js creator-workflow workspace with Supabase Auth, private video uploads, a Phase 1 YouTube OAuth connection flow, and an optional FastAPI video-inspection service. YouTube publishing/analytics and AI production integrations remain separate follow-up work.

## Implemented

- Existing responsive creator workspace and local rules-based SEO metadata draft endpoint (not an LLM; review suggestions before use).
- Supabase email/password registration and sign-in, email confirmation callback, password reset/update, sign-out, and cookie session refresh through Next.js `proxy.ts`.
- Public homepage at `/` is always accessible without a session. The shared authenticated workspace is served at `/dashboard`, `/analytics`, `/channels`, `/settings`, `/videos` and `/create`; its route-group server layout verifies the Supabase user and redirects unauthenticated requests to `/login`.
- Login and signup are available at `/login` and `/signup`. Successful sign-in, signup with an active session, email-confirmation callback and password update redirect to `/dashboard`; signing out returns to `/`.
- Private raw-video storage workflow: browser-side file-type/size checks, 50 MB per-file cap, user-prefixed random object paths, private Supabase Storage upload, metadata row creation, rollback attempt if the row insert fails, and per-user upload history.
- RLS migration for the private `raw-videos` bucket and `video_assets` metadata table. Storage read/insert/update/delete is restricted to the authenticated user's UUID folder; table rows are restricted by `user_id`.
- Phase 1 YouTube OAuth Authorization Code + PKCE flow, authenticated-user/session binding, HMAC-signed one-time state cookie, requested YouTube read/upload scopes, server-side channel lookup, AES-256-GCM refresh-token encryption, and Connect/Disconnect UI. Publishing is not implemented. The upload scope is requested but not used by an upload feature in this release; reassess it before Google verification.
- YouTube token storage is behind RLS with no direct browser table grants; narrowly scoped security-definer RPCs bind access to `auth.uid()` and never return plaintext tokens.
- FastAPI `/inspect` endpoint for temporary size/type validation and FFprobe inspection. It does not persist or transform video.
- Dashboard does not fabricate channel analytics or upload statuses.

## Not implemented yet

FFmpeg editing/render queues, subtitles/captions, thumbnail generation, YouTube publishing/scheduling, real YouTube Analytics sync, and admin/user management are not included in this stage. The OAuth code is implemented, but a Google OAuth client has not been configured, so the real Google consent/callback flow has not been tested.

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

## YouTube OAuth Phase 1 setup

The migration `supabase/migrations/20261209113000_youtube_oauth_secure_store.sql` creates an RLS-protected token/channel table and per-user RPCs. It has been applied to the dedicated RyanYt Supabase project. The table has no `anon` or `authenticated` table grants; RPCs derive the owner from `auth.uid()` and return only channel metadata or an encrypted token envelope.

1. In Google Cloud, enable **YouTube Data API v3**, configure the OAuth consent screen, and create a **Web application** OAuth client.
2. Add this exact production redirect URI to the Google OAuth Web Client: `https://ryanyt.vercel.app/api/youtube/callback`. For local development, also register `http://localhost:3000/api/youtube/callback`.
3. Put these variables in local `.env.local` and the RyanYt Vercel project's server environment. Do not use `NEXT_PUBLIC_` for any of them:
   - `GOOGLE_CLIENT_ID` (Google Client ID)
   - `GOOGLE_CLIENT_SECRET` (Google Client Secret)
   - `YOUTUBE_REDIRECT_URI` (production: `https://ryanyt.vercel.app/api/youtube/callback`; must exactly match the registered redirect URI)
   - `YOUTUBE_TOKEN_ENCRYPTION_KEY` (32 random bytes, base64)
   - `YOUTUBE_OAUTH_STATE_SECRET` (a separate 32 random bytes, base64)

Generate the two independent keys with `openssl rand -base64 32`; store them only in an encrypted secrets manager/Vercel sensitive environment values and ignored `.env.local`. Do not commit them or send them in chat. If multiple deployments share the same database, use the same encryption key for each deployment that must decrypt its credentials; back it up securely before rotating.

The connect route requires a valid RyanYt session and same-origin POST, creates signed expiring state and PKCE cookies, then redirects the user to Google. The callback verifies the cookie signature, nonce, expiration, PKCE verifier and same Supabase user before exchanging the code. It requests `youtube.readonly` and `youtube.upload`, fetches actual channel snippets from YouTube, encrypts the refresh token with AES-256-GCM on the server, and stores only ciphertext/IV/tag. Access tokens are transient and never returned to the browser. Disconnect attempts Google token revocation, deletes the local records, and reports if provider revocation could not be confirmed.

**Live OAuth is not verified yet.** No Google client ID/secret or encryption/state keys are configured in Vercel, and no real Google consent, token exchange, YouTube channel lookup or revocation test has been run. Connect is intentionally unavailable until the required server settings exist. Video publishing is not part of this phase.

## Vercel multi-service layout

`vercel.json` defines two services: `app` (Next.js) and `backend` (FastAPI). Only `app` receives public traffic through the catch-all rewrite. `backend` remains internal because `/inspect` is not yet authenticated; there is deliberately no public `/api/*` rewrite to FastAPI, so existing Next.js `/api/health` and `/api/metadata` routes are preserved. The app declares a service binding to the internal backend URL as `VIDEO_API_URL`; the health route uses that runtime binding to probe the backend `/health` endpoint. Do not define `VIDEO_API_URL` manually in Vercel environment variables.

Use `vercel dev` to run both services and exercise the binding locally. Plain `npm run dev` does not inject Vercel service bindings, so its health response reports the video service as `unconfigured`. The Vercel project `ryanyt` is linked to this repository with `app` and `backend` services. Set the YouTube server-only environment variables in that project before enabling the Connect flow.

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

The dedicated Supabase Auth, database, REST and Storage services are healthy; both upload and YouTube OAuth migrations, private bucket, 50 MiB cap and RLS policies have been verified on project `nwgrripkvpczfvyetotj`. The production build exposes the public homepage and legal routes without authentication and protects workspace routes through the authenticated route-group layout. The Vercel `ryanyt` project is linked with multi-service routing, but Google OAuth secrets are not configured. OAuth integration tests are blocked until a Google OAuth Web Client ID/secret and independent encryption/state keys are entered in the secure local/Vercel environments. No real Google OAuth test has been run. No Supabase service-role key belongs in this repository.

Production readiness still needs rate limiting, email delivery configuration, object lifecycle cleanup, audit/abuse monitoring, resumable upload support for larger media, and automated RLS integration tests. Published-video features must preserve explicit user approval and YouTube API policy compliance.
