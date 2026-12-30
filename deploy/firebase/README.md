# Live Craft

Buildmates.in serves the Next.js frontend. Firebase Authentication handles Google and email/password sign-in. Firestore Standard in Mumbai holds products, contact details, profiles, invitation codes, saved items, enquiries and moderation status. The existing community board database remains on Hostinger and checks membership against Firebase. The old Go server and Oracle deployment files are historical and are not required.

## Deploy

Use project buildmates-hyderabad. Enable Google and email/password authentication and authorise buildmates.in. Firebase Hosting serves the web app initialization JSON and forwards visitors to /2027/admin. Keep Hosting active.

From this directory set CRAFT_OWNER_UID to the existing verified Google owner's Firebase UID, then run

```sh
node configure.mjs
npx firebase-tools deploy --project buildmates-hyderabad --only firestore:rules,hosting
```

The /admin community owner check separately pins the SHA-256 digest of the same UID in src/app/api/owner/route.js. Keep owner settings synchronized. Never commit active.rules or private credentials.

Deploy the repository's Next.js app with Node 22 and npm run build. Test a buyer and seller, contact visibility, saved items, inbox, invitations, board login and both admin pages. Listings use a JPEG compressed to at most 400,000 data URL characters. Monitor Firestore usage as the catalogue grows. Removing a listing deletes the image and contact document. Historical messages remain in the inbox and stale favourites are filtered. Blocking prevents new marketplace activity and board posts. Firebase Authentication account management is available separately in the Google console.

There is no automatic legacy import. Do not redeploy the retired Oracle configuration or replace the database during rollback.
