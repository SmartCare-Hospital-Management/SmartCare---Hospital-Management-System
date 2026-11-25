-- =====================================================================
-- SmartCare Hospital Management System
-- File: 06_insert_sample_data.sql
-- Purpose: Realistic, interconnected sample records.
--
-- IMPORTANT: run this AFTER 05_triggers.sql. The sample data passes
-- through the triggers, so room status, bill totals and payment status
-- are calculated by the database itself (not typed in by hand).
--
-- Dates are relative to "today" (CURDATE()), so past appointments are
-- always in the past and upcoming ones are always in the future.
--
-- DEMO LOGIN ACCOUNTS (all use the password:  Password@123 )
--   admin        -> Administrator
--   reception    -> Receptionist
--   dr.ahmed     -> Doctor (Cardiology)
--   dr.fatima    -> Doctor (General Medicine)
--   nurse.nadia  -> Medical staff (Nurse)
--   lab.kashif   -> Medical staff (Lab Technician)
--   patient.ali  -> Patient
--   patient.hira -> Patient
-- These are DEMO passwords only. Change them before real use.
-- =====================================================================

USE smartcare_hospital_db;

-- ---------------------------------------------------------------------
-- DEPARTMENTS
-- ---------------------------------------------------------------------
INSERT INTO department (department_id, department_name, location, description, contact_phone, status) VALUES
(1, 'Cardiology',       'Block A - 2nd Floor', 'Heart and blood vessel care',                 '042-35761001', 'Active'),
(2, 'Neurology',        'Block A - 3rd Floor', 'Brain, spine and nervous system care',        '042-35761002', 'Active'),
(3, 'Orthopedics',      'Block B - 1st Floor', 'Bones, joints and muscles',                   '042-35761003', 'Active'),
(4, 'Pediatrics',       'Block B - 2nd Floor', 'Healthcare for infants and children',         '042-35761004', 'Active'),
(5, 'General Medicine', 'Block C - Ground Floor', 'OPD, general physicians, reception, pharmacy', '042-35761005', 'Active'),
(6, 'Emergency',        'Block C - Ground Floor', '24/7 emergency and trauma care',           '042-35761006', 'Active'),
(7, 'Pathology',        'Block D - Ground Floor', 'Laboratory and diagnostic tests',          '042-35761007', 'Active');

-- ---------------------------------------------------------------------
-- ROOMS  (all start Available; admissions below will occupy some)
-- ---------------------------------------------------------------------
INSERT INTO room (room_id, department_id, room_number, room_type, floor_number, daily_rate, room_status) VALUES
(1,  1, 'A-201', 'Private',      2,  8000.00, 'Available'),
(2,  1, 'A-202', 'ICU',          2, 15000.00, 'Available'),
(3,  2, 'A-301', 'Private',      3,  8000.00, 'Available'),
(4,  3, 'B-101', 'General',      1,  3000.00, 'Available'),
(5,  3, 'B-102', 'Semi-Private', 1,  5000.00, 'Available'),
(6,  4, 'B-201', 'General',      2,  3000.00, 'Available'),
(7,  4, 'B-202', 'Private',      2,  7000.00, 'Available'),
(8,  6, 'C-001', 'Emergency',    0,  4000.00, 'Available'),
(9,  5, 'C-002', 'General',      0,  2500.00, 'Available'),
(10, 5, 'C-003', 'General',      0,  2500.00, 'Maintenance');

-- ---------------------------------------------------------------------
-- DOCTORS
-- ---------------------------------------------------------------------
INSERT INTO doctor (doctor_id, department_id, doctor_name, specialization, phone, email, availability_status) VALUES
(1, 1, 'Dr. Ahmed Raza',    'Cardiologist',            '0300-1112233', 'ahmed.raza@smartcare.test',    'Available'),
(2, 1, 'Dr. Sana Malik',    'Interventional Cardiologist', '0301-2223344', 'sana.malik@smartcare.test', 'Available'),
(3, 2, 'Dr. Usman Tariq',   'Neurologist',             '0302-3334455', 'usman.tariq@smartcare.test',   'Available'),
(4, 3, 'Dr. Ayesha Khan',   'Orthopedic Surgeon',      '0303-4445566', 'ayesha.khan@smartcare.test',   'Available'),
(5, 4, 'Dr. Bilal Hussain', 'Pediatrician',            '0304-5556677', 'bilal.hussain@smartcare.test', 'Available'),
(6, 5, 'Dr. Fatima Noor',   'General Physician',       '0305-6667788', 'fatima.noor@smartcare.test',   'Available'),
(7, 6, 'Dr. Hamza Iqbal',   'Emergency Physician',     '0306-7778899', 'hamza.iqbal@smartcare.test',   'Available'),
(8, 2, 'Dr. Zainab Ali',    'Neurologist',             '0307-8889900', 'zainab.ali@smartcare.test',    'On Leave');

-- ---------------------------------------------------------------------
-- STAFF
-- ---------------------------------------------------------------------
INSERT INTO staff (staff_id, department_id, staff_name, designation, phone, email, hire_date, employment_status) VALUES
(1, 5, 'Imran Shah',     'Receptionist',           '0311-1000001', 'imran.shah@smartcare.test',     '2021-03-15', 'Active'),
(2, 1, 'Nadia Pervaiz',  'Nurse',                  '0311-1000002', 'nadia.pervaiz@smartcare.test',  '2020-07-01', 'Active'),
(3, 7, 'Kashif Mehmood', 'Lab Technician',         '0311-1000003', 'kashif.mehmood@smartcare.test', '2019-11-20', 'Active'),
(4, 5, 'Rabia Saleem',   'Pharmacist',             '0311-1000004', 'rabia.saleem@smartcare.test',   '2022-01-10', 'Active'),
(5, 6, 'Asad Javed',     'Nurse',                  '0311-1000005', 'asad.javed@smartcare.test',     '2023-02-05', 'Active'),
(6, 5, 'Hina Aslam',     'Receptionist',           '0311-1000006', 'hina.aslam@smartcare.test',     '2023-08-14', 'Active'),
(7, 5, 'Tariq Mahmood',  'Hospital Administrator', '0311-1000007', 'tariq.mahmood@smartcare.test',  '2018-05-01', 'Active'),
(8, 3, 'Saima Riaz',     'Nurse',                  '0311-1000008', 'saima.riaz@smartcare.test',     '2021-09-30', 'On Leave');

-- ---------------------------------------------------------------------
-- PATIENTS
-- ---------------------------------------------------------------------
INSERT INTO patient (patient_id, patient_name, date_of_birth, gender, phone, email, address, registration_date) VALUES
(1,  'Ali Hassan',     '1968-04-12', 'Male',   '0321-4567001', 'ali.hassan@example.com',   'House 12, Street 4, Johar Town, Lahore',     DATE_SUB(CURDATE(), INTERVAL 60 DAY)),
(2,  'Hira Batool',    '1995-09-23', 'Female', '0321-4567002', 'hira.batool@example.com',  'Flat 3B, Gulberg III, Lahore',               DATE_SUB(CURDATE(), INTERVAL 45 DAY)),
(3,  'Muhammad Akram', '1959-01-30', 'Male',   '0321-4567003', NULL,                       'Village Kot Lakhpat, Lahore',                DATE_SUB(CURDATE(), INTERVAL 40 DAY)),
(4,  'Areeba Fatima',  '2019-06-15', 'Female', '0321-4567004', NULL,                       'House 88, Model Town, Lahore',               DATE_SUB(CURDATE(), INTERVAL 35 DAY)),
(5,  'Saad Qureshi',   '1988-12-02', 'Male',   '0321-4567005', 'saad.q@example.com',       'Street 9, Wapda Town, Lahore',               DATE_SUB(CURDATE(), INTERVAL 30 DAY)),
(6,  'Nasreen Akhtar', '1972-03-18', 'Female', '0321-4567006', NULL,                       'House 5, Samanabad, Lahore',                 DATE_SUB(CURDATE(), INTERVAL 28 DAY)),
(7,  'Waqas Ahmed',    '2000-08-08', 'Male',   '0321-4567007', 'waqas.ahmed@example.com',  'Hostel 2, University of the Punjab, Lahore', DATE_SUB(CURDATE(), INTERVAL 10 DAY)),
(8,  'Sobia Rehman',   '1980-11-11', 'Female', '0321-4567008', 'sobia.r@example.com',      'House 21, DHA Phase 5, Lahore',              DATE_SUB(CURDATE(), INTERVAL 9 DAY)),
(9,  'Kamran Yousaf',  '1991-02-27', 'Male',   '0321-4567009', NULL,                       'Street 14, Shadman, Lahore',                 DATE_SUB(CURDATE(), INTERVAL 8 DAY)),
(10, 'Rukhsana Bibi',  '1955-07-04', 'Female', '0321-4567010', NULL,                       'House 7, Ichhra, Lahore',                    DATE_SUB(CURDATE(), INTERVAL 7 DAY)),
(11, 'Faisal Mehmood', '1985-05-19', 'Male',   '0321-4567011', 'faisal.m@example.com',     'Block C, Faisal Town, Lahore',               DATE_SUB(CURDATE(), INTERVAL 5 DAY)),
(12, 'Zoya Imran',     '2017-10-01', 'Female', '0321-4567012', NULL,                       'House 3, Cantt, Lahore',                     DATE_SUB(CURDATE(), INTERVAL 3 DAY));

-- ---------------------------------------------------------------------
-- USER ACCOUNTS   (password for every demo account: Password@123)
-- The hash below is a bcrypt hash of "Password@123".
-- ---------------------------------------------------------------------
INSERT INTO user_account (user_id, username, password_hash, role, account_status, patient_id, doctor_id, staff_id) VALUES
(1, 'admin',        '$2a$10$./nb/4XPEgPpdup9WaxSqetOByj57tlxg9yNOQGTQnhXBnXKKHmOK', 'admin',        'Active', NULL, NULL, 7),
(2, 'reception',    '$2a$10$./nb/4XPEgPpdup9WaxSqetOByj57tlxg9yNOQGTQnhXBnXKKHmOK', 'receptionist', 'Active', NULL, NULL, 1),
(3, 'dr.ahmed',     '$2a$10$./nb/4XPEgPpdup9WaxSqetOByj57tlxg9yNOQGTQnhXBnXKKHmOK', 'doctor',       'Active', NULL, 1,    NULL),
(4, 'dr.fatima',    '$2a$10$./nb/4XPEgPpdup9WaxSqetOByj57tlxg9yNOQGTQnhXBnXKKHmOK', 'doctor',       'Active', NULL, 6,    NULL),
(5, 'nurse.nadia',  '$2a$10$./nb/4XPEgPpdup9WaxSqetOByj57tlxg9yNOQGTQnhXBnXKKHmOK', 'staff',        'Active', NULL, NULL, 2),
(6, 'lab.kashif',   '$2a$10$./nb/4XPEgPpdup9WaxSqetOByj57tlxg9yNOQGTQnhXBnXKKHmOK', 'staff',        'Active', NULL, NULL, 3),
(7, 'patient.ali',  '$2a$10$./nb/4XPEgPpdup9WaxSqetOByj57tlxg9yNOQGTQnhXBnXKKHmOK', 'patient',      'Active', 1,    NULL, NULL),
(8, 'patient.hira', '$2a$10$./nb/4XPEgPpdup9WaxSqetOByj57tlxg9yNOQGTQnhXBnXKKHmOK', 'patient',      'Active', 2,    NULL, NULL);

-- ---------------------------------------------------------------------
-- APPOINTMENTS  (past = Completed / No-Show / Cancelled, future = Scheduled)
-- ---------------------------------------------------------------------
INSERT INTO appointment (appointment_id, patient_id, doctor_id, appointment_date, appointment_time, status, reason) VALUES
(1,  1,  1, DATE_SUB(CURDATE(), INTERVAL 30 DAY), '10:00:00', 'Completed', 'Chest pain on exertion'),
(2,  2,  6, DATE_SUB(CURDATE(), INTERVAL 25 DAY), '11:00:00', 'Completed', 'Fever and cough'),
(3,  3,  4, DATE_SUB(CURDATE(), INTERVAL 20 DAY), '09:30:00', 'Completed', 'Right knee pain'),
(4,  4,  5, DATE_SUB(CURDATE(), INTERVAL 15 DAY), '12:00:00', 'Completed', 'High fever in child'),
(5,  5,  3, DATE_SUB(CURDATE(), INTERVAL 12 DAY), '14:00:00', 'Completed', 'Severe recurring headaches'),
(6,  6,  6, DATE_SUB(CURDATE(), INTERVAL 10 DAY), '10:30:00', 'Completed', 'Diabetes follow-up'),
(7,  1,  1, DATE_SUB(CURDATE(), INTERVAL 5 DAY),  '10:00:00', 'Completed', 'Follow-up after angina treatment'),
(8,  7,  7, DATE_SUB(CURDATE(), INTERVAL 3 DAY),  '16:00:00', 'Completed', 'Motorbike accident - arm injury'),
(9,  8,  2, DATE_SUB(CURDATE(), INTERVAL 2 DAY),  '11:30:00', 'No-Show',   'Blood pressure check'),
(10, 9,  6, DATE_SUB(CURDATE(), INTERVAL 1 DAY),  '09:00:00', 'Cancelled', 'General checkup'),
(11, 2,  6, DATE_ADD(CURDATE(), INTERVAL 1 DAY),  '10:00:00', 'Scheduled', 'Follow-up visit'),
(12, 10, 1, DATE_ADD(CURDATE(), INTERVAL 2 DAY),  '11:00:00', 'Scheduled', 'Palpitations'),
(13, 11, 4, DATE_ADD(CURDATE(), INTERVAL 3 DAY),  '12:30:00', 'Scheduled', 'Lower back pain'),
(14, 12, 5, DATE_ADD(CURDATE(), INTERVAL 4 DAY),  '15:00:00', 'Scheduled', 'Child growth review'),
(15, 3,  4, DATE_ADD(CURDATE(), INTERVAL 7 DAY),  '09:30:00', 'Scheduled', 'Knee treatment review');

-- ---------------------------------------------------------------------
-- ADMISSIONS
-- Two past admissions are discharged with the stored procedure, two
-- patients are still in hospital (their rooms become Occupied).
-- ---------------------------------------------------------------------
INSERT INTO admission (admission_id, patient_id, room_id, doctor_id, admitted_by_staff_id, admission_date, discharge_date, admission_reason, admission_status) VALUES
(1, 1, 2, 1, 2, DATE_SUB(CURDATE(), INTERVAL 30 DAY), NULL, 'Unstable angina - cardiac monitoring', 'Admitted');
CALL sp_discharge_patient(1, DATE_SUB(CURDATE(), INTERVAL 27 DAY));

INSERT INTO admission (admission_id, patient_id, room_id, doctor_id, admitted_by_staff_id, admission_date, discharge_date, admission_reason, admission_status) VALUES
(2, 3, 5, 4, 2, DATE_SUB(CURDATE(), INTERVAL 20 DAY), NULL, 'Knee joint injection and physiotherapy', 'Admitted');
CALL sp_discharge_patient(2, DATE_SUB(CURDATE(), INTERVAL 17 DAY));

INSERT INTO admission (admission_id, patient_id, room_id, doctor_id, admitted_by_staff_id, admission_date, discharge_date, admission_reason, admission_status) VALUES
(3, 7,  8, 7, 5, DATE_SUB(CURDATE(), INTERVAL 3 DAY), NULL, 'Observation after road accident', 'Admitted'),
(4, 10, 1, 1, 2, DATE_SUB(CURDATE(), INTERVAL 1 DAY), NULL, 'Cardiac monitoring for palpitations', 'Admitted');

-- ---------------------------------------------------------------------
-- MEDICAL RECORDS  (one per completed appointment)
-- ---------------------------------------------------------------------
INSERT INTO medical_record (record_id, appointment_id, diagnosis, symptoms, treatment_notes, record_date, follow_up_notes) VALUES
(1, 1, 'Stable angina',                       'Chest pain on walking, shortness of breath',  'Started on aspirin and statin. ECG and lipid profile ordered.', DATE_SUB(CURDATE(), INTERVAL 30 DAY), 'Review after 3-4 weeks'),
(2, 2, 'Upper respiratory tract infection',   'Fever 101F, dry cough, sore throat',           'Antibiotic course and cough syrup.',                           DATE_SUB(CURDATE(), INTERVAL 25 DAY), 'Return if fever persists more than 3 days'),
(3, 3, 'Osteoarthritis of right knee',        'Knee pain while climbing stairs, swelling',    'Pain killers, topical gel, physiotherapy advised.',            DATE_SUB(CURDATE(), INTERVAL 20 DAY), 'Review in 4 weeks'),
(4, 4, 'Viral fever',                         'High fever, loss of appetite',                 'Paracetamol syrup, fluids and rest.',                          DATE_SUB(CURDATE(), INTERVAL 15 DAY), NULL),
(5, 5, 'Migraine without aura',               'One-sided throbbing headache, nausea',         'Triptan at onset of headache. MRI brain to rule out other causes.', DATE_SUB(CURDATE(), INTERVAL 12 DAY), 'Keep a headache diary'),
(6, 6, 'Type 2 diabetes mellitus',            'Increased thirst, frequent urination',         'Metformin continued. HbA1c ordered.',                          DATE_SUB(CURDATE(), INTERVAL 10 DAY), 'Diet control, review in 3 months'),
(7, 7, 'Stable angina - improving',           'Occasional mild chest discomfort',             'Continue medicines, add omeprazole.',                          DATE_SUB(CURDATE(), INTERVAL 5 DAY),  'Repeat ECG and lipid profile'),
(8, 8, 'Forearm laceration with wrist sprain','Bleeding cut on left forearm, wrist swelling', 'Wound stitched and dressed, wrist bandage.',                   DATE_SUB(CURDATE(), INTERVAL 3 DAY),  'Stitch removal after 7 days');

-- ---------------------------------------------------------------------
-- MEDICINES
-- ---------------------------------------------------------------------
INSERT INTO medicine (medicine_id, medicine_name, manufacturer, medicine_type, unit_price, description) VALUES
(1,  'Paracetamol 500mg',      'GSK Pakistan', 'Tablet',    3.50, 'Pain and fever relief'),
(2,  'Amoxicillin 500mg',      'Getz Pharma',  'Capsule',  18.00, 'Antibiotic'),
(3,  'Ibuprofen 400mg',        'Abbott',       'Tablet',    6.00, 'Anti-inflammatory pain killer'),
(4,  'Aspirin 75mg',           'Highnoon',     'Tablet',    2.50, 'Blood thinner for heart patients'),
(5,  'Atorvastatin 20mg',      'Getz Pharma',  'Tablet',   25.00, 'Lowers cholesterol'),
(6,  'Metformin 500mg',        'Searle',       'Tablet',    8.00, 'Controls blood sugar'),
(7,  'Omeprazole 20mg',        'Getz Pharma',  'Capsule',  12.00, 'Reduces stomach acid'),
(8,  'Dextromethorphan Syrup', 'Searle',       'Syrup',   180.00, 'Cough suppressant, 120ml bottle'),
(9,  'Sumatriptan 50mg',       'Sami Pharma',  'Tablet',   55.00, 'Migraine relief'),
(10, 'Diclofenac Gel',         'Novartis',     'Ointment',320.00, 'Topical pain relief, 50g tube'),
(11, 'Salbutamol Inhaler',     'GSK Pakistan', 'Inhaler', 450.00, 'Relieves asthma symptoms'),
(12, 'Ceftriaxone 1g',         'Sami Pharma',  'Injection',350.00, 'Injectable antibiotic');

-- ---------------------------------------------------------------------
-- PRESCRIPTIONS + ITEMS
-- ---------------------------------------------------------------------
INSERT INTO prescription (prescription_id, record_id, prescription_date, instructions, valid_until, status) VALUES
(1, 1, DATE_SUB(CURDATE(), INTERVAL 30 DAY), 'Take after meals. Avoid heavy exercise.',      DATE_SUB(CURDATE(), INTERVAL 1 DAY), 'Completed'),
(2, 2, DATE_SUB(CURDATE(), INTERVAL 25 DAY), 'Complete the full antibiotic course.',         DATE_SUB(CURDATE(), INTERVAL 18 DAY), 'Completed'),
(3, 3, DATE_SUB(CURDATE(), INTERVAL 20 DAY), 'Apply gel twice daily. Take tablets with food.', DATE_SUB(CURDATE(), INTERVAL 6 DAY), 'Completed'),
(4, 5, DATE_SUB(CURDATE(), INTERVAL 12 DAY), 'Take one tablet at the start of a headache.',  DATE_ADD(CURDATE(), INTERVAL 18 DAY), 'Active'),
(5, 6, DATE_SUB(CURDATE(), INTERVAL 10 DAY), 'Take with breakfast and dinner.',              DATE_ADD(CURDATE(), INTERVAL 80 DAY), 'Active'),
(6, 7, DATE_SUB(CURDATE(), INTERVAL 5 DAY),  'Continue heart medicines daily.',              DATE_ADD(CURDATE(), INTERVAL 25 DAY), 'Active');

INSERT INTO prescription_item (prescription_id, medicine_id, dosage, frequency, duration, quantity) VALUES
(1, 4,  '1 tablet', 'Once daily',        '30 days', 30),
(1, 5,  '1 tablet', 'At night',          '30 days', 30),
(2, 2,  '1 capsule','Three times a day', '5 days',  15),
(2, 8,  '10 ml',    'Three times a day', '7 days',   1),
(2, 1,  '1 tablet', 'When needed',       '5 days',  10),
(3, 3,  '1 tablet', 'Twice a day',       '10 days', 20),
(3, 10, 'Thin layer','Twice a day',      '14 days',  1),
(4, 9,  '1 tablet', 'At onset of pain',  '30 days',  6),
(5, 6,  '1 tablet', 'Twice a day',       '90 days',180),
(6, 4,  '1 tablet', 'Once daily',        '30 days', 30),
(6, 5,  '1 tablet', 'At night',          '30 days', 30),
(6, 7,  '1 capsule','Before breakfast',  '30 days', 30);

-- ---------------------------------------------------------------------
-- LAB TESTS (catalogue)
-- ---------------------------------------------------------------------
INSERT INTO lab_test (lab_test_id, test_name, description, test_price, preparation_notes, status) VALUES
(1, 'Complete Blood Count (CBC)', 'Measures blood cells and haemoglobin', 1200.00, 'No preparation needed',            'Active'),
(2, 'Lipid Profile',              'Cholesterol and triglycerides',        2500.00, 'Fast for 10-12 hours',             'Active'),
(3, 'Fasting Blood Sugar',        'Glucose level after fasting',           400.00, 'Fast for 8 hours',                 'Active'),
(4, 'HbA1c',                      'Average blood sugar of 3 months',      1800.00, 'No preparation needed',            'Active'),
(5, 'X-Ray Knee',                 'X-ray image of the knee joint',        1500.00, 'Remove metal objects',             'Active'),
(6, 'ECG',                        'Electrical activity of the heart',     1000.00, 'Rest for 5 minutes before test',   'Active'),
(7, 'MRI Brain',                  'Detailed brain imaging',              18000.00, 'Remove all metal; inform about implants', 'Active'),
(8, 'Urine Complete Examination', 'Routine urine analysis',                600.00, 'Morning sample preferred',         'Active'),
(9, 'Vitamin D Test',             'Serum 25-OH Vitamin D level',          3500.00, 'No preparation needed',            'Inactive');

-- ---------------------------------------------------------------------
-- LAB ORDERS + ITEMS
-- Orders are created as Pending; entering the results (UPDATE below)
-- makes the trigger complete the order automatically.
-- ---------------------------------------------------------------------
INSERT INTO lab_order (lab_order_id, record_id, order_date, order_status, completion_date, remarks) VALUES
(1, 1, DATE_SUB(CURDATE(), INTERVAL 30 DAY), 'Pending', NULL, 'Cardiac work-up'),
(2, 2, DATE_SUB(CURDATE(), INTERVAL 25 DAY), 'Pending', NULL, 'Check for bacterial infection'),
(3, 3, DATE_SUB(CURDATE(), INTERVAL 20 DAY), 'Pending', NULL, 'Knee imaging'),
(4, 5, DATE_SUB(CURDATE(), INTERVAL 12 DAY), 'Pending', NULL, 'Rule out structural cause of headache'),
(5, 6, DATE_SUB(CURDATE(), INTERVAL 10 DAY), 'Pending', NULL, 'Diabetes monitoring'),
(6, 7, DATE_SUB(CURDATE(), INTERVAL 5 DAY),  'Pending', NULL, 'Follow-up cardiac tests');

INSERT INTO lab_order_item (lab_order_item_id, lab_order_id, lab_test_id, item_status) VALUES
(1, 1, 6, 'Pending'), (2, 1, 2, 'Pending'),
(3, 2, 1, 'Pending'),
(4, 3, 5, 'Pending'),
(5, 4, 7, 'Pending'),
(6, 5, 3, 'Pending'), (7, 5, 4, 'Pending'),
(8, 6, 6, 'Pending'), (9, 6, 2, 'Pending');

UPDATE lab_order_item SET item_status = 'Completed', result_value = 'Mild ST depression',          result_date = DATE_SUB(CURDATE(), INTERVAL 30 DAY), result_notes = 'Consistent with angina' WHERE lab_order_item_id = 1;
UPDATE lab_order_item SET item_status = 'Completed', result_value = 'LDL 172 mg/dL',               result_date = DATE_SUB(CURDATE(), INTERVAL 29 DAY), result_notes = 'High LDL cholesterol'   WHERE lab_order_item_id = 2;
UPDATE lab_order_item SET item_status = 'Completed', result_value = 'WBC 13,200 /uL',              result_date = DATE_SUB(CURDATE(), INTERVAL 25 DAY), result_notes = 'Raised white cells'     WHERE lab_order_item_id = 3;
UPDATE lab_order_item SET item_status = 'Completed', result_value = 'Joint space narrowing',       result_date = DATE_SUB(CURDATE(), INTERVAL 20 DAY), result_notes = 'Grade 2 osteoarthritis' WHERE lab_order_item_id = 4;
UPDATE lab_order_item SET item_status = 'Completed', result_value = 'Normal study',                result_date = DATE_SUB(CURDATE(), INTERVAL 10 DAY), result_notes = 'No abnormality found'   WHERE lab_order_item_id = 5;
UPDATE lab_order_item SET item_status = 'Completed', result_value = '142 mg/dL',                   result_date = DATE_SUB(CURDATE(), INTERVAL 10 DAY), result_notes = 'Above normal'           WHERE lab_order_item_id = 6;
UPDATE lab_order_item SET item_status = 'Completed', result_value = '7.4 %',                       result_date = DATE_SUB(CURDATE(), INTERVAL 9 DAY),  result_notes = 'Needs better control'   WHERE lab_order_item_id = 7;
-- Lab order 6 is left Pending on purpose (results not ready yet).

-- ---------------------------------------------------------------------
-- BILLS + BILL ITEMS
-- Bills are inserted with total 0; inserting items makes the trigger
-- recalculate total_amount and net_amount automatically.
-- ---------------------------------------------------------------------
INSERT INTO bill (bill_id, appointment_id, bill_date) VALUES
(1, 1, DATE_SUB(CURDATE(), INTERVAL 30 DAY)),
(2, 2, DATE_SUB(CURDATE(), INTERVAL 25 DAY)),
(3, 3, DATE_SUB(CURDATE(), INTERVAL 20 DAY)),
(4, 4, DATE_SUB(CURDATE(), INTERVAL 15 DAY)),
(5, 5, DATE_SUB(CURDATE(), INTERVAL 12 DAY)),
(6, 6, DATE_SUB(CURDATE(), INTERVAL 10 DAY)),
(7, 8, DATE_SUB(CURDATE(), INTERVAL 3 DAY));

INSERT INTO bill_item (bill_id, item_description, quantity, unit_price) VALUES
(1, 'Cardiology consultation',          1,  3000.00),
(1, 'ECG',                              1,  1000.00),
(1, 'Lipid Profile',                    1,  2500.00),
(2, 'General physician consultation',   1,  1500.00),
(2, 'Complete Blood Count (CBC)',       1,  1200.00),
(2, 'Pharmacy - cough syrup',           1,   450.00),
(3, 'Orthopedic consultation',          1,  2500.00),
(3, 'X-Ray Knee',                       1,  1500.00),
(4, 'Pediatric consultation',           1,  1500.00),
(5, 'Neurology consultation',           1,  3000.00),
(5, 'MRI Brain',                        1, 18000.00),
(6, 'General physician consultation',   1,  1500.00),
(6, 'Fasting Blood Sugar',              1,   400.00),
(6, 'HbA1c',                            1,  1800.00),
(7, 'Emergency consultation',           1,  2000.00),
(7, 'Wound stitching and dressing',     1,   800.00);

-- Discounts (net_amount is recalculated by the trigger)
UPDATE bill SET discount_amount = 150.00  WHERE bill_id = 2;
UPDATE bill SET discount_amount = 1000.00 WHERE bill_id = 5;

-- ---------------------------------------------------------------------
-- PAYMENTS  (bill payment_status is updated by the trigger)
--   Bill 1: Paid in full      Bill 2: Paid in full
--   Bill 3: Partially paid    Bill 4: Unpaid
--   Bill 5: Partially paid (two instalments)
--   Bill 6: Paid in full      Bill 7: Unpaid
-- ---------------------------------------------------------------------
INSERT INTO payment (bill_id, payment_date, amount, payment_method, transaction_reference, payment_status) VALUES
(1, DATE_SUB(CURDATE(), INTERVAL 30 DAY),  6500.00, 'Cash',          NULL,              'Completed'),
(2, DATE_SUB(CURDATE(), INTERVAL 25 DAY),  3000.00, 'Card',          'CARD-2025-00871', 'Completed'),
(3, DATE_SUB(CURDATE(), INTERVAL 20 DAY),  2000.00, 'Cash',          NULL,              'Completed'),
(5, DATE_SUB(CURDATE(), INTERVAL 12 DAY), 10000.00, 'Bank Transfer', 'IBFT-778812',     'Completed'),
(5, DATE_SUB(CURDATE(), INTERVAL 6 DAY),   5000.00, 'JazzCash',      'JC-55120943',     'Completed'),
(6, DATE_SUB(CURDATE(), INTERVAL 10 DAY),  3700.00, 'EasyPaisa',     'EP-90311277',     'Completed');

-- Quick summary of what was inserted
SELECT 'department' AS table_name, COUNT(*) AS total_rows FROM department
UNION ALL SELECT 'room', COUNT(*) FROM room
UNION ALL SELECT 'doctor', COUNT(*) FROM doctor
UNION ALL SELECT 'staff', COUNT(*) FROM staff
UNION ALL SELECT 'patient', COUNT(*) FROM patient
UNION ALL SELECT 'user_account', COUNT(*) FROM user_account
UNION ALL SELECT 'appointment', COUNT(*) FROM appointment
UNION ALL SELECT 'admission', COUNT(*) FROM admission
UNION ALL SELECT 'medical_record', COUNT(*) FROM medical_record
UNION ALL SELECT 'prescription', COUNT(*) FROM prescription
UNION ALL SELECT 'prescription_item', COUNT(*) FROM prescription_item
UNION ALL SELECT 'medicine', COUNT(*) FROM medicine
UNION ALL SELECT 'lab_test', COUNT(*) FROM lab_test
UNION ALL SELECT 'lab_order', COUNT(*) FROM lab_order
UNION ALL SELECT 'lab_order_item', COUNT(*) FROM lab_order_item
UNION ALL SELECT 'bill', COUNT(*) FROM bill
UNION ALL SELECT 'bill_item', COUNT(*) FROM bill_item
UNION ALL SELECT 'payment', COUNT(*) FROM payment;
