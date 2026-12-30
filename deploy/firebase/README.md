# Live Craft

Buildmates.in serves the Next.js frontend. Firebase Authentication handles Google and email/password sign-in. Firestore Standard in Mumbai holds products, contact details, profiles, invitation codes, saved items, enquiries and moderation status. Events, Job Finder and Discussions use boardPosts and nested responses in the same Firestore database. The Next.js board API forwards verified Firebase identities to Firestore. The old Go server and Oracle deployment files are historical and are not required.

## Deploy

Use project buildmates-hyderabad. Enable Google and email/password authentication and authorise buildmates.in. Firebase Hosting serves the web app initialization JSON and forwards visitors to /admin. Keep Hosting active.

From this directory set CRAFT_OWNER_UID to the existing verified Google owner's Firebase UID, then run

```sh
node configure.mjs
npx firebase-tools deploy --project buildmates-hyderabad --only firestore:rules,hosting
```

The /admin community owner check separately pins the SHA-256 digest of the same UID in src/app/api/owner/route.js. Keep owner settings synchronized. Never commit active.rules or private credentials.

Deploy the repository's Next.js app with Node 22 and npm run build. Test a buyer and seller, contact visibility, saved items, inbox, invitations, board login and both admin pages. Listings use a JPEG compressed to at most 400,000 data URL characters. Monitor Firestore usage as the catalogue grows. Removing a listing deletes the image and contact document. Historical messages remain in the inbox and stale favourites are filtered. Blocking prevents new marketplace activity and board posts. Firebase Authentication account management is available separately in the Google console.

There is no automatic legacy import. Do not redeploy the retired Oracle configuration or replace the database during rollback.


## Community administration

Use /admin on buildmates.in for the marketplace, members and all three boards. /2027/admin redirects there. Only the pinned Google owner can change visibility. Hiding a post retains its responses. Public discussion replies follow the visibility of their post. Job referrals and attendee names are visible to their author and the post owner. An event registration uses the member UID as the response ID and updates the public count atomically.

The old SQLite file is no longer read or written. Leave it in place for recovery. The board endpoint limits submissions per member on each server instance. Monitor Firebase quota and rules usage as traffic grows.

### Board actions and registrations

The owner can create posts from /admin, change post details, hide or restore content and delete a post with its responses. Event edits retain the ID, author, visibility and registration count. The admin registration dialog lists the names, registration times and available profile emails. The CSV contains personal information and should be kept private.

An event update replaces the selected attendees' previous message on their registration. Members can see it on the event page when signed in. Email is a separate opt-in action. The Gmail button opens a draft with BCC recipients for the owner to review and send. There is no scheduled or automatic email delivery. Notify attendees before hiding or deleting an event.

The job API writes an opaque noteIds record in the same transaction as each private response. This lets the admin delete a job and its associated responses without reading referral text. Deploy API support for this index before enforcing the corresponding creation rule on older installations.
