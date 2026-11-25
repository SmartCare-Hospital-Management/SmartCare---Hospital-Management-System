# Data Dictionary — SmartCare Hospital Management System

Database: `smartcare_hospital_db` · Engine: InnoDB · Character set: utf8mb4 (`utf8mb4_0900_ai_ci`)
Source: `database/02_create_tables.sql`

Key column: **PK** = primary key, **FK** = foreign key, **UK** = unique key. "AI" = AUTO_INCREMENT.

---

## 1. department

| Column | Data type | Null | Key | Default | Constraint / Rule | Description |
|---|---|---|---|---|---|---|
| department_id | INT | No | PK | AI | | Department number |
| department_name | VARCHAR(100) | No | UK | | `uq_department_name` | Name of the department |
| location | VARCHAR(100) | Yes | | NULL | | Block / floor |
| description | VARCHAR(255) | Yes | | NULL | | Short description |
| contact_phone | VARCHAR(20) | Yes | | NULL | | Department phone |
| status | VARCHAR(10) | No | | 'Active' | `chk_department_status`: Active, Inactive | Whether the department is in use |

## 2. room

| Column | Data type | Null | Key | Default | Constraint / Rule | Description |
|---|---|---|---|---|---|---|
| room_id | INT | No | PK | AI | | Room number (internal) |
| department_id | INT | No | FK | | → department; RESTRICT | Owning department |
| room_number | VARCHAR(10) | No | UK | | `uq_room_number` | Room label, e.g. A-201 |
| room_type | VARCHAR(20) | No | | | `chk_room_type`: General, Semi-Private, Private, ICU, Emergency | Type of room |
| floor_number | INT | No | | 0 | `chk_room_floor`: 0–50 | Floor |
| daily_rate | DECIMAL(10,2) | No | | 0.00 | `chk_room_rate`: ≥ 0 | Charge per day (Rs.) |
| room_status | VARCHAR(15) | No | | 'Available' | `chk_room_status`: Available, Occupied, Maintenance. Occupied/Available set by admission triggers | Current state |

## 3. doctor

| Column | Data type | Null | Key | Default | Constraint / Rule | Description |
|---|---|---|---|---|---|---|
| doctor_id | INT | No | PK | AI | | Doctor number |
| department_id | INT | No | FK | | → department; RESTRICT | Department |
| doctor_name | VARCHAR(100) | No | | | index `idx_doctor_name` | Full name |
| specialization | VARCHAR(100) | No | | | | e.g. Cardiologist |
| phone | VARCHAR(20) | No | | | | Contact number |
| email | VARCHAR(100) | Yes | UK | NULL | `uq_doctor_email` | Email |
| availability_status | VARCHAR(15) | No | | 'Available' | `chk_doctor_availability`: Available, On Leave, Unavailable. Only Available doctors can get new Scheduled appointments (trigger) | Availability |

## 4. staff

| Column | Data type | Null | Key | Default | Constraint / Rule | Description |
|---|---|---|---|---|---|---|
| staff_id | INT | No | PK | AI | | Staff number |
| department_id | INT | No | FK | | → department; RESTRICT | Department |
| staff_name | VARCHAR(100) | No | | | index `idx_staff_name` | Full name |
| designation | VARCHAR(50) | No | | | | Nurse, Receptionist, Lab Technician … |
| phone | VARCHAR(20) | No | | | | Contact number |
| email | VARCHAR(100) | Yes | UK | NULL | `uq_staff_email` | Email |
| hire_date | DATE | No | | | Backend: not in the future | Joining date |
| employment_status | VARCHAR(15) | No | | 'Active' | `chk_staff_status`: Active, On Leave, Resigned. Only Active staff can admit patients (trigger) | Employment state |

## 5. patient

| Column | Data type | Null | Key | Default | Constraint / Rule | Description |
|---|---|---|---|---|---|---|
| patient_id | INT | No | PK | AI | | Patient number |
| patient_name | VARCHAR(100) | No | UK (part) | | `uq_patient_identity` (name + DOB + phone); index `idx_patient_name` | Full name |
| date_of_birth | DATE | No | UK (part) | | `chk_patient_dob`: ≤ registration_date | Birth date |
| gender | VARCHAR(10) | No | | | `chk_patient_gender`: Male, Female, Other | Gender |
| phone | VARCHAR(20) | No | UK (part) | | index `idx_patient_phone` | Contact number |
| email | VARCHAR(100) | Yes | | NULL | | Email (family members may share) |
| address | VARCHAR(255) | Yes | | NULL | | Home address |
| registration_date | DATE | No | | CURRENT_DATE | | Date registered |

## 6. user_account

| Column | Data type | Null | Key | Default | Constraint / Rule | Description |
|---|---|---|---|---|---|---|
| user_id | INT | No | PK | AI | | Account number |
| username | VARCHAR(50) | No | UK | | `uq_username` | Login name |
| password_hash | VARCHAR(255) | No | | | bcrypt hash (never plain text) | Hashed password |
| role | VARCHAR(15) | No | | | `chk_user_role`: admin, receptionist, doctor, staff, patient | Access role |
| account_status | VARCHAR(10) | No | | 'Active' | `chk_user_status`: Active, Inactive | Inactive accounts cannot log in |
| created_at | DATETIME | No | | CURRENT_TIMESTAMP | | Creation time |
| patient_id | INT | Yes | FK, UK | NULL | → patient; RESTRICT | Linked patient (role patient) |
| doctor_id | INT | Yes | FK, UK | NULL | → doctor; RESTRICT | Linked doctor (role doctor) |
| staff_id | INT | Yes | FK, UK | NULL | → staff; RESTRICT | Linked staff (receptionist/staff, optional for admin) |

Table rule `chk_user_link`: the link must match the role (patient → patient_id only; doctor → doctor_id only; receptionist/staff → staff_id only; admin → no patient/doctor link).

## 7. appointment

| Column | Data type | Null | Key | Default | Constraint / Rule | Description |
|---|---|---|---|---|---|---|
| appointment_id | INT | No | PK | AI | | Appointment number |
| patient_id | INT | No | FK | | → patient; RESTRICT | Patient |
| doctor_id | INT | No | FK | | → doctor; RESTRICT | Doctor |
| appointment_date | DATE | No | | | Trigger: Scheduled appointments cannot be in the past; future ones cannot be Completed/No-Show | Visit date |
| appointment_time | TIME | No | | | `chk_appointment_time`: 08:00–20:00. Trigger: no double booking of doctor or patient (Cancelled ignored) | Visit time |
| status | VARCHAR(15) | No | | 'Scheduled' | `chk_appointment_status`: Scheduled, Completed, Cancelled, No-Show | Status |
| reason | VARCHAR(255) | Yes | | NULL | | Reason for visit |

## 8. admission

| Column | Data type | Null | Key | Default | Constraint / Rule | Description |
|---|---|---|---|---|---|---|
| admission_id | INT | No | PK | AI | | Admission number |
| patient_id | INT | No | FK | | → patient; trigger: patient not already admitted; cannot be changed | Patient |
| room_id | INT | No | FK | | → room; trigger: room must be Available; cannot be changed | Room |
| doctor_id | INT | No | FK | | → doctor | Responsible doctor |
| admitted_by_staff_id | INT | No | FK | | → staff; trigger: staff must be Active | Who admitted the patient |
| admission_date | DATE | No | | | Trigger: not in the future | Admission date |
| discharge_date | DATE | Yes | | NULL | `chk_admission_dates`: ≥ admission_date | Discharge date |
| admission_reason | VARCHAR(255) | No | | | | Reason |
| admission_status | VARCHAR(15) | No | | 'Admitted' | `chk_admission_status`: Admitted, Discharged; `chk_admission_discharge`: Admitted ⇔ discharge_date NULL. Discharged cannot be re-opened (trigger) | Status |

## 9. medical_record

| Column | Data type | Null | Key | Default | Constraint / Rule | Description |
|---|---|---|---|---|---|---|
| record_id | INT | No | PK | AI | | Record number |
| appointment_id | INT | No | FK, UK | | → appointment; `uq_record_appointment`. Trigger: not for Cancelled or future appointments | Appointment |
| diagnosis | VARCHAR(255) | No | | | `chk_record_diagnosis`: not blank | Diagnosis |
| symptoms | VARCHAR(500) | No | | | `chk_record_symptoms`: not blank | Symptoms |
| treatment_notes | TEXT | Yes | | NULL | | Treatment given |
| record_date | DATE | No | | CURRENT_DATE | | Date written |
| follow_up_notes | TEXT | Yes | | NULL | | Follow-up advice |

## 10. prescription

| Column | Data type | Null | Key | Default | Constraint / Rule | Description |
|---|---|---|---|---|---|---|
| prescription_id | INT | No | PK | AI | | Prescription number |
| record_id | INT | No | FK | | → medical_record; RESTRICT | Medical record |
| prescription_date | DATE | No | | CURRENT_DATE | | Date |
| instructions | VARCHAR(500) | Yes | | NULL | | General instructions |
| valid_until | DATE | Yes | | NULL | `chk_prescription_validity`: ≥ prescription_date | Expiry |
| status | VARCHAR(15) | No | | 'Active' | `chk_prescription_status`: Active, Completed, Cancelled | Status |

## 11. prescription_item

| Column | Data type | Null | Key | Default | Constraint / Rule | Description |
|---|---|---|---|---|---|---|
| prescription_item_id | INT | No | PK | AI | | Line number |
| prescription_id | INT | No | FK, UK (part) | | → prescription; CASCADE | Prescription |
| medicine_id | INT | No | FK, UK (part) | | → medicine; RESTRICT; `uq_prescription_medicine` | Medicine |
| dosage | VARCHAR(50) | No | | | | e.g. 1 tablet |
| frequency | VARCHAR(50) | No | | | | e.g. Twice a day |
| duration | VARCHAR(50) | No | | | | e.g. 5 days |
| quantity | INT | No | | | `chk_prescription_qty`: 1–1000 | Units to dispense |

## 12. medicine

| Column | Data type | Null | Key | Default | Constraint / Rule | Description |
|---|---|---|---|---|---|---|
| medicine_id | INT | No | PK | AI | | Medicine number |
| medicine_name | VARCHAR(100) | No | UK (part) | | `uq_medicine_name_maker` (name + manufacturer) | Name and strength |
| manufacturer | VARCHAR(100) | No | UK (part) | | | Company |
| medicine_type | VARCHAR(20) | No | | | `chk_medicine_type`: Tablet, Capsule, Syrup, Injection, Ointment, Drops, Inhaler, Other | Form |
| unit_price | DECIMAL(10,2) | No | | | `chk_medicine_price`: ≥ 0 | Price per unit (Rs.) |
| description | VARCHAR(255) | Yes | | NULL | | Use |

## 13. lab_test

| Column | Data type | Null | Key | Default | Constraint / Rule | Description |
|---|---|---|---|---|---|---|
| lab_test_id | INT | No | PK | AI | | Test number |
| test_name | VARCHAR(100) | No | UK | | `uq_lab_test_name` | Test name |
| description | VARCHAR(255) | Yes | | NULL | | What it measures |
| test_price | DECIMAL(10,2) | No | | | `chk_lab_test_price`: ≥ 0 | Price (Rs.) |
| preparation_notes | VARCHAR(255) | Yes | | NULL | | e.g. fasting |
| status | VARCHAR(10) | No | | 'Active' | `chk_lab_test_status`: Active, Inactive. Inactive tests cannot be ordered (trigger) | Status |

## 14. lab_order

| Column | Data type | Null | Key | Default | Constraint / Rule | Description |
|---|---|---|---|---|---|---|
| lab_order_id | INT | No | PK | AI | | Order number |
| record_id | INT | No | FK | | → medical_record; RESTRICT | Medical record |
| order_date | DATE | No | | CURRENT_DATE | | Order date |
| order_status | VARCHAR(15) | No | | 'Pending' | `chk_lab_order_status`: Pending, In Progress, Completed, Cancelled; set to Completed automatically when all results are entered | Status |
| completion_date | DATE | Yes | | NULL | `chk_lab_order_dates`: ≥ order_date; `chk_lab_order_completion`: required when Completed | Completion date |
| remarks | VARCHAR(255) | Yes | | NULL | | Notes |

## 15. lab_order_item

| Column | Data type | Null | Key | Default | Constraint / Rule | Description |
|---|---|---|---|---|---|---|
| lab_order_item_id | INT | No | PK | AI | | Line number |
| lab_order_id | INT | No | FK, UK (part) | | → lab_order; CASCADE. Trigger: order must not be Completed/Cancelled | Order |
| lab_test_id | INT | No | FK, UK (part) | | → lab_test; RESTRICT; `uq_lab_order_test`. Trigger: test must be Active | Test |
| result_date | DATE | Yes | | NULL | Filled with today by trigger when Completed and empty | Result date |
| result_value | VARCHAR(100) | Yes | | NULL | `chk_lab_item_result`: required when Completed | Result |
| result_notes | VARCHAR(255) | Yes | | NULL | | Notes |
| item_status | VARCHAR(15) | No | | 'Pending' | `chk_lab_item_status`: Pending, Completed, Cancelled | Status |

## 16. bill

| Column | Data type | Null | Key | Default | Constraint / Rule | Description |
|---|---|---|---|---|---|---|
| bill_id | INT | No | PK | AI | | Bill number |
| appointment_id | INT | No | FK, UK | | → appointment; `uq_bill_appointment`. Trigger: not for Cancelled appointments | Appointment billed |
| bill_date | DATE | No | | CURRENT_DATE | | Bill date |
| total_amount | DECIMAL(12,2) | No | | 0.00 | `chk_bill_total`: ≥ 0. **Derived**: sum of item subtotals (trigger) | Total before discount |
| discount_amount | DECIMAL(12,2) | No | | 0.00 | `chk_bill_discount`: 0 ≤ discount ≤ total | Discount |
| net_amount | DECIMAL(12,2) | No | | 0.00 | `chk_bill_net`: = total − discount. **Derived** (trigger) | Amount payable |
| payment_status | VARCHAR(15) | No | | 'Unpaid' | `chk_bill_status`: Unpaid, Partially Paid, Paid. **Derived** from payments (trigger) | Payment state |

## 17. bill_item

| Column | Data type | Null | Key | Default | Constraint / Rule | Description |
|---|---|---|---|---|---|---|
| bill_item_id | INT | No | PK | AI | | Line number |
| bill_id | INT | No | FK | | → bill; CASCADE. Trigger: no changes after a payment exists | Bill |
| item_description | VARCHAR(150) | No | | | | Charge description |
| quantity | INT | No | | 1 | `chk_bill_item_qty`: 1–1000 | Quantity |
| unit_price | DECIMAL(10,2) | No | | | `chk_bill_item_price`: ≥ 0 | Price per unit |
| subtotal | DECIMAL(12,2) | No | | 0.00 | `chk_bill_item_subtotal`: = quantity × unit_price. **Derived** (trigger) | Line total |

## 18. payment

| Column | Data type | Null | Key | Default | Constraint / Rule | Description |
|---|---|---|---|---|---|---|
| payment_id | INT | No | PK | AI | | Payment number |
| bill_id | INT | No | FK | | → bill; RESTRICT | Bill paid |
| payment_date | DATE | No | | CURRENT_DATE | index `idx_payment_date` | Date paid |
| amount | DECIMAL(12,2) | No | | | `chk_payment_amount`: > 0. Trigger: ≤ outstanding balance | Amount |
| payment_method | VARCHAR(20) | No | | | `chk_payment_method`: Cash, Card, Bank Transfer, JazzCash, EasyPaisa | Method |
| transaction_reference | VARCHAR(50) | Yes | UK | NULL | `uq_payment_reference`; `chk_payment_reference`: required unless Cash | Bank/wallet reference |
| payment_status | VARCHAR(15) | No | | 'Completed' | `chk_payment_status`: Completed, Failed | Only Completed payments count towards the bill |

Payments cannot be edited or deleted (triggers `trg_payment_before_update`, `trg_payment_before_delete`).

---

## Views (`database/03_views.sql`)

| View | Purpose |
|---|---|
| vw_appointment_details | Appointment + patient name/phone + doctor + specialization + department + record_id + bill_id (used by the Appointments API) |
| vw_admission_details | Admission + patient, room (number, type, rate), doctor, admitting staff, `days_stayed`, `room_charges` |
| vw_current_admissions | Rows of vw_admission_details with status Admitted |
| vw_medical_record_details | Medical record + appointment date + patient + doctor |
| vw_prescription_details | Prescription + patient + doctor + diagnosis + `item_count` |
| vw_lab_order_details | Lab order + patient + doctor + `test_count`, `completed_count` |
| vw_lab_results | Each lab order item with test name, price, patient and result |
| vw_bill_summary | Bill + patient + doctor + `paid_amount` + `balance_due` |
| vw_payment_details | Payment + patient + bill net amount + bill balance |

## Functions (`database/04_procedures_functions.sql`)

| Function | Returns | Purpose |
|---|---|---|
| fn_patient_age(date_of_birth) | INT | Age in full years (used by the Patients API) |
| fn_bill_paid(bill_id) | DECIMAL(12,2) | Sum of Completed payments of a bill |
| fn_bill_balance(bill_id) | DECIMAL(12,2) | net_amount − paid |
| fn_payment_status(net, paid) | VARCHAR(15) | 'Paid' / 'Partially Paid' / 'Unpaid' |

## Stored procedures

| Procedure | Purpose |
|---|---|
| sp_book_appointment(patient, doctor, date, time, reason) | Inserts a Scheduled appointment (triggers validate) and returns `appointment_id` |
| sp_discharge_patient(admission_id, discharge_date) | **Transaction**: locks the admission (`FOR UPDATE`), validates (exists, still admitted, date not before admission / not in future), discharges; room freed by trigger. Used by `POST /api/admissions/:id/discharge` |
| sp_record_payment(bill_id, amount, method, reference) | **Transaction**: locks the bill (`FOR UPDATE`), blocks zero/over-payment and payments on fully paid bills, inserts the payment, returns `payment_id`. Used by `POST /api/payments` |
| sp_patient_history(patient_id) | Lists all medical records of a patient |
| sp_doctor_schedule(doctor_id, date) | Lists a doctor's appointments on one day |

## Triggers (`database/05_triggers.sql`)

| Trigger | Table / timing | Rule enforced |
|---|---|---|
| trg_appointment_before_insert | appointment BEFORE INSERT | No past Scheduled dates; doctor must be Available; no future Completed/No-Show; no double booking of doctor or patient |
| trg_appointment_before_update | appointment BEFORE UPDATE | Same checks when doctor/date/time change or a Cancelled appointment is re-activated; cannot cancel an appointment that has a medical record |
| trg_admission_before_insert | admission BEFORE INSERT | Date not in future; room not Occupied/Maintenance; patient not already admitted; admitting staff Active |
| trg_admission_after_insert | admission AFTER INSERT | Room → Occupied |
| trg_admission_before_update | admission BEFORE UPDATE | Discharged cannot become Admitted; patient/room cannot change |
| trg_admission_after_update | admission AFTER UPDATE | On discharge, room → Available |
| trg_admission_after_delete | admission AFTER DELETE | Deleting an active admission frees the room |
| trg_medical_record_before_insert | medical_record BEFORE INSERT | Not for Cancelled or future appointments |
| trg_medical_record_after_insert | medical_record AFTER INSERT | Appointment → Completed |
| trg_lab_item_before_insert | lab_order_item BEFORE INSERT | Test must be Active; order not Completed/Cancelled; auto result_date |
| trg_lab_item_before_update | lab_order_item BEFORE UPDATE | Auto result_date when Completed |
| trg_lab_item_after_update | lab_order_item AFTER UPDATE | When no Pending tests remain (and at least one Completed), order → Completed with completion_date = latest result date |
| trg_bill_before_insert | bill BEFORE INSERT | Not for Cancelled appointments; net = total − discount; status Unpaid |
| trg_bill_before_update | bill BEFORE UPDATE | Discount ≤ total; net recalculated; net ≥ amount already paid; status recalculated |
| trg_bill_item_before_insert / _before_update / _before_delete | bill_item | No item changes once the bill has a payment; subtotal = qty × price |
| trg_bill_item_after_insert / _after_update / _after_delete | bill_item | Bill total_amount recalculated |
| trg_payment_before_insert | payment BEFORE INSERT | Amount ≤ outstanding balance |
| trg_payment_after_insert | payment AFTER INSERT | Bill payment_status recalculated |
| trg_payment_before_update | payment BEFORE UPDATE | Payments cannot be edited |
| trg_payment_before_delete | payment BEFORE DELETE | Payments cannot be deleted |

Total: 24 triggers.
