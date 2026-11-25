# Normalization — SmartCare Hospital Management System

This document shows that the SmartCare database is in **Third Normal Form (3NF)**, and explains the few places where values that *could* be calculated are stored on purpose (controlled redundancy).

---

## 1. Quick definitions

| Normal form | Rule (simple words) |
|---|---|
| **1NF** | Every column holds one single (atomic) value, there are no repeating groups, and every row is unique (has a primary key). |
| **2NF** | 1NF + every non-key column depends on the **whole** primary key (no *partial* dependency). Only matters when the key has more than one column. |
| **3NF** | 2NF + no non-key column depends on **another non-key column** (no *transitive* dependency). |
| **BCNF** | Every determinant (left side of a functional dependency) is a candidate key. |

A **functional dependency** `A → B` means "if I know A, I know exactly one B".

---

## 2. Starting point: an unnormalized hospital record

Imagine a paper/Excel sheet where one row is written per visit:

| VisitNo | PatientName | PatientPhone | DoctorName | DoctorDept | DeptLocation | Date | Diagnosis | Medicines | Tests | BillTotal | Payments |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | Ali Hassan | 0321-4567001 | Dr. Ahmed Raza | Cardiology | Block A - 2nd Floor | 2025-10-27 | Stable angina | Aspirin 75mg ×30; Atorvastatin 20mg ×30 | ECG; Lipid Profile | 6500 | 6500 Cash |
| 7 | Ali Hassan | 0321-4567001 | Dr. Ahmed Raza | Cardiology | Block A - 2nd Floor | 2025-11-21 | Angina improving | Aspirin 75mg ×30; Atorvastatin 20mg ×30; Omeprazole ×30 | ECG; Lipid Profile | — | — |

Problems:
- **Repeating groups / non-atomic values**: "Medicines", "Tests", "Payments" contain lists.
- **Redundancy**: patient phone, doctor department and department location are repeated on every visit.
- **Update anomaly**: if Cardiology moves to another block, many rows must be changed.
- **Insert anomaly**: a new doctor cannot be stored until he/she has a visit.
- **Delete anomaly**: deleting the only visit of a patient also deletes the patient's details.

---

## 3. Step 1 → First Normal Form (1NF)

- Split every list into separate rows/tables, so each cell has one value:
  - one row per medicine of a prescription → `prescription_item`
  - one row per test of a lab order → `lab_order_item`
  - one row per charge of a bill → `bill_item`
  - one row per payment → `payment`
- Give every table a primary key (`*_id INT AUTO_INCREMENT`).
- Names are single values (`patient_name`), dates are `DATE`, times are `TIME`, amounts are `DECIMAL`.

All 18 SmartCare tables satisfy 1NF: no column stores a list, and each table has a primary key.

---

## 4. Step 2 → Second Normal Form (2NF)

2NF problems happen when a table has a **composite key** and some column depends on only part of it.

Example of a 2NF violation (not used):

`PrescriptionMedicine(prescription_id, medicine_id, medicine_name, unit_price, dosage, quantity)` with key (prescription_id, medicine_id)

- `medicine_id → medicine_name, unit_price` is a **partial dependency** (depends on only part of the key).

Fix used in SmartCare:
- `medicine(medicine_id, medicine_name, manufacturer, medicine_type, unit_price, description)`
- `prescription_item(prescription_item_id, prescription_id, medicine_id, dosage, frequency, duration, quantity)` — only facts about *this medicine on this prescription* remain.

The same is done for lab tests (`lab_test` + `lab_order_item`).

In SmartCare every table has a **single-column surrogate primary key**, so partial dependencies on the primary key are impossible. The composite **unique** keys — `(prescription_id, medicine_id)`, `(lab_order_id, lab_test_id)` — determine the remaining columns of their tables as a whole (dosage depends on *both* which prescription and which medicine), so 2NF also holds with respect to these candidate keys.

---

## 5. Step 3 → Third Normal Form (3NF)

A transitive dependency is `key → non-key A → non-key B`.

Example of a 3NF violation (not used):

`Doctor(doctor_id, doctor_name, department_name, department_location)`

- `doctor_id → department_name → department_location`. The location depends on the department, not on the doctor.

Fix used in SmartCare:
- `department(department_id, department_name, location, …)`
- `doctor(doctor_id, department_id, doctor_name, …)` — the doctor only stores the FK.

Other places where the same idea is applied:

| Instead of storing … in … | SmartCare stores only | and gets the value from |
|---|---|---|
| patient_name in appointment | `appointment.patient_id` | `patient` |
| doctor_name / department in appointment | `appointment.doctor_id` | `doctor` → `department` |
| room daily_rate in admission | `admission.room_id` | `room` |
| patient_id in medical_record | `medical_record.appointment_id` | `appointment` (patient_id would be transitive: record → appointment → patient) |
| patient_id in bill | `bill.appointment_id` | `appointment` |
| test price in lab_order_item | `lab_order_item.lab_test_id` | `lab_test` |

Names are shown to the user through **views** (`vw_appointment_details`, `vw_bill_summary`, …) which join the tables at read time, so no name is duplicated in storage.

### Functional dependencies of some real tables

- `patient`: `patient_id → patient_name, date_of_birth, gender, phone, email, address, registration_date` and `(patient_name, date_of_birth, phone) → patient_id` (candidate key, `uq_patient_identity`).
- `room`: `room_id → department_id, room_number, room_type, floor_number, daily_rate, room_status` and `room_number → room_id`.
- `appointment`: `appointment_id → patient_id, doctor_id, appointment_date, appointment_time, status, reason`.
- `user_account`: `user_id → username, password_hash, role, …` and `username → user_id`.
- `payment`: `payment_id → bill_id, payment_date, amount, payment_method, transaction_reference, payment_status` and `transaction_reference → payment_id` (when not NULL).

In each case the only determinants are the primary key or a declared UNIQUE (candidate) key, so these tables are also in **BCNF**.

---

## 6. Why the "item" tables exist (many-to-many resolution)

| Relationship | Why it is many-to-many | Link table | Attributes that belong to the link |
|---|---|---|---|
| Prescription ⟷ Medicine | A prescription has many medicines; a medicine appears on many prescriptions | `prescription_item` | dosage, frequency, duration, quantity |
| Lab_Order ⟷ Lab_Test | An order has many tests; a test is ordered many times | `lab_order_item` | result_value, result_date, result_notes, item_status |
| Bill ⟷ charges | A bill has many charge lines | `bill_item` | item_description, quantity, unit_price, subtotal |

Relational tables cannot store a many-to-many relationship directly, so a link (associative) table with two foreign keys is used. The attributes that describe *the pair* (e.g. how many tablets of *this* medicine on *this* prescription) can only live in the link table.

---

## 7. Controlled redundancy (derived columns kept from the ERD)

Some columns in the ERD can be calculated from other data. Strictly speaking they are derived values; we keep them because the ERD includes them and they make billing reports simple and fast. To avoid anomalies, **the database calculates them, never the user**:

| Column | Formula | Enforced by |
|---|---|---|
| `bill_item.subtotal` | quantity × unit_price | trigger sets it + CHECK `chk_bill_item_subtotal` |
| `bill.total_amount` | SUM(bill_item.subtotal) | triggers on bill_item (after insert/update/delete) |
| `bill.net_amount` | total_amount − discount_amount | trigger on bill + CHECK `chk_bill_net` |
| `bill.payment_status` | compare net_amount with completed payments | triggers using `fn_payment_status` |
| `room.room_status` (Occupied/Available) | whether an active admission exists | admission triggers |

Because these values are always recalculated by triggers (and some are additionally protected by CHECK constraints), the usual update anomalies of redundant data cannot occur. `database/08_test_cases.sql` contains consistency checks that verify this (e.g. "Bill total equals sum of items" must return 0 problem rows).

Values that are **not** stored but calculated at read time: patient age (`fn_patient_age`), amount paid and balance due (`vw_bill_summary`), days stayed and room charges (`vw_admission_details`).

---

## 8. Conclusion

- Every table has a primary key and only atomic values → **1NF**
- Every table uses a single-column primary key, so no partial dependencies → **2NF**
- Descriptive data is stored once in its own table and referenced by foreign key → **3NF** (and BCNF for the tables shown above)
- The only redundant columns are ERD-defined derived values, maintained automatically by triggers and CHECK constraints.
