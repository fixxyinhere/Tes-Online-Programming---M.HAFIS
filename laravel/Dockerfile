FROM php:8.2-cli

# Install system dependencies
RUN apt-get update && apt-get install -y \
    git \
    curl \
    libpng-dev \
    libonig-dev \
    libxml2-dev \
    zip \
    unzip \
    && docker-php-ext-install pdo_mysql mbstring exif pcntl bcmath gd

# Install Composer
COPY --from=composer:latest /usr/bin/composer /usr/bin/composer

WORKDIR /var/www/html

# Copy composer files first (Docker layer caching)
COPY composer.json composer.lock* ./

# Install PHP dependencies
RUN composer install --no-scripts --no-autoloader --prefer-dist

# Copy application code
COPY . .

# Complete composer setup
RUN composer dump-autoload --optimize

# Generate app key & setup storage
RUN php artisan key:generate --force && \
    php artisan storage:link || true && \
    chmod -R 777 storage bootstrap/cache

EXPOSE 8000

CMD sh -c "php artisan migrate --force && \
           php artisan db:seed --force && \
           php artisan serve --host=0.0.0.0 --port=8000"
