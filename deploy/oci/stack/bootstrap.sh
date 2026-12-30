#!/bin/bash
set -euo pipefail
export DEBIAN_FRONTEND=noninteractive
apt-get update
apt-get install -y --no-install-recommends ca-certificates git curl postgresql postgresql-client
id craft >/dev/null 2>&1 || useradd --system --home-dir /var/lib/craft --shell /usr/sbin/nologin craft
install -d -m 0700 -o craft -g craft /var/lib/craft /var/lib/craft/uploads
install -d -m 0700 /etc/buildmates
systemctl enable --now postgresql
if ! runuser -u postgres -- psql -Atqc "SELECT 1 FROM pg_roles WHERE rolname='craft'" | grep -qx 1; then
 runuser -u postgres -- createuser --no-superuser --no-createrole --no-createdb craft
fi
if ! runuser -u postgres -- psql -Atqc "SELECT 1 FROM pg_database WHERE datname='craft_stage'" | grep -qx 1; then
 runuser -u postgres -- createdb --owner=craft craft_stage
fi
build=$(mktemp -d)
trap 'rm -rf -- "$build"' EXIT
cd "$build"
curl --retry 3 -fsSL https://go.dev/dl/go1.26.12.linux-arm64.tar.gz -o go.tar.gz
echo 'f9d17b1a3568a74cf5ff519f43de64dd6b90460fb0fc875324b3df8aba991428  go.tar.gz' | sha256sum -c -
tar xzf go.tar.gz
revision=788387aef45d4987cfedb62fadd05fb36b4d8874
git init -q source
git -C source fetch --depth=1 https://github.com/varshith-dev/buildmatesin.git "$revision"
test "$(git -C source rev-parse FETCH_HEAD)" = "$revision"
git -C source checkout -q --detach FETCH_HEAD
cd source/backend
export GOTOOLCHAIN=local CGO_ENABLED=0 GOPATH="$build/gopath" GOCACHE="$build/cache"
"$build/go/bin/go" build -mod=readonly -trimpath -o "$build/craft-api" ./cmd/server
install -m 0755 "$build/craft-api" /usr/local/bin/craft-api
install -m 0644 ../deploy/oci/craft.service /etc/systemd/system/craft.service
systemctl daemon-reload
# No credentials in instance metadata. Never start an empty replacement.
echo "Craft prepared. Restore data, verify owner and set private configuration before startup."
