-- =====================================================================
-- SmartCare Hospital Management System
-- File: 07_demo_queries.sql
-- Purpose: Demonstration queries for the lab viva / presentation.
-- Run them one by one in MySQL Workbench (Ctrl+Enter on a statement).
-- None of these queries permanently change data (the transaction demo
-- ends with ROLLBACK).
-- =====================================================================

USE smartcare_hospital_db;

-- ---------------------------------------------------------------------
-- A. BASIC SELECT, WHERE, ORDER BY
-- ---------------------------------------------------------------------

-- A1. All patients, newest registration first
SELECT patient_id, patient_name, gender, phone, registration_date
FROM patient
ORDER BY registration_date DESC;

-- A2. Doctors who are currently available
SELECT doctor_name, specialization, phone
FROM doctor
WHERE availability_status = 'Available';

-- A3. Medicines cheaper than Rs. 20
SELECT medicine_name, manufacturer, unit_price
FROM medicine
WHERE unit_price < 20
ORDER BY unit_price;

-- A4. Patients whose name starts with 'S' (pattern matching)
SELECT patient_name, phone FROM patient WHERE patient_name LIKE 'S%';

-- ---------------------------------------------------------------------
-- B. JOINS
-- ---------------------------------------------------------------------

-- B1. INNER JOIN: doctors with their department
SELECT d.doctor_name, d.specialization, dep.department_name
FROM doctor d
INNER JOIN department dep ON dep.department_id = d.department_id
ORDER BY dep.department_name;

-- B2. Upcoming appointments with patient and doctor names (3-table join)
SELECT a.appointment_date, a.appointment_time, p.patient_name, d.doctor_name, a.reason
FROM appointment a
JOIN patient p ON p.patient_id = a.patient_id
JOIN doctor d  ON d.doctor_id  = a.doctor_id
WHERE a.status = 'Scheduled'
ORDER BY a.appointment_date, a.appointment_time;

-- B3. LEFT JOIN: every patient and how many appointments they have
--     (patients with zero appointments still appear)
SELECT p.patient_name, COUNT(a.appointment_id) AS total_appointments
FROM patient p
LEFT JOIN appointment a ON a.patient_id = p.patient_id
GROUP BY p.patient_id, p.patient_name
ORDER BY total_appointments DESC;

-- B4. Full prescription: patient -> record -> prescription -> items -> medicine
SELECT p.patient_name, pr.prescription_id, m.medicine_name, pi.dosage, pi.frequency, pi.duration, pi.quantity
FROM prescription pr
JOIN medical_record mr    ON mr.record_id = pr.record_id
JOIN appointment a        ON a.appointment_id = mr.appointment_id
JOIN patient p            ON p.patient_id = a.patient_id
JOIN prescription_item pi ON pi.prescription_id = pr.prescription_id
JOIN medicine m           ON m.medicine_id = pi.medicine_id
ORDER BY pr.prescription_id;

-- ---------------------------------------------------------------------
-- C. AGGREGATE FUNCTIONS, GROUP BY, HAVING
-- ---------------------------------------------------------------------

-- C1. Number of doctors per department
SELECT dep.department_name, COUNT(d.doctor_id) AS doctors
FROM department dep
LEFT JOIN doctor d ON d.department_id = dep.department_id
GROUP BY dep.department_id, dep.department_name;

-- C2. Revenue collected per payment method
SELECT payment_method, COUNT(*) AS payments, SUM(amount) AS total_collected
FROM payment
WHERE payment_status = 'Completed'
GROUP BY payment_method
ORDER BY total_collected DESC;

-- C3. Doctors with more than one appointment (HAVING)
SELECT d.doctor_name, COUNT(*) AS appointments
FROM appointment a
JOIN doctor d ON d.doctor_id = a.doctor_id
GROUP BY d.doctor_id, d.doctor_name
HAVING COUNT(*) > 1;

-- C4. Most ordered lab tests
SELECT lt.test_name, COUNT(li.lab_order_item_id) AS times_ordered
FROM lab_test lt
LEFT JOIN lab_order_item li ON li.lab_test_id = lt.lab_test_id
GROUP BY lt.lab_test_id, lt.test_name
ORDER BY times_ordered DESC;

-- ---------------------------------------------------------------------
-- D. SUBQUERIES
-- ---------------------------------------------------------------------

-- D1. Patients who have never been admitted
SELECT patient_name FROM patient
WHERE patient_id NOT IN (SELECT patient_id FROM admission);

-- D2. Medicines priced above the average medicine price
SELECT medicine_name, unit_price FROM medicine
WHERE unit_price > (SELECT AVG(unit_price) FROM medicine);

-- D3. Bills that still have an outstanding balance
SELECT bill_id, patient_name, net_amount, paid_amount, balance_due
FROM vw_bill_summary
WHERE balance_due > 0;

-- ---------------------------------------------------------------------
-- E. VIEWS
-- ---------------------------------------------------------------------
SELECT * FROM vw_appointment_details ORDER BY appointment_date DESC;
SELECT * FROM vw_current_admissions;
SELECT * FROM vw_bill_summary;
SELECT * FROM vw_lab_results WHERE item_status = 'Completed';
SELECT * FROM vw_prescription_details;

-- ---------------------------------------------------------------------
-- F. FUNCTIONS
-- ---------------------------------------------------------------------
SELECT patient_name, date_of_birth, fn_patient_age(date_of_birth) AS age FROM patient;
SELECT bill_id, net_amount, fn_bill_paid(bill_id) AS paid, fn_bill_balance(bill_id) AS balance FROM bill;

-- ---------------------------------------------------------------------
-- G. STORED PROCEDURES
-- ---------------------------------------------------------------------
CALL sp_patient_history(1);
CALL sp_doctor_schedule(6, DATE_ADD(CURDATE(), INTERVAL 1 DAY));

-- ---------------------------------------------------------------------
-- H. TRANSACTION DEMO  (ends with ROLLBACK, so nothing is saved)
-- Create a bill with two items as ONE unit of work.
-- ---------------------------------------------------------------------
START TRANSACTION;

INSERT INTO bill (appointment_id, bill_date) VALUES (7, CURDATE());
SET @new_bill = LAST_INSERT_ID();

INSERT INTO bill_item (bill_id, item_description, quantity, unit_price) VALUES
(@new_bill, 'Cardiology follow-up consultation', 1, 2500.00),
(@new_bill, 'ECG', 1, 1000.00);

-- The trigger has already calculated the total (3500.00):
SELECT bill_id, total_amount, net_amount, payment_status FROM bill WHERE bill_id = @new_bill;

ROLLBACK;   -- change to COMMIT to keep the bill

-- The bill no longer exists after ROLLBACK:
SELECT COUNT(*) AS bills_for_appointment_7 FROM bill WHERE appointment_id = 7;

-- ---------------------------------------------------------------------
-- I. METADATA: verify all 18 tables and their foreign keys
-- ---------------------------------------------------------------------
SELECT COUNT(*) AS total_tables
FROM information_schema.tables
WHERE table_schema = 'smartcare_hospital_db' AND table_type = 'BASE TABLE';

SELECT table_name, constraint_name, column_name, referenced_table_name, referenced_column_name
FROM information_schema.key_column_usage
WHERE table_schema = 'smartcare_hospital_db' AND referenced_table_name IS NOT NULL
ORDER BY table_name;

SELECT table_name, constraint_name, check_clause
FROM information_schema.check_constraints cc
JOIN information_schema.table_constraints tc USING (constraint_schema, constraint_name)
WHERE cc.constraint_schema = 'smartcare_hospital_db'
ORDER BY table_name;
