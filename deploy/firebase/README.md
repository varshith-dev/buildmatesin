# Buildmates on Firebase

Build from the repository root with npm ci and Node 22 or newer. From deploy/firebase run the following commands after setting CRAFT_OWNER_UID to the verified owner's Google Firebase UID. MAIL_READER_UID is the separate Firebase UID printed by the private sender project on installation. Leaving it unset disables mail worker access on the next rules deployment.

```sh
node build.mjs
node mail/test.mjs
node configure.mjs
npx firebase-tools deploy --project buildmates-hyderabad --only firestore:rules,hosting
```

The build copies the Next frontend to .build, generates the browser board client, and produces the static site in site/. The Node routes remain available to the previous deployment. Firebase Hosting provides the web app configuration at /__/firebase/init.json. Firestore rules enforce access, including owner moderation and private job notes. Browser throttling is only a usability control. Never commit active.rules, local credentials or script properties.

## Event mail

Use a private standalone Apps Script project owned by the designated sending Google account. Verify rsvp@buildmates.in under Gmail's Send mail as settings using its SMTP mailbox first. Copy mail/Code.gs and mail/appsscript.json into the project. In Project settings, set the account script property to the community Gmail address. Run install once as that user. Both installation and the trigger stop if the account differs or Gmail has no verified RSVP alias. Review the Gmail settings, sending, external request and trigger permissions. The script caps attempts at 100 successful sends per rolling day. Provider limits may be lower. The script creates a separate Firebase Authentication account with a generated password stored in private Script Properties. Keep all project editors trusted. Copy only the logged mail reader UID to the deployment configuration. Deploy the rules and run deliver to verify access. Inspect Executions for failures. Removing the trigger stops scheduled delivery. Disable the reader in rules if changing accounts.

Verified registrations create private eventMail records in the RSVP transaction. The reader can read events, registrations and those records, and clear completed mail records. It cannot list member profiles or read private referrals. Withdrawing removes the delivery record. Deleting an event triggers cancellation for pending registrations. Hiding pauses notifications. Records for completed events are removed by the worker.

Every ten minutes the worker sends confirmations, changed details, the latest targeted notice and one reminder within 24 hours of the start. A confirmation or update inside the reminder window doubles as the reminder. Several edits between runs are combined. Gmail drafts are separate manual messages. Quota exhaustion defers outstanding mail until a later run while the event remains relevant. This is best-effort delivery. An interrupted run after sending and before recording state can repeat an email. Monitor Apps Script quotas, property storage and Firestore reads as attendance grows. No paid functions or extensions are required.
