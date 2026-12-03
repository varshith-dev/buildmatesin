# buildmatesin

BUILDMATES hardware builder community & Craft marketplace.

## Vercel Deployment
1. Import `varshith-dev/buildmatesin` into Vercel (Framework Preset: **Next.js**).
2. Add environment variables:
   ```env
   CRAFT_BACKEND_URL=https://api.buildmates.in
   NEXT_PUBLIC_CRAFT_API_URL=https://api.buildmates.in
   ```
3. Point DNS `A` record `api.buildmates.in` → `144.24.123.252`.
