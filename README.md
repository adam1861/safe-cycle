# naza_hack

A brand-new starter, deployed on Vercel with a Supabase connection.

`index.html` is the landing page. `api/health.js` verifies connectivity with Supabase Auth without reading user data. No application tables or authentication flows have been created.

Configure `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` in Vercel for production, preview, and development. Never use a service-role key in the browser.

Run locally with `npx vercel dev`. Push changes to `main` to deploy through the connected Vercel Git integration.
