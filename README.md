# buildmatesin

BUILDMATES hardware builder community & Craft marketplace.

## Vercel Deployment
1. Import `varshith-dev/buildmatesin` into Vercel (Framework Preset: **Next.js**).
2. Add environment variable:
   ```env
   CRAFT_BACKEND_URL=http://144.24.123.252
   ```
   Next.js rewrites `/api/backend/*` to `CRAFT_BACKEND_URL/api/*` so HTTPS Vercel deployments communicate cleanly with the Go + PostgreSQL backend without mixed-content or CORS issues.
