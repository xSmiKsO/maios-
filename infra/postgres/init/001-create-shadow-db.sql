-- Runs only on first docker volume initialization.
-- Prisma Migrate uses the shadow database to validate migrations locally.
CREATE DATABASE maios_shadow OWNER maios;
GRANT ALL PRIVILEGES ON DATABASE maios_shadow TO maios;
