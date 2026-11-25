-- =====================================================================
-- SmartCare Hospital Management System
-- File: 02_create_tables.sql
-- Purpose: Create all 18 tables from the ERD with keys and constraints.
--
-- Tables are created in FOREIGN-KEY DEPENDENCY ORDER:
--   a table is created only after every table it references exists.
--
-- Naming:
--   * ERD entity "Medical_Record" -> table medical_record (lowercase).
--     Lowercase names work the same on Windows and Linux MySQL servers.
--   * pk  = primary key, fk_ = foreign key, uq_ = unique, chk_ = check,
--     idx_ = index.
--
-- ON DELETE rules:
--   RESTRICT -> a parent row that is still referenced cannot be deleted
--               (e.g. a patient with appointments).
--   CASCADE  -> used ONLY for "line item" tables (prescription_item,
--               lab_order_item, bill_item): deleting the parent document
--               deletes its lines.
-- =====================================================================

USE smartcare_hospital_db;

-- ---------------------------------------------------------------------
-- 1. DEPARTMENT
-- ---------------------------------------------------------------------
CREATE TABLE department (
    department_id    INT           NOT NULL AUTO_INCREMENT,
    department_name  VARCHAR(100)  NOT NULL,
    location         VARCHAR(100)  NULL,
    description      VARCHAR(255)  NULL,
    contact_phone    VARCHAR(20)   NULL,
    status           VARCHAR(10)   NOT NULL DEFAULT 'Active',
    CONSTRAINT pk_department PRIMARY KEY (department_id),
    CONSTRAINT uq_department_name UNIQUE (department_name),
    CONSTRAINT chk_department_status CHECK (status IN ('Active', 'Inactive'))
) ENGINE = InnoDB;

-- ---------------------------------------------------------------------
-- 2. ROOM   (Department 1 ---- 0..* Room)
-- ---------------------------------------------------------------------
CREATE TABLE room (
    room_id        INT            NOT NULL AUTO_INCREMENT,
    department_id  INT            NOT NULL,
    room_number    VARCHAR(10)    NOT NULL,
    room_type      VARCHAR(20)    NOT NULL,
    floor_number   INT            NOT NULL DEFAULT 0,
    daily_rate     DECIMAL(10,2)  NOT NULL DEFAULT 0.00,
    room_status    VARCHAR(15)    NOT NULL DEFAULT 'Available',
    CONSTRAINT pk_room PRIMARY KEY (room_id),
    CONSTRAINT uq_room_number UNIQUE (room_number),
    CONSTRAINT chk_room_type CHECK (room_type IN ('General', 'Semi-Private', 'Private', 'ICU', 'Emergency')),
    CONSTRAINT chk_room_floor CHECK (floor_number BETWEEN 0 AND 50),
    CONSTRAINT chk_room_rate CHECK (daily_rate >= 0),
    CONSTRAINT chk_room_status CHECK (room_status IN ('Available', 'Occupied', 'Maintenance')),
    CONSTRAINT fk_room_department FOREIGN KEY (department_id)
        REFERENCES department (department_id) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE = InnoDB;

-- ---------------------------------------------------------------------
-- 3. DOCTOR   (Department 1 ---- 0..* Doctor)
-- ---------------------------------------------------------------------
CREATE TABLE doctor (
    doctor_id            INT           NOT NULL AUTO_INCREMENT,
    department_id        INT           NOT NULL,
    doctor_name          VARCHAR(100)  NOT NULL,
    specialization       VARCHAR(100)  NOT NULL,
    phone                VARCHAR(20)   NOT NULL,
    email                VARCHAR(100)  NULL,
    availability_status  VARCHAR(15)   NOT NULL DEFAULT 'Available',
    CONSTRAINT pk_doctor PRIMARY KEY (doctor_id),
    CONSTRAINT uq_doctor_email UNIQUE (email),
    CONSTRAINT chk_doctor_availability CHECK (availability_status IN ('Available', 'On Leave', 'Unavailable')),
    CONSTRAINT fk_doctor_department FOREIGN KEY (department_id)
        REFERENCES department (department_id) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE = InnoDB;

CREATE INDEX idx_doctor_name ON doctor (doctor_name);

-- ---------------------------------------------------------------------
-- 4. STAFF   (Department 1 ---- 0..* Staff)
-- ---------------------------------------------------------------------
CREATE TABLE staff (
    staff_id           INT           NOT NULL AUTO_INCREMENT,
    department_id      INT           NOT NULL,
    staff_name         VARCHAR(100)  NOT NULL,
    designation        VARCHAR(50)   NOT NULL,
    phone              VARCHAR(20)   NOT NULL,
    email              VARCHAR(100)  NULL,
    hire_date          DATE          NOT NULL,
    employment_status  VARCHAR(15)   NOT NULL DEFAULT 'Active',
    CONSTRAINT pk_staff PRIMARY KEY (staff_id),
    CONSTRAINT uq_staff_email UNIQUE (email),
    CONSTRAINT chk_staff_status CHECK (employment_status IN ('Active', 'On Leave', 'Resigned')),
    CONSTRAINT fk_staff_department FOREIGN KEY (department_id)
        REFERENCES department (department_id) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE = InnoDB;

CREATE INDEX idx_staff_name ON staff (staff_name);

-- ---------------------------------------------------------------------
-- 5. PATIENT
-- The same person must not be registered twice: name + date of birth
-- + phone together must be unique.
-- ---------------------------------------------------------------------
CREATE TABLE patient (
    patient_id         INT           NOT NULL AUTO_INCREMENT,
    patient_name       VARCHAR(100)  NOT NULL,
    date_of_birth      DATE          NOT NULL,
    gender             VARCHAR(10)   NOT NULL,
    phone              VARCHAR(20)   NOT NULL,
    email              VARCHAR(100)  NULL,
    address            VARCHAR(255)  NULL,
    registration_date  DATE          NOT NULL DEFAULT (CURRENT_DATE),
    CONSTRAINT pk_patient PRIMARY KEY (patient_id),
    CONSTRAINT uq_patient_identity UNIQUE (patient_name, date_of_birth, phone),
    CONSTRAINT chk_patient_gender CHECK (gender IN ('Male', 'Female', 'Other')),
    CONSTRAINT chk_patient_dob CHECK (date_of_birth <= registration_date)
) ENGINE = InnoDB;

CREATE INDEX idx_patient_name ON patient (patient_name);
CREATE INDEX idx_patient_phone ON patient (phone);

-- ---------------------------------------------------------------------
-- 6. USER_ACCOUNT
-- Each account belongs to AT MOST one patient / doctor / staff member
-- (0..1 in the ERD), so each link column is UNIQUE and NULLABLE.
-- chk_user_link makes sure the link matches the role:
--   patient      -> patient_id required
--   doctor       -> doctor_id required
--   receptionist -> staff_id required
--   staff        -> staff_id required
--   admin        -> may optionally be linked to a staff record
-- NOTE: MySQL does not allow CHECK constraints on columns that use
-- ON DELETE CASCADE / SET NULL, so these FKs use RESTRICT.
-- ---------------------------------------------------------------------
CREATE TABLE user_account (
    user_id         INT           NOT NULL AUTO_INCREMENT,
    username        VARCHAR(50)   NOT NULL,
    password_hash   VARCHAR(255)  NOT NULL,
    role            VARCHAR(15)   NOT NULL,
    account_status  VARCHAR(10)   NOT NULL DEFAULT 'Active',
    created_at      DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    patient_id      INT           NULL,
    doctor_id       INT           NULL,
    staff_id        INT           NULL,
    CONSTRAINT pk_user_account PRIMARY KEY (user_id),
    CONSTRAINT uq_username UNIQUE (username),
    CONSTRAINT uq_user_patient UNIQUE (patient_id),
    CONSTRAINT uq_user_doctor UNIQUE (doctor_id),
    CONSTRAINT uq_user_staff UNIQUE (staff_id),
    CONSTRAINT chk_user_role CHECK (role IN ('admin', 'receptionist', 'doctor', 'staff', 'patient')),
    CONSTRAINT chk_user_status CHECK (account_status IN ('Active', 'Inactive')),
    CONSTRAINT chk_user_link CHECK (
        (role = 'patient' AND patient_id IS NOT NULL AND doctor_id IS NULL AND staff_id IS NULL)
     OR (role = 'doctor' AND doctor_id IS NOT NULL AND patient_id IS NULL AND staff_id IS NULL)
     OR (role IN ('receptionist', 'staff') AND staff_id IS NOT NULL AND patient_id IS NULL AND doctor_id IS NULL)
     OR (role = 'admin' AND patient_id IS NULL AND doctor_id IS NULL)
    ),
    CONSTRAINT fk_user_patient FOREIGN KEY (patient_id)
        REFERENCES patient (patient_id) ON DELETE RESTRICT ON UPDATE RESTRICT,
    CONSTRAINT fk_user_doctor FOREIGN KEY (doctor_id)
        REFERENCES doctor (doctor_id) ON DELETE RESTRICT ON UPDATE RESTRICT,
    CONSTRAINT fk_user_staff FOREIGN KEY (staff_id)
        REFERENCES staff (staff_id) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE = InnoDB;

-- ---------------------------------------------------------------------
-- 7. APPOINTMENT   (Patient 1 ---- 0..* Appointment, Doctor 1 ---- 0..* Appointment)
-- Double-booking of doctors/patients and past dates are blocked by
-- triggers in 05_triggers.sql (they must ignore Cancelled appointments,
-- which a plain UNIQUE constraint cannot do).
-- ---------------------------------------------------------------------
CREATE TABLE appointment (
    appointment_id    INT           NOT NULL AUTO_INCREMENT,
    patient_id        INT           NOT NULL,
    doctor_id         INT           NOT NULL,
    appointment_date  DATE          NOT NULL,
    appointment_time  TIME          NOT NULL,
    status            VARCHAR(15)   NOT NULL DEFAULT 'Scheduled',
    reason            VARCHAR(255)  NULL,
    CONSTRAINT pk_appointment PRIMARY KEY (appointment_id),
    CONSTRAINT chk_appointment_status CHECK (status IN ('Scheduled', 'Completed', 'Cancelled', 'No-Show')),
    CONSTRAINT chk_appointment_time CHECK (appointment_time BETWEEN '08:00:00' AND '20:00:00'),
    CONSTRAINT fk_appointment_patient FOREIGN KEY (patient_id)
        REFERENCES patient (patient_id) ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT fk_appointment_doctor FOREIGN KEY (doctor_id)
        REFERENCES doctor (doctor_id) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE = InnoDB;

CREATE INDEX idx_appointment_doctor_slot ON appointment (doctor_id, appointment_date, appointment_time);
CREATE INDEX idx_appointment_date ON appointment (appointment_date);
CREATE INDEX idx_appointment_status ON appointment (status);

-- ---------------------------------------------------------------------
-- 8. ADMISSION
-- (Patient 1 -- 0..* Admission, Room 1 -- 0..* Admission,
--  Doctor 1 -- 0..* Admission, Staff 1 -- 0..* Admission)
-- Occupied rooms / double admissions are blocked by triggers.
-- ---------------------------------------------------------------------
CREATE TABLE admission (
    admission_id          INT           NOT NULL AUTO_INCREMENT,
    patient_id            INT           NOT NULL,
    room_id               INT           NOT NULL,
    doctor_id             INT           NOT NULL,
    admitted_by_staff_id  INT           NOT NULL,
    admission_date        DATE          NOT NULL,
    discharge_date        DATE          NULL,
    admission_reason      VARCHAR(255)  NOT NULL,
    admission_status      VARCHAR(15)   NOT NULL DEFAULT 'Admitted',
    CONSTRAINT pk_admission PRIMARY KEY (admission_id),
    CONSTRAINT chk_admission_status CHECK (admission_status IN ('Admitted', 'Discharged')),
    CONSTRAINT chk_admission_dates CHECK (discharge_date IS NULL OR discharge_date >= admission_date),
    CONSTRAINT chk_admission_discharge CHECK (
        (admission_status = 'Admitted' AND discharge_date IS NULL)
     OR (admission_status = 'Discharged' AND discharge_date IS NOT NULL)
    ),
    CONSTRAINT fk_admission_patient FOREIGN KEY (patient_id)
        REFERENCES patient (patient_id) ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT fk_admission_room FOREIGN KEY (room_id)
        REFERENCES room (room_id) ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT fk_admission_doctor FOREIGN KEY (doctor_id)
        REFERENCES doctor (doctor_id) ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT fk_admission_staff FOREIGN KEY (admitted_by_staff_id)
        REFERENCES staff (staff_id) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE = InnoDB;

CREATE INDEX idx_admission_status ON admission (admission_status);

-- ---------------------------------------------------------------------
-- 9. MEDICAL_RECORD   (Appointment 1 ---- 0..1 Medical_Record)
-- appointment_id is UNIQUE: one record per appointment.
-- Diagnosis and symptoms are mandatory and may not be blank.
-- ---------------------------------------------------------------------
CREATE TABLE medical_record (
    record_id        INT           NOT NULL AUTO_INCREMENT,
    appointment_id   INT           NOT NULL,
    diagnosis        VARCHAR(255)  NOT NULL,
    symptoms         VARCHAR(500)  NOT NULL,
    treatment_notes  TEXT          NULL,
    record_date      DATE          NOT NULL DEFAULT (CURRENT_DATE),
    follow_up_notes  TEXT          NULL,
    CONSTRAINT pk_medical_record PRIMARY KEY (record_id),
    CONSTRAINT uq_record_appointment UNIQUE (appointment_id),
    CONSTRAINT chk_record_diagnosis CHECK (CHAR_LENGTH(TRIM(diagnosis)) > 0),
    CONSTRAINT chk_record_symptoms CHECK (CHAR_LENGTH(TRIM(symptoms)) > 0),
    CONSTRAINT fk_record_appointment FOREIGN KEY (appointment_id)
        REFERENCES appointment (appointment_id) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE = InnoDB;

-- ---------------------------------------------------------------------
-- 10. PRESCRIPTION   (Medical_Record 1 ---- 0..* Prescription)
-- ---------------------------------------------------------------------
CREATE TABLE prescription (
    prescription_id    INT           NOT NULL AUTO_INCREMENT,
    record_id          INT           NOT NULL,
    prescription_date  DATE          NOT NULL DEFAULT (CURRENT_DATE),
    instructions       VARCHAR(500)  NULL,
    valid_until        DATE          NULL,
    status             VARCHAR(15)   NOT NULL DEFAULT 'Active',
    CONSTRAINT pk_prescription PRIMARY KEY (prescription_id),
    CONSTRAINT chk_prescription_status CHECK (status IN ('Active', 'Completed', 'Cancelled')),
    CONSTRAINT chk_prescription_validity CHECK (valid_until IS NULL OR valid_until >= prescription_date),
    CONSTRAINT fk_prescription_record FOREIGN KEY (record_id)
        REFERENCES medical_record (record_id) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE = InnoDB;

-- ---------------------------------------------------------------------
-- 11. MEDICINE
-- ---------------------------------------------------------------------
CREATE TABLE medicine (
    medicine_id    INT            NOT NULL AUTO_INCREMENT,
    medicine_name  VARCHAR(100)   NOT NULL,
    manufacturer   VARCHAR(100)   NOT NULL,
    medicine_type  VARCHAR(20)    NOT NULL,
    unit_price     DECIMAL(10,2)  NOT NULL,
    description    VARCHAR(255)   NULL,
    CONSTRAINT pk_medicine PRIMARY KEY (medicine_id),
    CONSTRAINT uq_medicine_name_maker UNIQUE (medicine_name, manufacturer),
    CONSTRAINT chk_medicine_type CHECK (medicine_type IN ('Tablet', 'Capsule', 'Syrup', 'Injection', 'Ointment', 'Drops', 'Inhaler', 'Other')),
    CONSTRAINT chk_medicine_price CHECK (unit_price >= 0)
) ENGINE = InnoDB;

-- ---------------------------------------------------------------------
-- 12. PRESCRIPTION_ITEM
-- (Prescription 1 ---- 1..* Prescription_Item, Medicine 1 ---- 0..* Prescription_Item)
-- The same medicine cannot appear twice on one prescription.
-- ---------------------------------------------------------------------
CREATE TABLE prescription_item (
    prescription_item_id  INT          NOT NULL AUTO_INCREMENT,
    prescription_id       INT          NOT NULL,
    medicine_id           INT          NOT NULL,
    dosage                VARCHAR(50)  NOT NULL,
    frequency             VARCHAR(50)  NOT NULL,
    duration              VARCHAR(50)  NOT NULL,
    quantity              INT          NOT NULL,
    CONSTRAINT pk_prescription_item PRIMARY KEY (prescription_item_id),
    CONSTRAINT uq_prescription_medicine UNIQUE (prescription_id, medicine_id),
    CONSTRAINT chk_prescription_qty CHECK (quantity BETWEEN 1 AND 1000),
    CONSTRAINT fk_pitem_prescription FOREIGN KEY (prescription_id)
        REFERENCES prescription (prescription_id) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_pitem_medicine FOREIGN KEY (medicine_id)
        REFERENCES medicine (medicine_id) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE = InnoDB;

-- ---------------------------------------------------------------------
-- 13. LAB_TEST   (catalogue of tests the laboratory offers)
-- ---------------------------------------------------------------------
CREATE TABLE lab_test (
    lab_test_id        INT            NOT NULL AUTO_INCREMENT,
    test_name          VARCHAR(100)   NOT NULL,
    description        VARCHAR(255)   NULL,
    test_price         DECIMAL(10,2)  NOT NULL,
    preparation_notes  VARCHAR(255)   NULL,
    status             VARCHAR(10)    NOT NULL DEFAULT 'Active',
    CONSTRAINT pk_lab_test PRIMARY KEY (lab_test_id),
    CONSTRAINT uq_lab_test_name UNIQUE (test_name),
    CONSTRAINT chk_lab_test_price CHECK (test_price >= 0),
    CONSTRAINT chk_lab_test_status CHECK (status IN ('Active', 'Inactive'))
) ENGINE = InnoDB;

-- ---------------------------------------------------------------------
-- 14. LAB_ORDER   (Medical_Record 1 ---- 0..* Lab_Order)
-- ---------------------------------------------------------------------
CREATE TABLE lab_order (
    lab_order_id     INT           NOT NULL AUTO_INCREMENT,
    record_id        INT           NOT NULL,
    order_date       DATE          NOT NULL DEFAULT (CURRENT_DATE),
    order_status     VARCHAR(15)   NOT NULL DEFAULT 'Pending',
    completion_date  DATE          NULL,
    remarks          VARCHAR(255)  NULL,
    CONSTRAINT pk_lab_order PRIMARY KEY (lab_order_id),
    CONSTRAINT chk_lab_order_status CHECK (order_status IN ('Pending', 'In Progress', 'Completed', 'Cancelled')),
    CONSTRAINT chk_lab_order_dates CHECK (completion_date IS NULL OR completion_date >= order_date),
    CONSTRAINT chk_lab_order_completion CHECK (order_status <> 'Completed' OR completion_date IS NOT NULL),
    CONSTRAINT fk_lab_order_record FOREIGN KEY (record_id)
        REFERENCES medical_record (record_id) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE = InnoDB;

-- ---------------------------------------------------------------------
-- 15. LAB_ORDER_ITEM
-- (Lab_Order 1 ---- 1..* Lab_Order_Item, Lab_Test 1 ---- 0..* Lab_Order_Item)
-- A completed result must have a result value and a result date.
-- ---------------------------------------------------------------------
CREATE TABLE lab_order_item (
    lab_order_item_id  INT           NOT NULL AUTO_INCREMENT,
    lab_order_id       INT           NOT NULL,
    lab_test_id        INT           NOT NULL,
    result_date        DATE          NULL,
    result_value       VARCHAR(100)  NULL,
    result_notes       VARCHAR(255)  NULL,
    item_status        VARCHAR(15)   NOT NULL DEFAULT 'Pending',
    CONSTRAINT pk_lab_order_item PRIMARY KEY (lab_order_item_id),
    CONSTRAINT uq_lab_order_test UNIQUE (lab_order_id, lab_test_id),
    CONSTRAINT chk_lab_item_status CHECK (item_status IN ('Pending', 'Completed', 'Cancelled')),
    CONSTRAINT chk_lab_item_result CHECK (item_status <> 'Completed' OR (result_value IS NOT NULL AND result_date IS NOT NULL)),
    CONSTRAINT fk_litem_order FOREIGN KEY (lab_order_id)
        REFERENCES lab_order (lab_order_id) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_litem_test FOREIGN KEY (lab_test_id)
        REFERENCES lab_test (lab_test_id) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE = InnoDB;

-- ---------------------------------------------------------------------
-- 16. BILL   (Appointment 1 ---- 0..1 Bill)
-- appointment_id is UNIQUE: one bill per appointment.
-- total_amount is kept equal to the sum of bill items by triggers.
-- net_amount must always equal total_amount - discount_amount.
-- ---------------------------------------------------------------------
CREATE TABLE bill (
    bill_id          INT            NOT NULL AUTO_INCREMENT,
    appointment_id   INT            NOT NULL,
    bill_date        DATE           NOT NULL DEFAULT (CURRENT_DATE),
    total_amount     DECIMAL(12,2)  NOT NULL DEFAULT 0.00,
    discount_amount  DECIMAL(12,2)  NOT NULL DEFAULT 0.00,
    net_amount       DECIMAL(12,2)  NOT NULL DEFAULT 0.00,
    payment_status   VARCHAR(15)    NOT NULL DEFAULT 'Unpaid',
    CONSTRAINT pk_bill PRIMARY KEY (bill_id),
    CONSTRAINT uq_bill_appointment UNIQUE (appointment_id),
    CONSTRAINT chk_bill_total CHECK (total_amount >= 0),
    CONSTRAINT chk_bill_discount CHECK (discount_amount >= 0 AND discount_amount <= total_amount),
    CONSTRAINT chk_bill_net CHECK (net_amount = total_amount - discount_amount),
    CONSTRAINT chk_bill_status CHECK (payment_status IN ('Unpaid', 'Partially Paid', 'Paid')),
    CONSTRAINT fk_bill_appointment FOREIGN KEY (appointment_id)
        REFERENCES appointment (appointment_id) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE = InnoDB;

CREATE INDEX idx_bill_status ON bill (payment_status);

-- ---------------------------------------------------------------------
-- 17. BILL_ITEM   (Bill 1 ---- 1..* Bill_Item)
-- subtotal must always equal quantity * unit_price.
-- ---------------------------------------------------------------------
CREATE TABLE bill_item (
    bill_item_id      INT            NOT NULL AUTO_INCREMENT,
    bill_id           INT            NOT NULL,
    item_description  VARCHAR(150)   NOT NULL,
    quantity          INT            NOT NULL DEFAULT 1,
    unit_price        DECIMAL(10,2)  NOT NULL,
    subtotal          DECIMAL(12,2)  NOT NULL DEFAULT 0.00,
    CONSTRAINT pk_bill_item PRIMARY KEY (bill_item_id),
    CONSTRAINT chk_bill_item_qty CHECK (quantity BETWEEN 1 AND 1000),
    CONSTRAINT chk_bill_item_price CHECK (unit_price >= 0),
    CONSTRAINT chk_bill_item_subtotal CHECK (subtotal = quantity * unit_price),
    CONSTRAINT fk_bitem_bill FOREIGN KEY (bill_id)
        REFERENCES bill (bill_id) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE = InnoDB;

-- ---------------------------------------------------------------------
-- 18. PAYMENT   (Bill 1 ---- 0..* Payment)  -> partial payments allowed
-- Non-cash payments need a transaction reference, which must be unique.
-- Overpayment is blocked by a trigger.
-- ---------------------------------------------------------------------
CREATE TABLE payment (
    payment_id             INT            NOT NULL AUTO_INCREMENT,
    bill_id                INT            NOT NULL,
    payment_date           DATE           NOT NULL DEFAULT (CURRENT_DATE),
    amount                 DECIMAL(12,2)  NOT NULL,
    payment_method         VARCHAR(20)    NOT NULL,
    transaction_reference  VARCHAR(50)    NULL,
    payment_status         VARCHAR(15)    NOT NULL DEFAULT 'Completed',
    CONSTRAINT pk_payment PRIMARY KEY (payment_id),
    CONSTRAINT uq_payment_reference UNIQUE (transaction_reference),
    CONSTRAINT chk_payment_amount CHECK (amount > 0),
    CONSTRAINT chk_payment_method CHECK (payment_method IN ('Cash', 'Card', 'Bank Transfer', 'JazzCash', 'EasyPaisa')),
    CONSTRAINT chk_payment_reference CHECK (payment_method = 'Cash' OR transaction_reference IS NOT NULL),
    CONSTRAINT chk_payment_status CHECK (payment_status IN ('Completed', 'Failed')),
    CONSTRAINT fk_payment_bill FOREIGN KEY (bill_id)
        REFERENCES bill (bill_id) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE = InnoDB;

CREATE INDEX idx_payment_date ON payment (payment_date);

-- Quick check: this should list 18 tables.
SHOW TABLES;
