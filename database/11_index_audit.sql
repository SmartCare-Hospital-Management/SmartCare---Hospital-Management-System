
-- =====================================================
-- SmartCare Hospital Management System
-- Database Index Audit
-- Contributor: Maryam Sardar
-- Branch: feature/maryam
-- Purpose: Review indexes for database performance
-- =====================================================

USE smartcare_hospital_db;

-- 1. List all indexes
SELECT
    TABLE_NAME,
    INDEX_NAME,
    COLUMN_NAME,
    NON_UNIQUE,
    SEQ_IN_INDEX,
    INDEX_TYPE
FROM information_schema.STATISTICS
WHERE TABLE_SCHEMA = 'smartcare_hospital_db'
ORDER BY TABLE_NAME, INDEX_NAME, SEQ_IN_INDEX;

-- 2. Count indexes in each table
SELECT
    TABLE_NAME,
    COUNT(DISTINCT INDEX_NAME) AS total_indexes
FROM information_schema.STATISTICS
WHERE TABLE_SCHEMA = 'smartcare_hospital_db'
GROUP BY TABLE_NAME
ORDER BY TABLE_NAME;

-- 3. List unique indexes
SELECT
    TABLE_NAME,
    INDEX_NAME,
    COLUMN_NAME
FROM information_schema.STATISTICS
WHERE TABLE_SCHEMA = 'smartcare_hospital_db'
AND NON_UNIQUE = 0
ORDER BY TABLE_NAME, INDEX_NAME;

-- 4. List non-unique indexes
SELECT
    TABLE_NAME,
    INDEX_NAME,
    COLUMN_NAME
FROM information_schema.STATISTICS
WHERE TABLE_SCHEMA = 'smartcare_hospital_db'
AND NON_UNIQUE = 1
ORDER BY TABLE_NAME, INDEX_NAME;

-- 5. Count all indexes
SELECT
    COUNT(DISTINCT CONCAT(TABLE_NAME, '.', INDEX_NAME))
    AS total_indexes
FROM information_schema.STATISTICS
WHERE TABLE_SCHEMA = 'smartcare_hospital_db';

-- 6. Show indexes grouped by type
SELECT
    INDEX_TYPE,
    COUNT(DISTINCT CONCAT(TABLE_NAME, '.', INDEX_NAME))
    AS index_count
FROM information_schema.STATISTICS
WHERE TABLE_SCHEMA = 'smartcare_hospital_db'
GROUP BY INDEX_TYPE
ORDER BY INDEX_TYPE;
