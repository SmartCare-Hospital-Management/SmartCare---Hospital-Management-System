
-- =====================================================
-- SmartCare Hospital Management System
-- Database Schema Audit
-- Contributor: Maryam Sardar
-- Branch: feature/maryam
-- Purpose: Verify database structure and relationships
-- =====================================================

USE smartcare_hospital_db;

-- 1. List all database tables
SELECT
    TABLE_NAME,
    ENGINE,
    TABLE_ROWS
FROM information_schema.TABLES
WHERE TABLE_SCHEMA = 'smartcare_hospital_db'
AND TABLE_TYPE = 'BASE TABLE'
ORDER BY TABLE_NAME;


-- 2. Count database tables
SELECT COUNT(*) AS total_tables
FROM information_schema.TABLES
WHERE TABLE_SCHEMA = 'smartcare_hospital_db'
AND TABLE_TYPE = 'BASE TABLE';


-- 3. Count all database columns
SELECT COUNT(*) AS total_columns
FROM information_schema.COLUMNS
WHERE TABLE_SCHEMA = 'smartcare_hospital_db';


-- 4. List columns and their properties
SELECT
    TABLE_NAME,
    COLUMN_NAME,
    COLUMN_TYPE,
    IS_NULLABLE,
    COLUMN_KEY,
    COLUMN_DEFAULT,
    EXTRA
FROM information_schema.COLUMNS
WHERE TABLE_SCHEMA = 'smartcare_hospital_db'
ORDER BY TABLE_NAME, ORDINAL_POSITION;


-- 5. List all foreign-key relationships
SELECT
    TABLE_NAME,
    COLUMN_NAME,
    REFERENCED_TABLE_NAME,
    REFERENCED_COLUMN_NAME
FROM information_schema.KEY_COLUMN_USAGE
WHERE TABLE_SCHEMA = 'smartcare_hospital_db'
AND REFERENCED_TABLE_NAME IS NOT NULL
ORDER BY TABLE_NAME, COLUMN_NAME;


-- 6. Count foreign-key relationships
SELECT COUNT(*) AS total_foreign_keys
FROM information_schema.KEY_COLUMN_USAGE
WHERE TABLE_SCHEMA = 'smartcare_hospital_db'
AND REFERENCED_TABLE_NAME IS NOT NULL;


-- 7. List database views
SELECT TABLE_NAME AS view_name
FROM information_schema.VIEWS
WHERE TABLE_SCHEMA = 'smartcare_hospital_db'
ORDER BY TABLE_NAME;
