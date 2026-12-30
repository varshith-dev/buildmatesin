# Craft on Firebase

Private staging project for Buildmates Hyderabad. This deployment is independent of the Next.js site and Go API. The default Firestore database uses Standard edition in asia-south1. Firebase Hosting supplies the web app config. The console must have Google authentication enabled.

## Deploy

From this directory, authenticate the Firebase CLI as the project owner. Set CRAFT_OWNER to the verified Google account email in your shell, then run

```sh
node configure.mjs
npx firebase-tools deploy --project buildmates-hyderabad --only firestore:rules,hosting
```

Keep active.rules out of Git. The dashboard reads up to 30 recent listings and enquiries per section. Only the verified Google owner can use it. Password authentication stays disabled. Staging uses small JPEG data URLs for testing. Do not import original media as inline images.

## Migration boundary

Keep production DNS, the Go API, PostgreSQL, and media intact. Obtain a consistent PostgreSQL dump and matching upload archive. Restore to isolated storage and reconcile IDs, sign-in identities, media hashes, favourites, enquiries and invitations. Verify the existing admin identity independently before mapping it. This preview does not migrate accounts, implement the full Go API or provide a production cutover. Do not point the live client here.
