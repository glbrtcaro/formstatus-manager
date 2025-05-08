#!/bin/bash
set -e

# cd /var/www/webroot/ROOT
# Change to the directory where the script is located
cd "$(dirname "$0")"

# Generate a checksum for the resources/js and resources/css directories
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

# Check if the last checksum file exists and read the last checksum
if [ -f "$LAST_CHECKSUM_FILE" ]; then
    LAST_CHECKSUM=$(cat "$LAST_CHECKSUM_FILE")
else
    LAST_CHECKSUM=""
fi

# Compare checksums to determine if we need to run npm install and npm run build
if [ "$CURRENT_CHECKSUM" != "$LAST_CHECKSUM" ]; then
    echo "Changes detected in JSX, JS, TSX, TS, or CSS files. Installing dependencies and building assets..."

    if [ -f package.json ]; then
        npm install
        npm run build
    fi

    echo "$CURRENT_CHECKSUM" > "$LAST_CHECKSUM_FILE"
else
    echo "No changes in JSX, JS, TSX, TS, or CSS files. Skipping asset build."
fi

# Put the application into maintenance mode
php artisan down

# Install PHP dependencies
composer install --no-dev --no-interaction --prefer-dist --optimize-autoloader
php artisan package:discover --no-ansi
php artisan config:clear --no-ansi

# Optional: Detect and log pending migrations
if php artisan migrate:status | grep -q 'Pending'; then
    echo "⚠️ Warning: There are pending migrations that will be applied."
fi

# Run new migrations
# php artisan migrate --force

# Clear and cache config/routes/views
php artisan config:clear
php artisan cache:clear
php artisan route:clear
php artisan view:clear

# Removing this as it breaks on Laravel unable to serialize
# php artisan config:cache
# php artisan route:cache
# php artisan view:cache

## Restart Laravel queue workers
# sudo supervisorctl reread
# sudo supervisorctl update
# sudo supervisorctl restart laravel-worker:*

# Set proper permissions
chmod -R 775 storage bootstrap/cache
chown -R litespeed:litespeed storage bootstrap/cache

# Bring the application back up
php artisan up

# Log deployment success
echo "Deployment completed successfully at $(date)" | sudo tee -a /var/log/deployment.log > /dev/null

