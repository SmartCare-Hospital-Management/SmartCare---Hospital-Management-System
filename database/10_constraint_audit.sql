
-- =====================================================
-- SmartCare Hospital Management System
-- Database Constraint Audit
-- Contributor: Maryam Sardar
-- Branch: feature/maryam
-- Purpose: Audit database constraints and integrity
-- =====================================================

USE smartcare_hospital_db;

-- 1. List all primary key constraints
SELECT
    TABLE_NAME,
    CONSTRAINT_NAME,
    CONSTRAINT_TYPE
FROM information_schema.TABLE_CONSTRAINTS
WHERE CONSTRAINT_SCHEMA = 'smartcare_hospital_db'
AND CONSTRAINT_TYPE = 'PRIMARY KEY'
ORDER BY TABLE_NAME;

-- 2. List all unique constraints
SELECT
    TABLE_NAME,
    CONSTRAINT_NAME
FROM information_schema.TABLE_CONSTRAINTS
WHERE CONSTRAINT_SCHEMA = 'smartcare_hospital_db'
AND CONSTRAINT_TYPE = 'UNIQUE'
ORDER BY TABLE_NAME;

-- 3. List foreign key constraints and their rules
SELECT
    TABLE_NAME,
    CONSTRAINT_NAME,
    REFERENCED_TABLE_NAME,
    UPDATE_RULE,
    DELETE_RULE
FROM information_schema.REFERENTIAL_CONSTRAINTS
WHERE CONSTRAINT_SCHEMA = 'smartcare_hospital_db'
ORDER BY TABLE_NAME;

-- 4. Count primary key constraints
SELECT COUNT(*) AS primary_key_count
FROM information_schema.TABLE_CONSTRAINTS
WHERE CONSTRAINT_SCHEMA = 'smartcare_hospital_db'
AND CONSTRAINT_TYPE = 'PRIMARY KEY';

-- 5. Count unique constraints
SELECT COUNT(*) AS unique_constraint_count
FROM information_schema.TABLE_CONSTRAINTS
WHERE CONSTRAINT_SCHEMA = 'smartcare_hospital_db'
AND CONSTRAINT_TYPE = 'UNIQUE';

-- 6. Count foreign key constraints
SELECT COUNT(*) AS foreign_key_count
FROM information_schema.TABLE_CONSTRAINTS
WHERE CONSTRAINT_SCHEMA = 'smartcare_hospital_db'
AND CONSTRAINT_TYPE = 'FOREIGN KEY';
