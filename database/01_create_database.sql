-- =====================================================================
-- SmartCare Hospital Management System
-- File: 01_create_database.sql
-- Purpose: Create the database.
-- Run order: 01 -> 02 -> 03 -> 04 -> 05 -> 06  (07 and 08 are optional)
-- =====================================================================

CREATE DATABASE IF NOT EXISTS smartcare_hospital_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_0900_ai_ci;

USE smartcare_hospital_db;
