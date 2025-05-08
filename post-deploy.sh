#!/usr/bin/env bash
set -e

# Optional: log everything to /var/log/deployment.log
# exec > >(tee -a /var/log/deployment.log) 2>&1

# Change to the directory where this script lives
cd "$(dirname "$0")"

# 1) Ensure PHP dependencies are installed
if [ ! -f vendor/autoload.php ]; then
  echo "→ vendor/autoload.php not found—installing PHP dependencies..."
  composer install --no-dev --no-interaction --prefer-dist --optimize-autoloader --no-ansi
fi

# 2) Front-end checksum & build
CURRENT_CHECKSUM=$(
  find resources/js resources/css \
    -type f \
    \( \
      -name "*.js"   -o \
      -name "*.jsx"  -o \
      -name "*.ts"   -o \
      -name "*.tsx"  -o \
      -name "*.css" \
    \) \
    -exec md5sum {} + \
  | md5sum \
  | awk '{print $1}'
)
LAST_CHECKSUM_FILE=".last_build_checksum"

if [ -f "$LAST_CHECKSUM_FILE" ]; then
  LAST_CHECKSUM=$(cat "$LAST_CHECKSUM_FILE")
else
  LAST_CHECKSUM=""
fi

if [ "$CURRENT_CHECKSUM" != "$LAST_CHECKSUM" ]; then
  echo "→ Changes detected in front-end assets. Installing & building..."
  npm install
  npm run build
  echo "$CURRENT_CHECKSUM" > "$LAST_CHECKSUM_FILE"
else
  echo "→ No front-end changes—skipping build."
fi

# 3) Put the application into maintenance mode
php artisan down --no-ansi

# 4) Discover packages & clear caches
composer install --no-dev --no-interaction --prefer-dist --optimize-autoloader --no-ansi
php artisan package:discover --no-ansi
php artisan config:clear --no-ansi
php artisan cache:clear --no-ansi
php artisan route:clear --no-ansi
php artisan view:clear --no-ansi

# 5) Apply migrations if pending
if php artisan migrate:status --no-ansi | grep -q Pending; then
  echo "→ Applying pending migrations..."
  php artisan migrate --force --no-ansi
fi

# 6) Set permissions
chmod -R 775 storage bootstrap/cache
chown -R litespeed:litespeed storage bootstrap/cache

# 7) Bring the application back up
php artisan up --no-ansi

echo "🎉 Deployment completed successfully at $(date)"
