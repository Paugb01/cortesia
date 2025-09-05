-- Initialize Cortesia Database
-- This script will be automatically executed when the database container starts

\echo 'Starting database initialization...'

-- Set timezone
SET timezone = 'Europe/Madrid';

-- Create the main schema
CREATE SCHEMA IF NOT EXISTS contratos;

\echo 'Database initialization completed successfully!'
