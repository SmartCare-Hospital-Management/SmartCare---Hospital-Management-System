-- =====================================================================
-- SmartCare Hospital Management System
-- File: 05_triggers.sql
-- Purpose: Triggers that enforce business rules which simple CHECK
-- constraints cannot express (they need to look at OTHER rows/tables).
--
-- A trigger stops an invalid INSERT/UPDATE/DELETE with:
--   SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = '...';
-- The backend shows this message to the user.
-- =====================================================================

USE smartcare_hospital_db;

DROP TRIGGER IF EXISTS trg_appointment_before_insert;
DROP TRIGGER IF EXISTS trg_appointment_before_update;
DROP TRIGGER IF EXISTS trg_admission_before_insert;
DROP TRIGGER IF EXISTS trg_admission_after_insert;
DROP TRIGGER IF EXISTS trg_admission_before_update;
DROP TRIGGER IF EXISTS trg_admission_after_update;
DROP TRIGGER IF EXISTS trg_admission_after_delete;
DROP TRIGGER IF EXISTS trg_medical_record_before_insert;
DROP TRIGGER IF EXISTS trg_medical_record_after_insert;
DROP TRIGGER IF EXISTS trg_lab_item_before_insert;
DROP TRIGGER IF EXISTS trg_lab_item_before_update;
DROP TRIGGER IF EXISTS trg_lab_item_after_update;
DROP TRIGGER IF EXISTS trg_bill_before_insert;
DROP TRIGGER IF EXISTS trg_bill_before_update;
DROP TRIGGER IF EXISTS trg_bill_item_before_insert;
DROP TRIGGER IF EXISTS trg_bill_item_before_update;
DROP TRIGGER IF EXISTS trg_bill_item_before_delete;
DROP TRIGGER IF EXISTS trg_bill_item_after_insert;
DROP TRIGGER IF EXISTS trg_bill_item_after_update;
DROP TRIGGER IF EXISTS trg_bill_item_after_delete;
DROP TRIGGER IF EXISTS trg_payment_before_insert;
DROP TRIGGER IF EXISTS trg_payment_after_insert;
DROP TRIGGER IF EXISTS trg_payment_before_update;
DROP TRIGGER IF EXISTS trg_payment_before_delete;

DELIMITER $$

-- =====================================================================
-- APPOINTMENT RULES
--  * a new Scheduled appointment cannot be in the past
--  * the doctor must be 'Available'
--  * a doctor / a patient cannot have two active appointments
--    at the same date and time (Cancelled ones are ignored)
--  * an appointment in the future cannot be Completed / No-Show
-- =====================================================================
CREATE TRIGGER trg_appointment_before_insert
BEFORE INSERT ON appointment
FOR EACH ROW
BEGIN
    DECLARE v_availability VARCHAR(15);

    IF NEW.status = 'Scheduled' THEN
        IF NEW.appointment_date < CURDATE() THEN
            SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Appointment date cannot be in the past';
        END IF;

        SELECT availability_status INTO v_availability
        FROM doctor WHERE doctor_id = NEW.doctor_id;

        IF v_availability IS NOT NULL AND v_availability <> 'Available' THEN
            SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'The selected doctor is not available for appointments';
        END IF;
    END IF;

    IF NEW.status IN ('Completed', 'No-Show') AND NEW.appointment_date > CURDATE() THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'A future appointment cannot be marked Completed or No-Show';
    END IF;

    IF NEW.status <> 'Cancelled' THEN
        IF EXISTS (SELECT 1 FROM appointment
                   WHERE doctor_id = NEW.doctor_id
                     AND appointment_date = NEW.appointment_date
                     AND appointment_time = NEW.appointment_time
                     AND status <> 'Cancelled') THEN
            SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'The doctor already has an appointment at this date and time';
        END IF;

        IF EXISTS (SELECT 1 FROM appointment
                   WHERE patient_id = NEW.patient_id
                     AND appointment_date = NEW.appointment_date
                     AND appointment_time = NEW.appointment_time
                     AND status <> 'Cancelled') THEN
            SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'The patient already has an appointment at this date and time';
        END IF;
    END IF;
END$$

CREATE TRIGGER trg_appointment_before_update
BEFORE UPDATE ON appointment
FOR EACH ROW
BEGIN
    DECLARE v_availability VARCHAR(15);
    DECLARE v_slot_changed BOOLEAN;

    SET v_slot_changed = (NEW.doctor_id <> OLD.doctor_id
                       OR NEW.appointment_date <> OLD.appointment_date
                       OR NEW.appointment_time <> OLD.appointment_time
                       OR (OLD.status = 'Cancelled' AND NEW.status <> 'Cancelled'));

    IF NEW.status = 'Scheduled' AND v_slot_changed THEN
        IF NEW.appointment_date < CURDATE() THEN
            SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Appointment date cannot be in the past';
        END IF;

        SELECT availability_status INTO v_availability
        FROM doctor WHERE doctor_id = NEW.doctor_id;

        IF v_availability IS NOT NULL AND v_availability <> 'Available' THEN
            SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'The selected doctor is not available for appointments';
        END IF;
    END IF;

    IF NEW.status IN ('Completed', 'No-Show') AND NEW.appointment_date > CURDATE() THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'A future appointment cannot be marked Completed or No-Show';
    END IF;

    IF NEW.status = 'Cancelled' AND OLD.status <> 'Cancelled'
       AND EXISTS (SELECT 1 FROM medical_record WHERE appointment_id = NEW.appointment_id) THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'An appointment that has a medical record cannot be cancelled';
    END IF;

    IF NEW.status <> 'Cancelled' AND v_slot_changed THEN
        IF EXISTS (SELECT 1 FROM appointment
                   WHERE doctor_id = NEW.doctor_id
                     AND appointment_date = NEW.appointment_date
                     AND appointment_time = NEW.appointment_time
                     AND status <> 'Cancelled'
                     AND appointment_id <> NEW.appointment_id) THEN
            SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'The doctor already has an appointment at this date and time';
        END IF;

        IF EXISTS (SELECT 1 FROM appointment
                   WHERE patient_id = NEW.patient_id
                     AND appointment_date = NEW.appointment_date
                     AND appointment_time = NEW.appointment_time
                     AND status <> 'Cancelled'
                     AND appointment_id <> NEW.appointment_id) THEN
            SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'The patient already has an appointment at this date and time';
        END IF;
    END IF;
END$$

-- =====================================================================
-- ADMISSION RULES
--  * admission date cannot be in the future
--  * room must be Available (not Occupied / Maintenance)
--  * a patient cannot be admitted twice at the same time
--  * admitting staff member must be Active
--  * room becomes Occupied on admission, Available on discharge
-- (One room = one patient. See documentation for this assumption.)
-- =====================================================================
CREATE TRIGGER trg_admission_before_insert
BEFORE INSERT ON admission
FOR EACH ROW
BEGIN
    DECLARE v_room_status  VARCHAR(15);
    DECLARE v_staff_status VARCHAR(15);

    IF NEW.admission_date > CURDATE() THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Admission date cannot be in the future';
    END IF;

    IF NEW.admission_status = 'Admitted' THEN
        SELECT room_status INTO v_room_status FROM room WHERE room_id = NEW.room_id;
        IF v_room_status = 'Occupied' THEN
            SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'The selected room is already occupied';
        ELSEIF v_room_status = 'Maintenance' THEN
            SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'The selected room is under maintenance';
        END IF;

        IF EXISTS (SELECT 1 FROM admission
                   WHERE patient_id = NEW.patient_id AND admission_status = 'Admitted') THEN
            SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'This patient is already admitted';
        END IF;

        SELECT employment_status INTO v_staff_status FROM staff WHERE staff_id = NEW.admitted_by_staff_id;
        IF v_staff_status IS NOT NULL AND v_staff_status <> 'Active' THEN
            SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'The admitting staff member is not active';
        END IF;
    END IF;
END$$

CREATE TRIGGER trg_admission_after_insert
AFTER INSERT ON admission
FOR EACH ROW
BEGIN
    IF NEW.admission_status = 'Admitted' THEN
        UPDATE room SET room_status = 'Occupied' WHERE room_id = NEW.room_id;
    END IF;
END$$

CREATE TRIGGER trg_admission_before_update
BEFORE UPDATE ON admission
FOR EACH ROW
BEGIN
    IF OLD.admission_status = 'Discharged' AND NEW.admission_status = 'Admitted' THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'A discharged admission cannot be re-opened. Create a new admission instead';
    END IF;
    IF NEW.patient_id <> OLD.patient_id OR NEW.room_id <> OLD.room_id THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'The patient or room of an admission cannot be changed';
    END IF;
END$$

CREATE TRIGGER trg_admission_after_update
AFTER UPDATE ON admission
FOR EACH ROW
BEGIN
    IF OLD.admission_status = 'Admitted' AND NEW.admission_status = 'Discharged' THEN
        UPDATE room SET room_status = 'Available' WHERE room_id = NEW.room_id;
    END IF;
END$$

CREATE TRIGGER trg_admission_after_delete
AFTER DELETE ON admission
FOR EACH ROW
BEGIN
    IF OLD.admission_status = 'Admitted' THEN
        UPDATE room SET room_status = 'Available' WHERE room_id = OLD.room_id;
    END IF;
END$$

-- =====================================================================
-- MEDICAL RECORD RULES
--  * no record for a cancelled or future appointment
--  * creating a record marks the appointment Completed
-- =====================================================================
CREATE TRIGGER trg_medical_record_before_insert
BEFORE INSERT ON medical_record
FOR EACH ROW
BEGIN
    DECLARE v_status VARCHAR(15);
    DECLARE v_date   DATE;

    SELECT status, appointment_date INTO v_status, v_date
    FROM appointment WHERE appointment_id = NEW.appointment_id;

    IF v_status = 'Cancelled' THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'A medical record cannot be created for a cancelled appointment';
    END IF;
    IF v_date > CURDATE() THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'A medical record cannot be created for a future appointment';
    END IF;
END$$

CREATE TRIGGER trg_medical_record_after_insert
AFTER INSERT ON medical_record
FOR EACH ROW
BEGIN
    UPDATE appointment SET status = 'Completed'
    WHERE appointment_id = NEW.appointment_id AND status <> 'Completed';
END$$

-- =====================================================================
-- LAB ORDER ITEM RULES
--  * only Active lab tests can be ordered
--  * tests cannot be added to a Completed / Cancelled order
--  * result_date is filled automatically when a result is completed
--  * when every test of an order is finished, the order is Completed
-- =====================================================================
CREATE TRIGGER trg_lab_item_before_insert
BEFORE INSERT ON lab_order_item
FOR EACH ROW
BEGIN
    DECLARE v_test_status  VARCHAR(10);
    DECLARE v_order_status VARCHAR(15);

    SELECT status INTO v_test_status FROM lab_test WHERE lab_test_id = NEW.lab_test_id;
    IF v_test_status = 'Inactive' THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'This lab test is inactive and cannot be ordered';
    END IF;

    SELECT order_status INTO v_order_status FROM lab_order WHERE lab_order_id = NEW.lab_order_id;
    IF v_order_status IN ('Completed', 'Cancelled') THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Tests cannot be added to a completed or cancelled lab order';
    END IF;

    IF NEW.item_status = 'Completed' AND NEW.result_date IS NULL THEN
        SET NEW.result_date = CURDATE();
    END IF;
END$$

CREATE TRIGGER trg_lab_item_before_update
BEFORE UPDATE ON lab_order_item
FOR EACH ROW
BEGIN
    IF NEW.item_status = 'Completed' AND NEW.result_date IS NULL THEN
        SET NEW.result_date = CURDATE();
    END IF;
END$$

CREATE TRIGGER trg_lab_item_after_update
AFTER UPDATE ON lab_order_item
FOR EACH ROW
BEGIN
    IF NOT EXISTS (SELECT 1 FROM lab_order_item
                   WHERE lab_order_id = NEW.lab_order_id AND item_status = 'Pending')
       AND EXISTS (SELECT 1 FROM lab_order_item
                   WHERE lab_order_id = NEW.lab_order_id AND item_status = 'Completed') THEN
        UPDATE lab_order
           SET order_status = 'Completed',
               completion_date = (SELECT MAX(result_date) FROM lab_order_item
                                  WHERE lab_order_id = NEW.lab_order_id)
         WHERE lab_order_id = NEW.lab_order_id
           AND order_status IN ('Pending', 'In Progress');
    END IF;
END$$

-- =====================================================================
-- BILL RULES
--  * no bill for a cancelled appointment
--  * net_amount is ALWAYS calculated as total - discount
--  * payment_status is ALWAYS calculated from the payments
--  * a bill cannot be reduced below the amount already paid
-- =====================================================================
CREATE TRIGGER trg_bill_before_insert
BEFORE INSERT ON bill
FOR EACH ROW
BEGIN
    DECLARE v_status VARCHAR(15);

    SELECT status INTO v_status FROM appointment WHERE appointment_id = NEW.appointment_id;
    IF v_status = 'Cancelled' THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'A bill cannot be created for a cancelled appointment';
    END IF;

    SET NEW.net_amount = NEW.total_amount - NEW.discount_amount;
    SET NEW.payment_status = 'Unpaid';
END$$

CREATE TRIGGER trg_bill_before_update
BEFORE UPDATE ON bill
FOR EACH ROW
BEGIN
    DECLARE v_paid DECIMAL(12,2);

    IF NEW.discount_amount > NEW.total_amount THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Discount cannot be greater than the bill total';
    END IF;

    SET NEW.net_amount = NEW.total_amount - NEW.discount_amount;
    SET v_paid = fn_bill_paid(NEW.bill_id);

    IF NEW.net_amount < v_paid THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'The bill amount cannot be less than the amount already paid';
    END IF;

    SET NEW.payment_status = fn_payment_status(NEW.net_amount, v_paid);
END$$

-- =====================================================================
-- BILL ITEM RULES
--  * subtotal is ALWAYS quantity * unit_price
--  * items cannot change once a payment has been made on the bill
--  * the bill total is recalculated after every item change
-- =====================================================================
CREATE TRIGGER trg_bill_item_before_insert
BEFORE INSERT ON bill_item
FOR EACH ROW
BEGIN
    IF fn_bill_paid(NEW.bill_id) > 0 THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Items cannot be changed after a payment has been made on this bill';
    END IF;
    SET NEW.subtotal = NEW.quantity * NEW.unit_price;
END$$

CREATE TRIGGER trg_bill_item_before_update
BEFORE UPDATE ON bill_item
FOR EACH ROW
BEGIN
    IF fn_bill_paid(OLD.bill_id) > 0 OR fn_bill_paid(NEW.bill_id) > 0 THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Items cannot be changed after a payment has been made on this bill';
    END IF;
    SET NEW.subtotal = NEW.quantity * NEW.unit_price;
END$$

CREATE TRIGGER trg_bill_item_before_delete
BEFORE DELETE ON bill_item
FOR EACH ROW
BEGIN
    IF fn_bill_paid(OLD.bill_id) > 0 THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Items cannot be changed after a payment has been made on this bill';
    END IF;
END$$

CREATE TRIGGER trg_bill_item_after_insert
AFTER INSERT ON bill_item
FOR EACH ROW
BEGIN
    UPDATE bill
       SET total_amount = (SELECT COALESCE(SUM(subtotal), 0) FROM bill_item WHERE bill_id = NEW.bill_id)
     WHERE bill_id = NEW.bill_id;
END$$

CREATE TRIGGER trg_bill_item_after_update
AFTER UPDATE ON bill_item
FOR EACH ROW
BEGIN
    UPDATE bill
       SET total_amount = (SELECT COALESCE(SUM(subtotal), 0) FROM bill_item WHERE bill_id = NEW.bill_id)
     WHERE bill_id = NEW.bill_id;
    IF OLD.bill_id <> NEW.bill_id THEN
        UPDATE bill
           SET total_amount = (SELECT COALESCE(SUM(subtotal), 0) FROM bill_item WHERE bill_id = OLD.bill_id)
         WHERE bill_id = OLD.bill_id;
    END IF;
END$$

CREATE TRIGGER trg_bill_item_after_delete
AFTER DELETE ON bill_item
FOR EACH ROW
BEGIN
    UPDATE bill
       SET total_amount = (SELECT COALESCE(SUM(subtotal), 0) FROM bill_item WHERE bill_id = OLD.bill_id)
     WHERE bill_id = OLD.bill_id;
END$$

-- =====================================================================
-- PAYMENT RULES
--  * a payment cannot be more than the outstanding balance
--  * after a payment, the bill's payment_status is refreshed
--  * payments are financial history: they cannot be edited or deleted
-- =====================================================================
CREATE TRIGGER trg_payment_before_insert
BEFORE INSERT ON payment
FOR EACH ROW
BEGIN
    DECLARE v_net DECIMAL(12,2);

    SELECT net_amount INTO v_net FROM bill WHERE bill_id = NEW.bill_id;

    IF v_net IS NOT NULL AND NEW.payment_status = 'Completed'
       AND NEW.amount > v_net - fn_bill_paid(NEW.bill_id) THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Payment amount exceeds the outstanding balance';
    END IF;
END$$

CREATE TRIGGER trg_payment_after_insert
AFTER INSERT ON payment
FOR EACH ROW
BEGIN
    UPDATE bill
       SET payment_status = fn_payment_status(net_amount, fn_bill_paid(bill_id))
     WHERE bill_id = NEW.bill_id;
END$$

CREATE TRIGGER trg_payment_before_update
BEFORE UPDATE ON payment
FOR EACH ROW
BEGIN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Payments cannot be edited once recorded';
END$$

CREATE TRIGGER trg_payment_before_delete
BEFORE DELETE ON payment
FOR EACH ROW
BEGIN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Payments cannot be deleted once recorded';
END$$

DELIMITER ;

SHOW TRIGGERS FROM smartcare_hospital_db;
