#!/usr/bin/env bash
# Move Selllix's database from MongoDB Atlas to MongoDB on this server.
# Run as root from the selllix folder. Safe to re-run.
#
#   cd /www/wwwroot/selllix && git pull && bash scripts/server/local-mongo.sh
#
# 1. Uses the MongoDB already running on 127.0.0.1:27017, or installs MongoDB 8.0
#    (listening on 127.0.0.1 only, password protected, 0.5 GB cache).
# 2. Creates database user `selllix` that can only use the `selllix` database.
# 3. Copies the data from the current database (Atlas) when the local one is empty.
# 4. Points MONGODB_URI in .env.local at the local database, restarts the site and
#    checks it. If the site does not come up, the old .env.local is put back.
# 5. Adds a daily backup (03:30) to /root/backups/selllix, kept 7 days.
#
# Passwords are saved only on this server: /root/.mongodb-admin (admin, when this
# script installed MongoDB) and /root/.mongodb-selllix (the site's address).
set -euo pipefail

main() {

APP=selllix
DB=selllix
DBUSER=selllix
APP_DIR="$(cd "$(dirname "$0")/../.." && pwd)"
ADMIN_FILE=/root/.mongodb-admin
SITE_FILE=/root/.mongodb-selllix
BACKUP_DIR=/root/backups/selllix

say()  { printf '\n\033[1;32m==> %s\033[0m\n' "$*"; }
warn() { printf '\n\033[1;33m!!  %s\033[0m\n' "$*"; }
die()  { printf '\n\033[1;31mXX  %s\033[0m\n' "$*"; exit 1; }

[ "$(id -u)" = 0 ] || die "Please run this as root."
cd "$APP_DIR"
[ -f package.json ] && grep -q '"name": "selllix"' package.json || die "Run this from the selllix.com code folder (got $APP_DIR)."
[ -f .env.local ] || die "No .env.local yet. Run scripts/server/setup.sh first."
command -v apt-get >/dev/null 2>&1 || die "This script handles Ubuntu/Debian only."
umask 077

listening() { ss -ltnH 'sport = :27017' 2>/dev/null | grep -q .; }
REPO_READY=0
add_repo() {
  [ "$REPO_READY" = 1 ] && return 0
  if [ ! -f /etc/apt/sources.list.d/mongodb-org-8.0.list ]; then
    # shellcheck disable=SC1091
    . /etc/os-release
    curl -fsSL https://www.mongodb.org/static/pgp/server-8.0.asc | gpg --dearmor --yes -o /usr/share/keyrings/mongodb-server-8.0.gpg
    echo "deb [ arch=amd64,arm64 signed-by=/usr/share/keyrings/mongodb-server-8.0.gpg ] https://repo.mongodb.org/apt/ubuntu ${VERSION_CODENAME}/mongodb-org/8.0 multiverse" \
      > /etc/apt/sources.list.d/mongodb-org-8.0.list
  fi
  apt-get update -y >/dev/null
  REPO_READY=1
}
wait_listening() {
  for _ in $(seq 1 30); do listening && return 0; sleep 1; done
  return 1
}

# ---------------------------------------------------------------- 1. MongoDB
say "1/5 MongoDB on this server"
FRESH=0
if listening; then
  echo "A MongoDB is already running on port 27017: using it."
else
  grep -qw avx /proc/cpuinfo || die "This server's CPU has no AVX, which MongoDB 5 and newer need."
  if command -v mongod >/dev/null 2>&1; then
    systemctl start mongod 2>/dev/null || die "mongod is installed but not running, and 'systemctl start mongod' failed. Start it (aaPanel > App Store > MongoDB) and run this again."
  else
    echo "Installing MongoDB 8.0 (a few minutes)"
    add_repo
    DEBIAN_FRONTEND=noninteractive apt-get install -y mongodb-org >/dev/null
    FRESH=1
    # Local only, small cache (this server runs many sites). Password protection is
    # switched on in step 2, once the admin user exists.
    cat > /etc/mongod.conf <<'EOF'
storage:
  dbPath: /var/lib/mongodb
  wiredTiger:
    engineConfig:
      cacheSizeGB: 0.5
systemLog:
  destination: file
  logAppend: true
  path: /var/log/mongodb/mongod.log
net:
  port: 27017
  bindIp: 127.0.0.1
processManagement:
  timeZoneInfo: /usr/share/zoneinfo
EOF
    systemctl enable mongod >/dev/null 2>&1
    systemctl restart mongod
  fi
  wait_listening || die "MongoDB did not start. See: journalctl -u mongod -n 30"
fi
if ss -ltnH 'sport = :27017' | awk '{print $4}' | grep -qvE '^(127\.0\.0\.1|\[::1\]):'; then
  warn "MongoDB listens on more than 127.0.0.1. Make sure the firewall blocks port 27017 from outside."
fi

MONGOSH=$(command -v mongosh || { [ -x /www/server/mongodb/bin/mongosh ] && echo /www/server/mongodb/bin/mongosh; } || true)
if [ -z "$MONGOSH" ] || ! command -v mongodump >/dev/null 2>&1; then
  echo "Installing the MongoDB shell and backup tools"
  add_repo
  DEBIAN_FRONTEND=noninteractive apt-get install -y mongodb-mongosh mongodb-database-tools >/dev/null
  MONGOSH=$(command -v mongosh)
fi
msh() { "$MONGOSH" --quiet "$1" --eval "$2"; }
can_admin() { msh "$1" 'print(db.adminCommand({listDatabases:1}).ok)' 2>/dev/null | grep -qx 1; }

# ---------------------------------------------------------------- 2. admin access
say "2/5 Admin access"
NOAUTH=mongodb://127.0.0.1:27017/admin
if [ "$FRESH" = 1 ]; then
  ADMIN_PASS=$(openssl rand -hex 24)
  msh "$NOAUTH" "db.getSiblingDB('admin').createUser({user:'admin',pwd:'$ADMIN_PASS',roles:['root']})" >/dev/null
  echo "mongodb://admin:$ADMIN_PASS@127.0.0.1:27017/admin?authSource=admin" > "$ADMIN_FILE"
  chmod 600 "$ADMIN_FILE"
  printf 'security:\n  authorization: enabled\n' >> /etc/mongod.conf
  systemctl restart mongod
  wait_listening || die "MongoDB did not restart. See: journalctl -u mongod -n 30"
  ADMIN_URI=$(cat "$ADMIN_FILE")
  can_admin "$ADMIN_URI" || die "Could not sign in as the new admin user."
  echo "MongoDB is password protected. Admin address saved in $ADMIN_FILE"
elif [ -s "$ADMIN_FILE" ] && can_admin "$(cat "$ADMIN_FILE")"; then
  ADMIN_URI=$(cat "$ADMIN_FILE")
  echo "Using the admin login saved in $ADMIN_FILE"
elif can_admin "$NOAUTH"; then
  ADMIN_URI=$NOAUTH
  warn "This MongoDB has no password protection. Selllix still gets its own user, but any program on this server can read every database."
else
  echo "This MongoDB needs an admin login (for aaPanel's MongoDB: App Store > MongoDB > Settings)."
  read -r -p "Admin user name [root]: " AU </dev/tty; AU=${AU:-root}
  read -r -s -p "Admin password (hidden): " AP </dev/tty; echo
  ENC=$(node -e 'process.stdout.write(encodeURIComponent(process.argv[1]))' "$AP")
  ADMIN_URI="mongodb://$AU:$ENC@127.0.0.1:27017/admin?authSource=admin"
  can_admin "$ADMIN_URI" || die "That admin login did not work."
  echo "$ADMIN_URI" > "$ADMIN_FILE"; chmod 600 "$ADMIN_FILE"
fi

# ---------------------------------------------------------------- 3. selllix user
say "3/5 Database user '$DBUSER' (only the '$DB' database)"
if [ -s "$SITE_FILE" ]; then
  LOCAL_URI=$(cat "$SITE_FILE")
  DB_PASS=$(printf '%s' "$LOCAL_URI" | sed -E 's#^mongodb://[^:]+:([^@]+)@.*#\1#')
else
  DB_PASS=$(openssl rand -hex 24)
  LOCAL_URI="mongodb://$DBUSER:$DB_PASS@127.0.0.1:27017/$DB?authSource=$DB"
fi
msh "$ADMIN_URI" "
  const d = db.getSiblingDB('$DB');
  const spec = { pwd: '$DB_PASS', roles: [{ role: 'readWrite', db: '$DB' }] };
  if (d.getUser('$DBUSER')) d.updateUser('$DBUSER', spec); else d.createUser(Object.assign({ user: '$DBUSER' }, spec));
" >/dev/null
echo "$LOCAL_URI" > "$SITE_FILE"; chmod 600 "$SITE_FILE"
msh "$LOCAL_URI" 'print(db.runCommand({ping:1}).ok)' | grep -qx 1 || die "The new '$DBUSER' login does not work."
echo "OK"

# ---------------------------------------------------------------- 4. copy + switch
say "4/5 Copying the data and switching the site"
OLD_URI=$(grep -E '^MONGODB_URI=' .env.local | head -1 | cut -d= -f2- | sed -E "s/^[\"']//; s/[\"']$//")
LOCAL_COLLECTIONS=$(msh "$LOCAL_URI" 'print(db.getCollectionNames().length)')
if [ "$OLD_URI" = "$LOCAL_URI" ]; then
  echo "The site already uses the local database."
elif [ "${LOCAL_COLLECTIONS:-0}" != 0 ]; then
  echo "The local '$DB' database already has data: nothing copied."
elif [ "${SKIP_COPY:-0}" = 1 ]; then
  echo "SKIP_COPY=1: starting with an empty database."
else
  echo "Copying from the current database (Atlas)"
  mongodump --uri "$OLD_URI" --archive --quiet | mongorestore --uri "$LOCAL_URI" --archive --nsInclude "$DB.*" --quiet ||
    die "Copying failed; the site still uses the old database. To start empty instead: SKIP_COPY=1 bash scripts/server/local-mongo.sh"
  echo "Copied: $(msh "$LOCAL_URI" 'print(db.getCollectionNames().length)') collections"
fi

if [ "$OLD_URI" != "$LOCAL_URI" ]; then
  [ -f .env.local.atlas-backup ] || cp .env.local .env.local.atlas-backup
  cp .env.local .env.local.bak
  export NEW_URI="$LOCAL_URI"
  awk 'index($0,"MONGODB_URI=")==1{print "MONGODB_URI=" ENVIRON["NEW_URI"]; next} {print}' .env.local > .env.local.tmp
  mv .env.local.tmp .env.local; chmod 600 .env.local
  PORT=$(tr -dc 0-9 < .port 2>/dev/null || echo 5200)
  pm2 restart "$APP" --update-env >/dev/null
  healthy=0
  for _ in $(seq 1 20); do
    sleep 3
    if curl -s -m 10 "http://127.0.0.1:${PORT:-5200}/api/health" | grep -q '"ok":true'; then healthy=1; break; fi
  done
  if [ "$healthy" != 1 ]; then
    cp .env.local.bak .env.local
    pm2 restart "$APP" --update-env >/dev/null
    die "The site did not come up on the local database, so the old database is back in use. Logs: pm2 logs $APP --err --lines 30"
  fi
  echo "OK   selllix.com now uses the database on this server (the Atlas address is kept in .env.local.atlas-backup)"
fi

# ---------------------------------------------------------------- 5. backups
say "5/5 Daily backup (03:30, kept 7 days)"
mkdir -p "$BACKUP_DIR"; chmod 700 "$BACKUP_DIR"
LINE="30 3 * * * mongodump --uri \"\$(cat $SITE_FILE)\" --gzip --archive=$BACKUP_DIR/$DB-\$(date +\\%F).gz --quiet && find $BACKUP_DIR -name '$DB-*.gz' -mtime +7 -delete # selllix-backup"
( crontab -l 2>/dev/null | grep -v '# selllix-backup$' || true; echo "$LINE" ) | crontab -
echo "Added (crontab -l to see it). Restore a backup: mongorestore --uri \"\$(cat $SITE_FILE)\" --gzip --archive=FILE --drop"

say "Done"
}

main "$@"
