# Cyrus

Cyrus is a standalone, responsive AI-chat interface with a native Node.js static server, Supabase-backed guest sessions/conversation persistence, and a provider adapter boundary.

## Current runtime status

- The deployed application is the repository-root app: server.js serves public/.
- public/provider-adapter.js is intentionally setup-pending. It does not call MahiCloud's mahi-ai-chat Edge Function and does not return mock AI answers. Sending a prompt will show the setup-pending message until a Cyrus-specific, server-side provider integration is configured.
- The Supabase public client configuration is in public/config.js. The anon/publishable key is expected to be public and must be protected by Supabase RLS. Never put a service-role key or provider API key in browser code, query parameters, or this repository.
- The historical cyrus-rebuild/ tree and non-cyrus-* tests include legacy MahiCloud implementation material; they are not the application served by the root Render configuration.

## Requirements and local run

- Node.js 18 or newer
- No npm runtime dependencies are required by the root static server.

```bash
npm install
npm run check
npm test
npm start
```

Open http://localhost:3000. The health endpoint is /healthz.

## Supabase configuration

Edit public/config.js to set the intended Supabase project URL and anon/publishable key. The app also supports the documented URL-parameter setup flow; values are stored in browser local storage. Use only a project intended for Cyrus, enable the required guest/anonymous sign-in provider if guest sessions are desired, and apply the matching SQL migrations in supabase/migrations/.

The browser anon key is not a secret. Data isolation must be enforced by database grants and Row Level Security. Do not disable RLS to make the UI work.

## Deployment

The root render.yaml configures a Node web service:

- Build command: npm install
- Start command: npm start
- Health check: /healthz
- Region: Singapore
- Plan: Free

Render deploys commits to main when the service is connected to this repository and auto-deploy is enabled.

## Verification

GitHub Actions runs npm run check and npm test on pushes to main and fix/** branches and on pull requests to main.

- npm run check syntax-checks server.js and every JavaScript file served from public/.
- npm test runs the Cyrus-specific suites in tests/cyrus-*.test.cjs. Legacy MahiCloud tests are intentionally not treated as Cyrus tests.

## Security notes

- Keep all provider credentials server-side, in a dedicated Cyrus backend/Edge Function secret store.
- Never use a Supabase service-role key in public/config.js.
- Keep RLS enabled and test cross-user access boundaries before production use.
- The current setup-pending adapter is deliberate; do not silently connect Cyrus to MahiCloud's backend.
