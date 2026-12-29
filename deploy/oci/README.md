# Craft API staging on Oracle Cloud

Use a separate staging hostname and a new database. The live website and its SQLite community board stay on Hostinger. Configure BUILDMATES_BOARD_DIR outside any release directory. Preserve the existing SQLite file and make a consistent SQLite backup before moving that storage.

## Before startup

- Select an Always Free eligible Linux VM and storage in the account home region. Avoid paid resources. Build the Go API in backend with Go 1.26 using CGO_ENABLED=0 GOOS=linux GOARCH=arm64 go build -trimpath -o craft-api ./cmd/server for Ampere, or GOARCH=amd64 for x86.
- Install PostgreSQL with its client. Restrict database and API ports to local access. Terminate HTTPS at a reverse proxy. Forward the original host and scheme. Redact OAuth query parameters from logs.
- Import the original PostgreSQL backup into an empty staging database. Restore the matching uploaded files to /var/lib/craft/uploads. Compare file checksums, all table counts, user IDs, referrals, saved items, listings and inquiries with the source. Preserve password hashes. Inspect additional tables from the live schema.
- Create the unprivileged craft system user and group. Install the binary at /usr/local/bin/craft-api, root-owned and executable. Install craft.service under /etc/systemd/system. Give craft ownership of its private uploads directory.
- Prepare a root-only /etc/buildmates/craft.env using backend/.env.example as a list of settings. Supply fresh secrets and an explicit database URL. Set UPLOAD_DIR=/var/lib/craft/uploads. Preserve existing approved admins. Verify the owner account by its original UUID and email before adding the email to ADMIN_EMAILS. Set CRAFT_OWNER_ID to the original UUID and CRAFT_OWNER_EMAIL to the verified address. Leave ADMIN_PASSCODE unset when using member sign-in. The preflight rejects a missing or mismatched owner.
- Use a Google OAuth web client under the operator's ownership. Register the exact HTTPS callback at /api/auth/google/callback on the staging API domain. Set GOOGLE_REDIRECT_URI to that same URL. Use the staging frontend origin for FRONTEND_URL and CORS_ORIGIN. Never commit real environment files.
- Keep staging private. Check /health, login with Google and password, the owner dashboard, photo uploads, saved listings, inquiries, and account removal using test accounts only. The service applies migrations on startup. Do not aim it at the source database.

## Cutover

Arrange a brief write pause on the old service. Repeat the restore and reconciliation against a final snapshot, including uploaded files. Back up the verified new database. Register the production Google callback, adjust frontend origins and API routing, then verify the same account IDs, sessions after fresh login, and uploaded files. Keep the old service available for rollback. Reconcile any new writes before switching back.
