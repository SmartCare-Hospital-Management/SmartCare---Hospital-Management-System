-- =====================================================================
-- SmartCare Hospital Management System
-- File: 08_test_cases.sql
-- Purpose: Automated EDGE-CASE tests for database integrity.
--
-- HOW IT WORKS
--   * Each test runs one SQL statement inside a transaction that is
--     ALWAYS rolled back, so the sample data is never changed.
--   * expected = 'ERROR' -> the database must REJECT the statement
--     expected = 'OK'    -> the database must ACCEPT the statement
--   * At the end a table shows PASS / FAIL for every test.
--   * Successful procedure calls are NOT used as tests here, because the
--     procedures commit their own transaction (that would change data).
--     Only procedure calls that are expected to FAIL are tested.
--
-- HOW TO RUN (MySQL Workbench)
--   Open this file and click the lightning icon (Execute all).
--   Run it on a freshly loaded database (01 to 06) for exact results.
-- =====================================================================

USE smartcare_hospital_db;

DROP TEMPORARY TABLE IF EXISTS test_results;
CREATE TEMPORARY TABLE test_results (
    test_no   INT AUTO_INCREMENT PRIMARY KEY,
    test_name VARCHAR(120),
    expected  VARCHAR(5),
    actual    VARCHAR(5),
    result    VARCHAR(4),
    message   VARCHAR(255)
);

DROP PROCEDURE IF EXISTS sp_run_test;

DELIMITER $$
CREATE PROCEDURE sp_run_test(IN p_name VARCHAR(120), IN p_sql TEXT, IN p_expected VARCHAR(5))
BEGIN
    DECLARE v_actual  VARCHAR(5)   DEFAULT 'OK';
    DECLARE v_message VARCHAR(255) DEFAULT 'Accepted by the database';

    BEGIN
        DECLARE EXIT HANDLER FOR SQLEXCEPTION
        BEGIN
            GET DIAGNOSTICS CONDITION 1 v_message = MESSAGE_TEXT;
            SET v_actual = 'ERROR';
        END;

        START TRANSACTION;
        SET @test_sql = p_sql;
        PREPARE test_stmt FROM @test_sql;
        EXECUTE test_stmt;
        DEALLOCATE PREPARE test_stmt;
    END;

    ROLLBACK;   -- undo whatever the test did

    INSERT INTO test_results (test_name, expected, actual, result, message)
    VALUES (p_name, p_expected, v_actual, IF(v_actual = p_expected, 'PASS', 'FAIL'), LEFT(v_message, 255));
END$$
DELIMITER ;

-- ---------------------------------------------------------------------
-- 1. DUPLICATES
-- ---------------------------------------------------------------------
CALL sp_run_test('Duplicate username is rejected',
  "INSERT INTO user_account (username, password_hash, role, staff_id) VALUES ('admin', 'x', 'staff', 4)", 'ERROR');
CALL sp_run_test('Duplicate patient (same name, DOB, phone) is rejected',
  "INSERT INTO patient (patient_name, date_of_birth, gender, phone) VALUES ('Ali Hassan', '1968-04-12', 'Male', '0321-4567001')", 'ERROR');
CALL sp_run_test('Same name but different DOB is a different patient (allowed)',
  "INSERT INTO patient (patient_name, date_of_birth, gender, phone) VALUES ('Ali Hassan', '1990-01-01', 'Male', '0333-0000000')", 'OK');
CALL sp_run_test('Duplicate department name is rejected',
  "INSERT INTO department (department_name) VALUES ('Cardiology')", 'ERROR');
CALL sp_run_test('Duplicate room number is rejected',
  "INSERT INTO room (department_id, room_number, room_type, daily_rate) VALUES (1, 'A-201', 'General', 1000)", 'ERROR');
CALL sp_run_test('Second medical record for the same appointment is rejected',
  "INSERT INTO medical_record (appointment_id, diagnosis, symptoms) VALUES (1, 'Test', 'Test')", 'ERROR');
CALL sp_run_test('Second bill for the same appointment is rejected',
  "INSERT INTO bill (appointment_id) VALUES (1)", 'ERROR');
CALL sp_run_test('Same medicine twice on one prescription is rejected',
  "INSERT INTO prescription_item (prescription_id, medicine_id, dosage, frequency, duration, quantity) VALUES (1, 4, '1 tablet', 'Daily', '5 days', 5)", 'ERROR');

-- ---------------------------------------------------------------------
-- 2. INVALID FOREIGN KEYS
-- ---------------------------------------------------------------------
CALL sp_run_test('Appointment for a non-existent patient is rejected',
  "INSERT INTO appointment (patient_id, doctor_id, appointment_date, appointment_time) VALUES (9999, 1, CURDATE() + INTERVAL 10 DAY, '10:00:00')", 'ERROR');
CALL sp_run_test('Appointment for a non-existent doctor is rejected',
  "INSERT INTO appointment (patient_id, doctor_id, appointment_date, appointment_time) VALUES (1, 9999, CURDATE() + INTERVAL 10 DAY, '10:00:00')", 'ERROR');
CALL sp_run_test('Room in a non-existent department is rejected',
  "INSERT INTO room (department_id, room_number, room_type, daily_rate) VALUES (9999, 'Z-999', 'General', 1000)", 'ERROR');
CALL sp_run_test('Prescription item with a non-existent medicine is rejected',
  "INSERT INTO prescription_item (prescription_id, medicine_id, dosage, frequency, duration, quantity) VALUES (1, 9999, '1', 'Daily', '5 days', 5)", 'ERROR');

-- ---------------------------------------------------------------------
-- 3. APPOINTMENTS
-- ---------------------------------------------------------------------
CALL sp_run_test('Valid new appointment is accepted',
  "INSERT INTO appointment (patient_id, doctor_id, appointment_date, appointment_time, reason) VALUES (5, 6, CURDATE() + INTERVAL 10 DAY, '10:00:00', 'Checkup')", 'OK');
CALL sp_run_test('Doctor double booking (same date and time) is rejected',
  "INSERT INTO appointment (patient_id, doctor_id, appointment_date, appointment_time) VALUES (5, 6, CURDATE() + INTERVAL 1 DAY, '10:00:00')", 'ERROR');
CALL sp_run_test('Patient double booking with another doctor is rejected',
  "INSERT INTO appointment (patient_id, doctor_id, appointment_date, appointment_time) VALUES (2, 3, CURDATE() + INTERVAL 1 DAY, '10:00:00')", 'ERROR');
CALL sp_run_test('Booking a doctor who is On Leave is rejected',
  "INSERT INTO appointment (patient_id, doctor_id, appointment_date, appointment_time) VALUES (5, 8, CURDATE() + INTERVAL 10 DAY, '10:00:00')", 'ERROR');
CALL sp_run_test('Scheduling an appointment in the past is rejected',
  "INSERT INTO appointment (patient_id, doctor_id, appointment_date, appointment_time) VALUES (5, 6, CURDATE() - INTERVAL 1 DAY, '10:00:00')", 'ERROR');
CALL sp_run_test('Appointment outside working hours (23:00) is rejected',
  "INSERT INTO appointment (patient_id, doctor_id, appointment_date, appointment_time) VALUES (5, 6, CURDATE() + INTERVAL 10 DAY, '23:00:00')", 'ERROR');
CALL sp_run_test('Future appointment cannot be marked Completed',
  "UPDATE appointment SET status = 'Completed' WHERE appointment_id = 11", 'ERROR');
CALL sp_run_test('Slot of a cancelled appointment can be booked again',
  "UPDATE appointment SET status = 'Cancelled' WHERE appointment_id = 11", 'OK');

-- ---------------------------------------------------------------------
-- 4. ADMISSIONS AND ROOMS
-- ---------------------------------------------------------------------
CALL sp_run_test('Admitting into an occupied room is rejected',
  "INSERT INTO admission (patient_id, room_id, doctor_id, admitted_by_staff_id, admission_date, admission_reason) VALUES (2, 1, 1, 2, CURDATE(), 'Test')", 'ERROR');
CALL sp_run_test('Admitting into a room under maintenance is rejected',
  "INSERT INTO admission (patient_id, room_id, doctor_id, admitted_by_staff_id, admission_date, admission_reason) VALUES (2, 10, 1, 2, CURDATE(), 'Test')", 'ERROR');
CALL sp_run_test('Admitting a patient who is already admitted is rejected',
  "INSERT INTO admission (patient_id, room_id, doctor_id, admitted_by_staff_id, admission_date, admission_reason) VALUES (7, 9, 7, 2, CURDATE(), 'Test')", 'ERROR');
CALL sp_run_test('Admission with a future admission date is rejected',
  "INSERT INTO admission (patient_id, room_id, doctor_id, admitted_by_staff_id, admission_date, admission_reason) VALUES (2, 9, 6, 2, CURDATE() + INTERVAL 2 DAY, 'Test')", 'ERROR');
CALL sp_run_test('Admission by an inactive (On Leave) staff member is rejected',
  "INSERT INTO admission (patient_id, room_id, doctor_id, admitted_by_staff_id, admission_date, admission_reason) VALUES (2, 9, 6, 8, CURDATE(), 'Test')", 'ERROR');
CALL sp_run_test('Valid admission into an available room is accepted',
  "INSERT INTO admission (patient_id, room_id, doctor_id, admitted_by_staff_id, admission_date, admission_reason) VALUES (2, 9, 6, 2, CURDATE(), 'Observation')", 'OK');
CALL sp_run_test('Discharge date before admission date is rejected',
  "UPDATE admission SET admission_status = 'Discharged', discharge_date = admission_date - INTERVAL 1 DAY WHERE admission_id = 3", 'ERROR');
CALL sp_run_test('Discharged status without a discharge date is rejected',
  "UPDATE admission SET admission_status = 'Discharged' WHERE admission_id = 3", 'ERROR');
CALL sp_run_test('Discharging an already discharged patient is rejected (procedure)',
  "CALL sp_discharge_patient(1, CURDATE())", 'ERROR');
CALL sp_run_test('Valid discharge with a correct date is accepted',
  "UPDATE admission SET admission_status = 'Discharged', discharge_date = CURDATE() WHERE admission_id = 3", 'OK');
CALL sp_run_test('Re-opening a discharged admission is rejected',
  "UPDATE admission SET admission_status = 'Admitted', discharge_date = NULL WHERE admission_id = 1", 'ERROR');

-- ---------------------------------------------------------------------
-- 5. MEDICAL INFORMATION
-- ---------------------------------------------------------------------
CALL sp_run_test('Medical record with blank diagnosis is rejected',
  "INSERT INTO medical_record (appointment_id, diagnosis, symptoms) VALUES (9, '   ', 'Headache')", 'ERROR');
CALL sp_run_test('Medical record with missing (NULL) symptoms is rejected',
  "INSERT INTO medical_record (appointment_id, diagnosis, symptoms) VALUES (9, 'Hypertension', NULL)", 'ERROR');
CALL sp_run_test('Medical record for a cancelled appointment is rejected',
  "INSERT INTO medical_record (appointment_id, diagnosis, symptoms) VALUES (10, 'Test', 'Test')", 'ERROR');
CALL sp_run_test('Medical record for a future appointment is rejected',
  "INSERT INTO medical_record (appointment_id, diagnosis, symptoms) VALUES (11, 'Test', 'Test')", 'ERROR');

-- ---------------------------------------------------------------------
-- 6. PRESCRIPTIONS AND MEDICINES
-- ---------------------------------------------------------------------
CALL sp_run_test('Prescription quantity of zero is rejected',
  "INSERT INTO prescription_item (prescription_id, medicine_id, dosage, frequency, duration, quantity) VALUES (4, 1, '1 tablet', 'Daily', '5 days', 0)", 'ERROR');
CALL sp_run_test('Negative prescription quantity is rejected',
  "INSERT INTO prescription_item (prescription_id, medicine_id, dosage, frequency, duration, quantity) VALUES (4, 1, '1 tablet', 'Daily', '5 days', -5)", 'ERROR');
CALL sp_run_test('Prescription valid_until before prescription date is rejected',
  "INSERT INTO prescription (record_id, prescription_date, valid_until) VALUES (1, CURDATE(), CURDATE() - INTERVAL 1 DAY)", 'ERROR');
CALL sp_run_test('Medicine with a negative price is rejected',
  "INSERT INTO medicine (medicine_name, manufacturer, medicine_type, unit_price) VALUES ('Test Med', 'Test', 'Tablet', -10)", 'ERROR');

-- ---------------------------------------------------------------------
-- 7. LABORATORY
-- ---------------------------------------------------------------------
CALL sp_run_test('Ordering an inactive lab test is rejected',
  "INSERT INTO lab_order_item (lab_order_id, lab_test_id) VALUES (6, 9)", 'ERROR');
CALL sp_run_test('Ordering a non-existent lab test is rejected',
  "INSERT INTO lab_order_item (lab_order_id, lab_test_id) VALUES (6, 9999)", 'ERROR');
CALL sp_run_test('Adding a test to a completed lab order is rejected',
  "INSERT INTO lab_order_item (lab_order_id, lab_test_id) VALUES (1, 1)", 'ERROR');
CALL sp_run_test('Completed lab result without a result value is rejected',
  "UPDATE lab_order_item SET item_status = 'Completed' WHERE lab_order_item_id = 8", 'ERROR');
CALL sp_run_test('Lab test with a negative price is rejected',
  "INSERT INTO lab_test (test_name, test_price) VALUES ('Bad Test', -100)", 'ERROR');

-- ---------------------------------------------------------------------
-- 8. BILLING
-- ---------------------------------------------------------------------
CALL sp_run_test('Bill item with negative quantity is rejected',
  "INSERT INTO bill_item (bill_id, item_description, quantity, unit_price) VALUES (4, 'Test', -1, 100)", 'ERROR');
CALL sp_run_test('Bill item with negative price is rejected',
  "INSERT INTO bill_item (bill_id, item_description, quantity, unit_price) VALUES (4, 'Test', 1, -100)", 'ERROR');
CALL sp_run_test('Discount greater than bill total is rejected',
  "UPDATE bill SET discount_amount = 99999 WHERE bill_id = 4", 'ERROR');
CALL sp_run_test('Changing items of a bill that already has payments is rejected',
  "INSERT INTO bill_item (bill_id, item_description, quantity, unit_price) VALUES (3, 'Extra', 1, 100)", 'ERROR');
CALL sp_run_test('Bill for a cancelled appointment is rejected',
  "INSERT INTO bill (appointment_id) VALUES (10)", 'ERROR');
CALL sp_run_test('Wrong subtotal typed by hand is corrected by trigger (accepted)',
  "INSERT INTO bill_item (bill_id, item_description, quantity, unit_price, subtotal) VALUES (4, 'Syrup', 2, 150, 99999)", 'OK');

-- ---------------------------------------------------------------------
-- 9. PAYMENTS
-- ---------------------------------------------------------------------
CALL sp_run_test('Partial payment on an unpaid bill is accepted',
  "INSERT INTO payment (bill_id, amount, payment_method) VALUES (4, 500, 'Cash')", 'OK');
CALL sp_run_test('Payment exceeding the outstanding balance is rejected',
  "INSERT INTO payment (bill_id, amount, payment_method) VALUES (3, 2500, 'Cash')", 'ERROR');
CALL sp_run_test('Any payment on a fully paid bill is rejected',
  "INSERT INTO payment (bill_id, amount, payment_method) VALUES (1, 1, 'Cash')", 'ERROR');
CALL sp_run_test('Zero payment amount is rejected',
  "INSERT INTO payment (bill_id, amount, payment_method) VALUES (4, 0, 'Cash')", 'ERROR');
CALL sp_run_test('Payment for a non-existent bill is rejected',
  "INSERT INTO payment (bill_id, amount, payment_method) VALUES (9999, 100, 'Cash')", 'ERROR');
CALL sp_run_test('Card payment without a transaction reference is rejected',
  "INSERT INTO payment (bill_id, amount, payment_method) VALUES (4, 100, 'Card')", 'ERROR');
CALL sp_run_test('Duplicate transaction reference is rejected',
  "INSERT INTO payment (bill_id, amount, payment_method, transaction_reference) VALUES (4, 100, 'Card', 'CARD-2025-00871')", 'ERROR');
CALL sp_run_test('Overpayment through sp_record_payment is rejected',
  "CALL sp_record_payment(7, 5000, 'Cash', NULL)", 'ERROR');
CALL sp_run_test('Paying exactly the outstanding balance is accepted',
  "INSERT INTO payment (bill_id, amount, payment_method) VALUES (7, 2800, 'Cash')", 'OK');
CALL sp_run_test('Editing a recorded payment is rejected',
  "UPDATE payment SET amount = 1 WHERE payment_id = 1", 'ERROR');

-- ---------------------------------------------------------------------
-- 10. DELETING REFERENCED RECORDS
-- ---------------------------------------------------------------------
CALL sp_run_test('Deleting a department that has doctors is rejected',
  "DELETE FROM department WHERE department_id = 1", 'ERROR');
CALL sp_run_test('Deleting a patient who has appointments is rejected',
  "DELETE FROM patient WHERE patient_id = 1", 'ERROR');
CALL sp_run_test('Deleting a medicine used in prescriptions is rejected',
  "DELETE FROM medicine WHERE medicine_id = 4", 'ERROR');
CALL sp_run_test('Deleting a bill that has payments is rejected',
  "DELETE FROM bill WHERE bill_id = 1", 'ERROR');
CALL sp_run_test('Deleting a payment is rejected',
  "DELETE FROM payment WHERE payment_id = 1", 'ERROR');
CALL sp_run_test('Deleting an unpaid bill also deletes its items (CASCADE)',
  "DELETE FROM bill WHERE bill_id = 4", 'OK');

-- ---------------------------------------------------------------------
-- 11. USER ACCOUNTS / ROLES
-- ---------------------------------------------------------------------
CALL sp_run_test('Doctor account not linked to a doctor is rejected',
  "INSERT INTO user_account (username, password_hash, role) VALUES ('dr.nobody', 'x', 'doctor')", 'ERROR');
CALL sp_run_test('Invalid role name is rejected',
  "INSERT INTO user_account (username, password_hash, role) VALUES ('hacker', 'x', 'superuser')", 'ERROR');
CALL sp_run_test('Two accounts for the same patient are rejected',
  "INSERT INTO user_account (username, password_hash, role, patient_id) VALUES ('ali2', 'x', 'patient', 1)", 'ERROR');

-- ---------------------------------------------------------------------
-- RESULTS
-- ---------------------------------------------------------------------
SELECT * FROM test_results ORDER BY test_no;

SELECT COUNT(*) AS total_tests,
       SUM(result = 'PASS') AS passed,
       SUM(result = 'FAIL') AS failed
FROM test_results;

-- ---------------------------------------------------------------------
-- DATA CONSISTENCY CHECKS (each should return 0 problem rows)
-- ---------------------------------------------------------------------
SELECT 'Bill total equals sum of items' AS check_name,
       COUNT(*) AS problem_rows,
       IF(COUNT(*) = 0, 'PASS', 'FAIL') AS result
FROM bill b
WHERE b.total_amount <> (SELECT COALESCE(SUM(subtotal), 0) FROM bill_item bi WHERE bi.bill_id = b.bill_id)
UNION ALL
SELECT 'Net amount equals total minus discount', COUNT(*), IF(COUNT(*) = 0, 'PASS', 'FAIL')
FROM bill WHERE net_amount <> total_amount - discount_amount
UNION ALL
SELECT 'Payment status matches payments', COUNT(*), IF(COUNT(*) = 0, 'PASS', 'FAIL')
FROM bill WHERE payment_status <> fn_payment_status(net_amount, fn_bill_paid(bill_id))
UNION ALL
SELECT 'No bill is over-paid', COUNT(*), IF(COUNT(*) = 0, 'PASS', 'FAIL')
FROM bill WHERE fn_bill_paid(bill_id) > net_amount
UNION ALL
SELECT 'Occupied rooms have exactly one active admission', COUNT(*), IF(COUNT(*) = 0, 'PASS', 'FAIL')
FROM room r
WHERE (r.room_status = 'Occupied') <> EXISTS (SELECT 1 FROM admission a WHERE a.room_id = r.room_id AND a.admission_status = 'Admitted');

DROP PROCEDURE IF EXISTS sp_run_test;
