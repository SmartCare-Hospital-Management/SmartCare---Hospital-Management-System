-- =====================================================================
-- SmartCare Hospital Management System
-- File: 03_views.sql
-- Purpose: Views (saved SELECT queries) that join related tables.
-- The backend API reads most lists from these views, so the user sees
-- names (patient, doctor, room) instead of only ID numbers.
-- =====================================================================

USE smartcare_hospital_db;

-- 1. Appointment with patient, doctor and department names
CREATE OR REPLACE VIEW vw_appointment_details AS
SELECT a.appointment_id,
       a.patient_id,
       p.patient_name,
       p.phone            AS patient_phone,
       a.doctor_id,
       d.doctor_name,
       d.specialization,
       dep.department_name,
       a.appointment_date,
       a.appointment_time,
       a.status,
       a.reason,
       mr.record_id,
       b.bill_id
FROM appointment a
JOIN patient p      ON p.patient_id = a.patient_id
JOIN doctor d       ON d.doctor_id = a.doctor_id
JOIN department dep ON dep.department_id = d.department_id
LEFT JOIN medical_record mr ON mr.appointment_id = a.appointment_id
LEFT JOIN bill b            ON b.appointment_id = a.appointment_id;

-- 2. Every admission with names, room and stay length
CREATE OR REPLACE VIEW vw_admission_details AS
SELECT ad.admission_id,
       ad.patient_id,
       p.patient_name,
       ad.room_id,
       r.room_number,
       r.room_type,
       r.daily_rate,
       ad.doctor_id,
       d.doctor_name,
       ad.admitted_by_staff_id,
       s.staff_name       AS admitted_by_staff_name,
       ad.admission_date,
       ad.discharge_date,
       ad.admission_reason,
       ad.admission_status,
       GREATEST(DATEDIFF(COALESCE(ad.discharge_date, CURDATE()), ad.admission_date), 1) AS days_stayed,
       GREATEST(DATEDIFF(COALESCE(ad.discharge_date, CURDATE()), ad.admission_date), 1) * r.daily_rate AS room_charges
FROM admission ad
JOIN patient p ON p.patient_id = ad.patient_id
JOIN room r    ON r.room_id = ad.room_id
JOIN doctor d  ON d.doctor_id = ad.doctor_id
JOIN staff s   ON s.staff_id = ad.admitted_by_staff_id;

-- 3. Only patients who are currently in the hospital
CREATE OR REPLACE VIEW vw_current_admissions AS
SELECT *
FROM vw_admission_details
WHERE admission_status = 'Admitted';

-- 4. Medical records with patient and doctor
CREATE OR REPLACE VIEW vw_medical_record_details AS
SELECT mr.record_id,
       mr.appointment_id,
       a.patient_id,
       p.patient_name,
       a.doctor_id,
       d.doctor_name,
       a.appointment_date,
       mr.diagnosis,
       mr.symptoms,
       mr.treatment_notes,
       mr.record_date,
       mr.follow_up_notes
FROM medical_record mr
JOIN appointment a ON a.appointment_id = mr.appointment_id
JOIN patient p     ON p.patient_id = a.patient_id
JOIN doctor d      ON d.doctor_id = a.doctor_id;

-- 5. Prescriptions with patient, doctor and number of medicines
CREATE OR REPLACE VIEW vw_prescription_details AS
SELECT pr.prescription_id,
       pr.record_id,
       mrd.patient_id,
       mrd.patient_name,
       mrd.doctor_id,
       mrd.doctor_name,
       mrd.diagnosis,
       pr.prescription_date,
       pr.instructions,
       pr.valid_until,
       pr.status,
       (SELECT COUNT(*) FROM prescription_item pi WHERE pi.prescription_id = pr.prescription_id) AS item_count
FROM prescription pr
JOIN vw_medical_record_details mrd ON mrd.record_id = pr.record_id;

-- 6. Lab orders with patient, doctor and progress
CREATE OR REPLACE VIEW vw_lab_order_details AS
SELECT lo.lab_order_id,
       lo.record_id,
       mrd.patient_id,
       mrd.patient_name,
       mrd.doctor_id,
       mrd.doctor_name,
       lo.order_date,
       lo.order_status,
       lo.completion_date,
       lo.remarks,
       (SELECT COUNT(*) FROM lab_order_item li WHERE li.lab_order_id = lo.lab_order_id) AS test_count,
       (SELECT COUNT(*) FROM lab_order_item li WHERE li.lab_order_id = lo.lab_order_id
                                              AND li.item_status = 'Completed')      AS completed_count
FROM lab_order lo
JOIN vw_medical_record_details mrd ON mrd.record_id = lo.record_id;

-- 7. Individual lab test results
CREATE OR REPLACE VIEW vw_lab_results AS
SELECT li.lab_order_item_id,
       li.lab_order_id,
       lod.patient_id,
       lod.patient_name,
       lt.lab_test_id,
       lt.test_name,
       lt.test_price,
       li.item_status,
       li.result_value,
       li.result_date,
       li.result_notes
FROM lab_order_item li
JOIN lab_test lt              ON lt.lab_test_id = li.lab_test_id
JOIN vw_lab_order_details lod ON lod.lab_order_id = li.lab_order_id;

-- 8. Bills with amount paid and remaining balance
CREATE OR REPLACE VIEW vw_bill_summary AS
SELECT b.bill_id,
       b.appointment_id,
       a.patient_id,
       p.patient_name,
       d.doctor_name,
       a.appointment_date,
       b.bill_date,
       b.total_amount,
       b.discount_amount,
       b.net_amount,
       COALESCE(pay.paid_amount, 0)                AS paid_amount,
       b.net_amount - COALESCE(pay.paid_amount, 0) AS balance_due,
       b.payment_status
FROM bill b
JOIN appointment a ON a.appointment_id = b.appointment_id
JOIN patient p     ON p.patient_id = a.patient_id
JOIN doctor d      ON d.doctor_id = a.doctor_id
LEFT JOIN (SELECT bill_id, SUM(amount) AS paid_amount
           FROM payment
           WHERE payment_status = 'Completed'
           GROUP BY bill_id) pay ON pay.bill_id = b.bill_id;

-- 9. Payments with patient name
CREATE OR REPLACE VIEW vw_payment_details AS
SELECT pm.payment_id,
       pm.bill_id,
       bs.patient_id,
       bs.patient_name,
       pm.payment_date,
       pm.amount,
       pm.payment_method,
       pm.transaction_reference,
       pm.payment_status,
       bs.net_amount  AS bill_net_amount,
       bs.balance_due AS bill_balance_due
FROM payment pm
JOIN vw_bill_summary bs ON bs.bill_id = pm.bill_id;

SHOW FULL TABLES WHERE Table_type = 'VIEW';
