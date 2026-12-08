#!/usr/bin/env bash
# One-time setup of selllix.com on this server (run as root, from the cloned
# repo). Safe to re-run.
#
#   git clone https://github.com/empireonekw/selllix.git /www/wwwroot/selllix
#   bash /www/wwwroot/selllix/scripts/server/setup.sh
#
# Installs Node.js + PM2 if missing, asks you to paste the env (D:\LET RANK\Selllix\.env.server,
# empty secret keys are made here), builds and starts the
# site as PM2 app `selllix` on 127.0.0.1:5200, and puts nginx in front for
# selllix.com (Cloudflare connects to it on port 443). Other sites on this server
# and anything on port 80 are left untouched.
set -euo pipefail

main() {

APP=selllix
DOMAIN=selllix.com
PORT=5200
APP_DIR="$(cd "$(dirname "$0")/../.." && pwd)"

say()  { printf '\n\033[1;32m==> %s\033[0m\n' "$*"; }
warn() { printf '\n\033[1;33m!!  %s\033[0m\n' "$*"; }
die()  { printf '\n\033[1;31mXX  %s\033[0m\n' "$*"; exit 1; }

[ "$(id -u)" = 0 ] || die "Please run this as root."
cd "$APP_DIR"
[ -f package.json ] && grep -q '"name": "selllix"' package.json || die "Run this from the selllix.com code folder (got $APP_DIR)."

if command -v apt-get >/dev/null 2>&1; then PKG=apt
elif command -v dnf >/dev/null 2>&1; then PKG=dnf
elif command -v yum >/dev/null 2>&1; then PKG=yum
else die "Unsupported system (no apt, dnf or yum)."; fi
pkg_install() {
  if [ "$PKG" = apt ]; then DEBIAN_FRONTEND=noninteractive apt-get install -y "$@"; else "$PKG" install -y "$@"; fi
}

# ---------------------------------------------------------------- 1. tools
say "1/6 Tools"
[ "$PKG" = apt ] && apt-get update -y >/dev/null
pkg_install git curl openssl ca-certificates >/dev/null
node_ok() {
  command -v node >/dev/null 2>&1 &&
    node -e 'const [a,b]=process.versions.node.split(".").map(Number);process.exit(a>20||(a===20&&b>=9)?0:1)'
}
if node_ok; then
  echo "Node.js $(node -v) already installed"
else
  say "Installing Node.js 22"
  if [ "$PKG" = apt ]; then curl -fsSL https://deb.nodesource.com/setup_22.x | bash - >/dev/null
  else curl -fsSL https://rpm.nodesource.com/setup_22.x | bash - >/dev/null; fi
  pkg_install nodejs >/dev/null
  hash -r
  node_ok || die "Node.js 20.9+ is required but $(node -v 2>/dev/null || echo 'none') is active."
fi
command -v pm2 >/dev/null 2>&1 || { say "Installing PM2"; npm install -g pm2 >/dev/null; }

# The build needs about 2 GB of memory. On a small server without swap, add 2 GB
# of swap so the build is not killed (it is only used when memory runs short).
MEM_MB=$(awk '/MemTotal/ {print int($2/1024)}' /proc/meminfo)
SWAP_MB=$(awk '/SwapTotal/ {print int($2/1024)}' /proc/meminfo)
if [ "$MEM_MB" -lt 4096 ] && [ "$SWAP_MB" -lt 1024 ] && [ ! -e /swapfile ]; then
  say "Adding 2 GB swap (server has ${MEM_MB} MB memory and no swap)"
  fallocate -l 2G /swapfile 2>/dev/null || dd if=/dev/zero of=/swapfile bs=1M count=2048 status=none
  chmod 600 /swapfile && mkswap /swapfile >/dev/null && swapon /swapfile
  grep -q '^/swapfile ' /etc/fstab || echo '/swapfile none swap sw 0 0' >> /etc/fstab
fi

# ---------------------------------------------------------------- 2. settings
say "2/6 Settings (.env.local)"
NEW_ENV=1
if [ -f .env.local ]; then
  A=""; read -r -p "A saved .env.local exists. Press Enter to keep it, or type new and Enter to paste a new one: " A </dev/tty || true
  [ "$A" = new ] || NEW_ENV=0
fi
if [ "$NEW_ENV" = 1 ]; then
  echo "Open D:\LET RANK\Selllix\.env.server on your PC, copy ALL of it,"
  echo "paste it here, then press Enter and Ctrl+D."
  umask 077
  cat </dev/tty | tr -d '\r' > .env.local.tmp
  grep -q '^MONGODB_URI=' .env.local.tmp || { rm -f .env.local.tmp; die "That did not look like the env file (no MONGODB_URI). Run this again."; }
  mv .env.local.tmp .env.local
  echo "Saved $APP_DIR/.env.local"
else
  echo "Keeping the existing $APP_DIR/.env.local"
fi
chmod 600 .env.local
sed -i 's/\r$//' .env.local
# Anything missing or empty is filled in: secret keys are made here, the rest
# gets its default. Values you pasted are never changed.
[ -n "$(tail -c1 .env.local)" ] && echo >> .env.local
set_default() {
  grep -qE "^$1=.+" .env.local && return 0
  sed -i "/^$1=/d" .env.local
  printf '%s=%s\n' "$1" "$2" >> .env.local
  echo "Added $1"
}
set_default NEXT_PUBLIC_SITE_URL "https://$DOMAIN"
set_default NEXT_PUBLIC_SUPPORT_EMAIL "support@$DOMAIN"
set_default SESSION_SECRET "$(openssl rand -hex 32)"
set_default TOKEN_ENCRYPTION_KEY "$(openssl rand -hex 32)"
set_default EBAY_ENV sandbox
set_default EBAY_MARKETPLACE EBAY_US
set_default EBAY_VERIFICATION_TOKEN "$(openssl rand -hex 24)"
set_default EBAY_DELETION_ENDPOINT "https://$DOMAIN/api/ebay/notifications"
FIX="Run setup again and type new to paste a fixed env (or: nano $APP_DIR/.env.local)."
grep -qE '^MONGODB_URI=.+' .env.local || die "MONGODB_URI is empty. $FIX"
# The PC's own .env.local is for local testing (in-memory database, localhost).
grep -qE '^(NEXT_PUBLIC_SITE_URL=.*(localhost|127\.0\.0\.1)|MONGODB_URI=.*:27030/|EBAY_VERIFICATION_TOKEN=local_test)' .env.local &&
  die "This is the PC's local TEST env (localhost / test database), not the server one. Run setup again, type new, and paste D:\\LET RANK\\Selllix\\.env.server instead."
grep -qE '^MONGODB_URI=["'"'"']?mongodb(\+srv)?://[^/]+/[^/?"'"'"']+' .env.local ||
  die "MONGODB_URI has no database name, so MongoDB would use \"test\". Put /selllix after the host. $FIX"
# Never share a database with Rankkw, Printoutly or the guest post site.
grep -qE '^MONGODB_URI=[^?]*/(rankkw[a-z_]*|test|guestpost|printoutly)(\?|["'"'"']?$)' .env.local &&
  die "MONGODB_URI points at another site's database. Use /selllix as the database name. $FIX"
for K in EBAY_CLIENT_ID EBAY_CLIENT_SECRET EBAY_RU_NAME; do
  grep -qE "^$K=.+" .env.local || warn "$K is empty: the site runs, but eBay sign-in and tools fail until you add it (nano $APP_DIR/.env.local, then pm2 restart $APP)."
done

# ---------------------------------------------------------------- 3. build + run
say "3/6 Building and starting (a few minutes)"
# A port chosen on an earlier run is kept. If 5200 belongs to another program, the
# first free port from 5201 on is used and saved in .port (ecosystem.config.cjs and
# deploy.sh read it).
[ -s .port ] && PORT=$(tr -dc 0-9 < .port)
port_busy() { ss -ltnH "sport = :$1" 2>/dev/null | grep -q .; }
if port_busy "$PORT" && ! pm2 describe "$APP" >/dev/null 2>&1; then
  OLD=$PORT
  for P in $(seq 5201 5999); do port_busy "$P" || { PORT=$P; break; }; done
  [ "$PORT" = "$OLD" ] && die "No free port between 5201 and 5999."
  echo "Port $OLD is used by another program: using port $PORT instead."
fi
echo "$PORT" > .port
bash scripts/deploy.sh
pm2 startup systemd -u root --hp /root >/dev/null 2>&1 || warn "Could not enable PM2 start-on-boot (run: pm2 startup)."
pm2 save >/dev/null

# ---------------------------------------------------------------- 4. nginx
say "4/6 nginx for $DOMAIN"
OWNER80=$(ss -ltnpH 'sport = :80' 2>/dev/null | grep -o '(("[^"]*"' | head -1 | tr -d '("' || true)
HTTPS_ONLY=0
if [ -n "$OWNER80" ] && [ "$OWNER80" != nginx ]; then
  HTTPS_ONLY=1
  echo "Port 80 belongs to $OWNER80 (left untouched); nginx serves $DOMAIN on port 443"
fi
if [ -x /www/server/nginx/sbin/nginx ]; then
  NGINX=/www/server/nginx/sbin/nginx; CONF_DIR=/www/server/panel/vhost/nginx; SYSTEM_NGINX=0
  echo "Using aaPanel's nginx"
else
  SYSTEM_NGINX=1; CONF_DIR=/etc/nginx/conf.d
  if ! command -v nginx >/dev/null 2>&1; then
    echo "Installing nginx"
    if [ "$HTTPS_ONLY" = 1 ] && [ "$PKG" = apt ] && [ ! -e /usr/sbin/policy-rc.d ]; then
      printf '#!/bin/sh\nexit 101\n' > /usr/sbin/policy-rc.d; chmod +x /usr/sbin/policy-rc.d
      pkg_install nginx >/dev/null || { rm -f /usr/sbin/policy-rc.d; die "Installing nginx failed."; }
      rm -f /usr/sbin/policy-rc.d
    else
      pkg_install nginx >/dev/null
    fi
  fi
  NGINX=$(command -v nginx)
  [ "$HTTPS_ONLY" = 1 ] && rm -f /etc/nginx/sites-enabled/default
fi
mkdir -p "$CONF_DIR"

# Certificate for the Cloudflare -> server hop (Cloudflare SSL/TLS mode "Full").
CERT_DIR=/etc/ssl/selllix
if [ ! -s "$CERT_DIR/fullchain.pem" ]; then
  mkdir -p "$CERT_DIR"
  openssl req -x509 -nodes -newkey rsa:2048 -days 3650 \
    -subj "/CN=$DOMAIN" -addext "subjectAltName=DNS:$DOMAIN,DNS:www.$DOMAIN" \
    -keyout "$CERT_DIR/privkey.pem" -out "$CERT_DIR/fullchain.pem" >/dev/null 2>&1
  chmod 600 "$CERT_DIR/privkey.pem"
fi
if [ "$HTTPS_ONLY" = 1 ]; then LISTEN="listen 443 ssl;"; else LISTEN="listen 80;
    listen 443 ssl;"; fi

cat > "$CONF_DIR/$DOMAIN.conf" <<EOF
# selllix.com -> Next.js on 127.0.0.1:$PORT (written by scripts/server/setup.sh)
server {
    $LISTEN
    server_name www.$DOMAIN;
    ssl_certificate     $CERT_DIR/fullchain.pem;
    ssl_certificate_key $CERT_DIR/privkey.pem;
    return 301 https://$DOMAIN\$request_uri;
}

server {
    $LISTEN
    server_name $DOMAIN;
    ssl_certificate     $CERT_DIR/fullchain.pem;
    ssl_certificate_key $CERT_DIR/privkey.pem;

    client_max_body_size 10m;

    location / {
        proxy_pass http://127.0.0.1:$PORT;
        proxy_http_version 1.1;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
        proxy_set_header CF-Connecting-IP \$http_cf_connecting_ip;
        proxy_read_timeout 300s;
    }
}
EOF
"$NGINX" -t || die "nginx rejected the config ($CONF_DIR/$DOMAIN.conf)."
if [ "$SYSTEM_NGINX" = 1 ]; then
  systemctl enable nginx >/dev/null 2>&1 || true
  systemctl reload nginx 2>/dev/null || systemctl restart nginx || die "nginx did not start. See: journalctl -u nginx -n 30"
else
  "$NGINX" -s reload 2>/dev/null || "$NGINX"
fi
if command -v ufw >/dev/null 2>&1 && ufw status 2>/dev/null | grep -q "Status: active"; then
  ufw allow 443/tcp >/dev/null
elif command -v firewall-cmd >/dev/null 2>&1 && firewall-cmd --state >/dev/null 2>&1; then
  firewall-cmd --permanent --add-service=https >/dev/null; firewall-cmd --reload >/dev/null
fi

# ---------------------------------------------------------------- 5. checks
say "5/6 Checking"
problems=0
code=$(curl -sk -o /dev/null -w '%{http_code}' --resolve "$DOMAIN:443:127.0.0.1" "https://$DOMAIN/" || true)
if [ "$code" = 200 ]; then echo "OK   $DOMAIN answers through nginx on port 443"; else warn "HTTPS returned $code"; problems=1; fi
if curl -s -m 30 "http://127.0.0.1:$PORT/api/health" | grep -q '"ok":true'; then
  echo "OK   database connected"
else
  warn "The database did not answer. In MongoDB Atlas > Network Access add this server's IP: $(curl -s --max-time 5 https://api.ipify.org || echo 'see your server IP'), then run: pm2 restart $APP"
  problems=1
fi

# ---------------------------------------------------------------- 6. done
say "6/6 Done"
if [ "$problems" = 0 ]; then
  echo "selllix.com is running. In Cloudflare: A records @ and www -> this server (orange cloud), SSL/TLS mode Full."
else
  warn "Setup finished with the problems above."
fi
echo
echo "eBay Developer Portal > Alerts & Notifications (Marketplace Account Deletion):"
echo "  Endpoint:           https://$DOMAIN/api/ebay/notifications"
echo "  Verification token: $(grep -E '^EBAY_VERIFICATION_TOKEN=' .env.local | cut -d= -f2-)"
echo "eBay Developer Portal > User Tokens (RuName):"
echo "  Accepted URL:  https://$DOMAIN/api/ebay/callback"
echo "  Declined URL:  https://$DOMAIN/ebay/declined"
echo "  Privacy URL:   https://$DOMAIN/privacy"
echo
echo "Future updates:  bash $APP_DIR/scripts/deploy.sh"
echo "Logs:            pm2 logs $APP"
}

main "$@"
