#!/usr/bin/env bash
set -e

# (Optional) log everything:
# exec > >(tee -a /var/log/deployment.log) 2>&1

cd "$(dirname "$0")"

# 1) Ensure PHP deps exist
if [ ! -f vendor/autoload.php ]; then
  echo "→ Installing PHP dependencies…"
  composer install --no-dev --no-interaction --prefer-dist --optimize-autoloader --no-ansi
fi

# 2) Front-end checksum & build (unchanged)…
CURRENT_CHECKSUM=$(
  find resources/js resources/css \
    -type f \( -name "*.js" -o -name "*.jsx" -o -name "*.ts" -o -name "*.tsx" -o -name "*.css" \) \
    -exec md5sum {} + \
  | md5sum | awk '{print $1}'
)
LAST_CHECKSUM_FILE=".last_build_checksum"
…
if [ "$CURRENT_CHECKSUM" != "$LAST_CHECKSUM" ]; then
  echo "→ Building assets…"
  npm install
  npm run build
  echo "$CURRENT_CHECKSUM" > "$LAST_CHECKSUM_FILE"
else
  echo "→ No front-end changes—skipping build."
fi

# 3) Maintenance mode
php artisan down --no-ansi

# 4) Discover & clear caches
composer install --no-dev --no-interaction --prefer-dist --optimize-autoloader --no-ansi
php artisan package:discover --no-ansi
php artisan config:clear --no-ansi
php artisan cache:clear --no-ansi
php artisan route:clear --no-ansi
php artisan view:clear --no-ansi

# 5) (Optional) Migrations
#if php artisan migrate:status --no-ansi | grep -q Pending; then
#  echo "→ Applying pending migrations…"
#  php artisan migrate --force --no-ansi
#fi

# 6) Permissions
chmod -R 775 storage bootstrap/cache
chown -R litespeed:litespeed storage bootstrap/cache

# 7) Bring app up
php artisan up --no-ansi

echo "🎉 Deployment completed at $(date)"
