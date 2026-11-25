-- =====================================================================
-- SmartCare Hospital Management System
-- File: 00_reset_database.sql
-- Purpose: COMPLETELY DELETE the smartcare_hospital_db database.
--
-- WARNING: This permanently removes ALL tables and ALL data.
-- Use it ONLY on your own local computer when you want to start fresh.
-- NEVER run this on the production (hosted) database.
--
-- After running this file, run 01 to 06 again in order.
-- =====================================================================

DROP DATABASE IF EXISTS smartcare_hospital_db;
