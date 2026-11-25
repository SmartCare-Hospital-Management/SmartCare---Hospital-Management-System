-- =====================================================================
-- SmartCare Hospital Management System
-- File: 04_procedures_functions.sql
-- Purpose: Stored functions and stored procedures.
--
-- MySQL Workbench understands the DELIMITER command. We change the
-- delimiter to $$ so the semicolons inside each BEGIN...END block do
-- not end the CREATE statement early.
-- =====================================================================

USE smartcare_hospital_db;

DROP FUNCTION IF EXISTS fn_patient_age;
DROP FUNCTION IF EXISTS fn_bill_paid;
DROP FUNCTION IF EXISTS fn_bill_balance;
DROP FUNCTION IF EXISTS fn_payment_status;
DROP PROCEDURE IF EXISTS sp_book_appointment;
DROP PROCEDURE IF EXISTS sp_discharge_patient;
DROP PROCEDURE IF EXISTS sp_record_payment;
DROP PROCEDURE IF EXISTS sp_patient_history;
DROP PROCEDURE IF EXISTS sp_doctor_schedule;

DELIMITER $$

-- ---------------------------------------------------------------------
-- FUNCTION 1: age of a patient in full years
-- ---------------------------------------------------------------------
CREATE FUNCTION fn_patient_age(p_date_of_birth DATE)
RETURNS INT
NOT DETERMINISTIC
NO SQL
BEGIN
    RETURN TIMESTAMPDIFF(YEAR, p_date_of_birth, CURDATE());
END$$

-- ---------------------------------------------------------------------
-- FUNCTION 2: total amount successfully paid against a bill
-- ---------------------------------------------------------------------
CREATE FUNCTION fn_bill_paid(p_bill_id INT)
RETURNS DECIMAL(12,2)
NOT DETERMINISTIC
READS SQL DATA
BEGIN
    DECLARE v_paid DECIMAL(12,2);
    SELECT COALESCE(SUM(amount), 0) INTO v_paid
    FROM payment
    WHERE bill_id = p_bill_id AND payment_status = 'Completed';
    RETURN v_paid;
END$$

-- ---------------------------------------------------------------------
-- FUNCTION 3: remaining (unpaid) balance of a bill
-- ---------------------------------------------------------------------
CREATE FUNCTION fn_bill_balance(p_bill_id INT)
RETURNS DECIMAL(12,2)
NOT DETERMINISTIC
READS SQL DATA
BEGIN
    DECLARE v_net DECIMAL(12,2);
    SELECT net_amount INTO v_net FROM bill WHERE bill_id = p_bill_id;
    RETURN COALESCE(v_net, 0) - fn_bill_paid(p_bill_id);
END$$

-- ---------------------------------------------------------------------
-- FUNCTION 4: payment status from net amount and paid amount
-- ---------------------------------------------------------------------
CREATE FUNCTION fn_payment_status(p_net DECIMAL(12,2), p_paid DECIMAL(12,2))
RETURNS VARCHAR(15)
DETERMINISTIC
NO SQL
BEGIN
    IF p_paid > 0 AND p_paid >= p_net THEN
        RETURN 'Paid';
    ELSEIF p_paid > 0 THEN
        RETURN 'Partially Paid';
    END IF;
    RETURN 'Unpaid';
END$$

-- ---------------------------------------------------------------------
-- PROCEDURE 1: book an appointment.
-- Validation (past date, doctor availability, double booking) is done
-- by the appointment triggers, so the rules live in ONE place.
-- Returns the new appointment_id as a result set.
-- ---------------------------------------------------------------------
CREATE PROCEDURE sp_book_appointment(
    IN p_patient_id INT,
    IN p_doctor_id  INT,
    IN p_date       DATE,
    IN p_time       TIME,
    IN p_reason     VARCHAR(255)
)
BEGIN
    INSERT INTO appointment (patient_id, doctor_id, appointment_date, appointment_time, status, reason)
    VALUES (p_patient_id, p_doctor_id, p_date, p_time, 'Scheduled', p_reason);

    SELECT LAST_INSERT_ID() AS appointment_id;
END$$

-- ---------------------------------------------------------------------
-- PROCEDURE 2: discharge a patient (TRANSACTION example).
-- Locks the admission row, validates, updates it. The trigger on
-- admission then frees the room. If anything fails, everything is
-- rolled back.
-- ---------------------------------------------------------------------
CREATE PROCEDURE sp_discharge_patient(
    IN p_admission_id   INT,
    IN p_discharge_date DATE
)
BEGIN
    DECLARE v_status         VARCHAR(15) DEFAULT NULL;
    DECLARE v_admission_date DATE DEFAULT NULL;

    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        RESIGNAL;
    END;

    START TRANSACTION;

    SELECT admission_status, admission_date
      INTO v_status, v_admission_date
      FROM admission
     WHERE admission_id = p_admission_id
       FOR UPDATE;

    IF v_status IS NULL THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Admission not found';
    END IF;
    IF v_status <> 'Admitted' THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Patient has already been discharged';
    END IF;
    IF p_discharge_date IS NULL THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Discharge date is required';
    END IF;
    IF p_discharge_date < v_admission_date THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Discharge date cannot be before the admission date';
    END IF;
    IF p_discharge_date > CURDATE() THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Discharge date cannot be in the future';
    END IF;

    UPDATE admission
       SET admission_status = 'Discharged',
           discharge_date   = p_discharge_date
     WHERE admission_id = p_admission_id;

    COMMIT;
END$$

-- ---------------------------------------------------------------------
-- PROCEDURE 3: record a payment (TRANSACTION example).
-- Locks the bill row so two cashiers cannot over-pay the same bill at
-- the same moment. Returns the new payment_id as a result set.
-- ---------------------------------------------------------------------
CREATE PROCEDURE sp_record_payment(
    IN p_bill_id    INT,
    IN p_amount     DECIMAL(12,2),
    IN p_method     VARCHAR(20),
    IN p_reference  VARCHAR(50)
)
BEGIN
    DECLARE v_net     DECIMAL(12,2) DEFAULT NULL;
    DECLARE v_balance DECIMAL(12,2);
    DECLARE v_new_id  INT;

    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        RESIGNAL;
    END;

    START TRANSACTION;

    SELECT net_amount INTO v_net FROM bill WHERE bill_id = p_bill_id FOR UPDATE;

    IF v_net IS NULL THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Bill not found';
    END IF;
    IF p_amount IS NULL OR p_amount <= 0 THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Payment amount must be greater than zero';
    END IF;

    SET v_balance = v_net - fn_bill_paid(p_bill_id);

    IF v_balance <= 0 THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'This bill is already fully paid';
    END IF;
    IF p_amount > v_balance THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Payment amount exceeds the outstanding balance';
    END IF;

    INSERT INTO payment (bill_id, payment_date, amount, payment_method, transaction_reference, payment_status)
    VALUES (p_bill_id, CURDATE(), p_amount, p_method, NULLIF(TRIM(p_reference), ''), 'Completed');

    SET v_new_id = LAST_INSERT_ID();

    COMMIT;

    SELECT v_new_id AS payment_id;
END$$

-- ---------------------------------------------------------------------
-- PROCEDURE 4: complete medical history of one patient
-- ---------------------------------------------------------------------
CREATE PROCEDURE sp_patient_history(IN p_patient_id INT)
BEGIN
    SELECT record_id, appointment_date, doctor_name, diagnosis, symptoms, treatment_notes, follow_up_notes
    FROM vw_medical_record_details
    WHERE patient_id = p_patient_id
    ORDER BY appointment_date DESC;
END$$

-- ---------------------------------------------------------------------
-- PROCEDURE 5: one doctor's appointments on one day
-- ---------------------------------------------------------------------
CREATE PROCEDURE sp_doctor_schedule(IN p_doctor_id INT, IN p_date DATE)
BEGIN
    SELECT appointment_id, appointment_time, patient_name, status, reason
    FROM vw_appointment_details
    WHERE doctor_id = p_doctor_id AND appointment_date = p_date
    ORDER BY appointment_time;
END$$

DELIMITER ;

SHOW FUNCTION STATUS WHERE Db = 'smartcare_hospital_db';
SHOW PROCEDURE STATUS WHERE Db = 'smartcare_hospital_db';
