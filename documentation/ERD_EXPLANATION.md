# ERD Explanation — SmartCare Hospital Management System

This document explains the Entity Relationship Diagram (ERD) that the database is built from, how every relationship was implemented in MySQL, and **every change made to the uploaded ERD, with the reason for it**.

- Database: `smartcare_hospital_db` (MySQL 8.x)
- Number of entities / tables: **18**
- Table definitions: `database/02_create_tables.sql`

---

## 1. The 18 entities

| # | ERD entity | MySQL table | What it stores |
|---|---|---|---|
| 1 | Department | `department` | Hospital departments (Cardiology, Neurology, …) |
| 2 | Room | `room` | Rooms/beds that patients can be admitted to |
| 3 | Doctor | `doctor` | Doctors and their specialization / availability |
| 4 | Staff | `staff` | Nurses, receptionists, lab technicians, pharmacists, administrators |
| 5 | Patient | `patient` | Registered patients |
| 6 | User_Account | `user_account` | Login accounts (username, bcrypt password hash, role) |
| 7 | Appointment | `appointment` | Patient visits to a doctor at a date and time |
| 8 | Admission | `admission` | A patient staying in a room (in-patient) |
| 9 | Medical_Record | `medical_record` | Diagnosis/symptoms/treatment written for one appointment |
| 10 | Prescription | `prescription` | A prescription written from a medical record |
| 11 | Prescription_Item | `prescription_item` | One medicine line of a prescription |
| 12 | Medicine | `medicine` | Medicine catalogue with unit price |
| 13 | Lab_Test | `lab_test` | Catalogue of laboratory tests with price |
| 14 | Lab_Order | `lab_order` | A set of lab tests ordered from a medical record |
| 15 | Lab_Order_Item | `lab_order_item` | One test inside a lab order, with its result |
| 16 | Bill | `bill` | The bill for one appointment |
| 17 | Bill_Item | `bill_item` | One charge line of a bill |
| 18 | Payment | `payment` | A payment (full or partial) made against a bill |

---

## 2. Relationships and cardinalities

In every row below, the table on the **right** holds the foreign key (FK). "1" means *exactly one*, "0..1" means *zero or one*, "0..*" means *zero or many*, "1..*" means *one or many*.

| Relationship | Cardinality (in words) | Implemented by |
|---|---|---|
| Department — Room | One department has zero or many rooms; each room belongs to exactly one department | `room.department_id` → `department` (NOT NULL) |
| Department — Doctor | One department has zero or many doctors; each doctor belongs to exactly one department | `doctor.department_id` → `department` (NOT NULL) |
| Department — Staff | One department has zero or many staff; each staff member belongs to exactly one department | `staff.department_id` → `department` (NOT NULL) |
| Patient — User_Account | A patient has zero or one user account; a patient account belongs to exactly one patient | `user_account.patient_id` → `patient` (NULL allowed, **UNIQUE**) |
| Doctor — User_Account | A doctor has zero or one user account | `user_account.doctor_id` → `doctor` (NULL allowed, **UNIQUE**) |
| Staff — User_Account | A staff member has zero or one user account | `user_account.staff_id` → `staff` (NULL allowed, **UNIQUE**) |
| Patient — Appointment | A patient has zero or many appointments; each appointment is for exactly one patient | `appointment.patient_id` → `patient` (NOT NULL) |
| Doctor — Appointment | A doctor has zero or many appointments; each appointment is with exactly one doctor | `appointment.doctor_id` → `doctor` (NOT NULL) |
| Patient — Admission | A patient has zero or many admissions (over time); each admission is for exactly one patient | `admission.patient_id` → `patient` (NOT NULL) |
| Room — Admission | A room has zero or many admissions (over time); each admission uses exactly one room | `admission.room_id` → `room` (NOT NULL) |
| Doctor — Admission | A doctor is responsible for zero or many admissions; each admission has exactly one doctor | `admission.doctor_id` → `doctor` (NOT NULL) |
| Staff — Admission | A staff member admits zero or many patients; each admission was done by exactly one staff member | `admission.admitted_by_staff_id` → `staff` (NOT NULL) |
| Appointment — Medical_Record | An appointment has zero or one medical record; each record belongs to exactly one appointment | `medical_record.appointment_id` → `appointment` (NOT NULL, **UNIQUE**) |
| Medical_Record — Prescription | A medical record has zero or many prescriptions; each prescription belongs to exactly one record | `prescription.record_id` → `medical_record` (NOT NULL) |
| Prescription — Prescription_Item | A prescription has **one or many** items; each item belongs to exactly one prescription | `prescription_item.prescription_id` → `prescription` (NOT NULL, ON DELETE CASCADE) |
| Medicine — Prescription_Item | A medicine appears in zero or many prescription items; each item refers to exactly one medicine | `prescription_item.medicine_id` → `medicine` (NOT NULL) |
| Medical_Record — Lab_Order | A medical record has zero or many lab orders; each order belongs to exactly one record | `lab_order.record_id` → `medical_record` (NOT NULL) |
| Lab_Order — Lab_Order_Item | A lab order has **one or many** tests; each item belongs to exactly one order | `lab_order_item.lab_order_id` → `lab_order` (NOT NULL, ON DELETE CASCADE) |
| Lab_Test — Lab_Order_Item | A lab test is ordered zero or many times; each item refers to exactly one test | `lab_order_item.lab_test_id` → `lab_test` (NOT NULL) |
| Appointment — Bill | An appointment has zero or one bill; each bill belongs to exactly one appointment | `bill.appointment_id` → `appointment` (NOT NULL, **UNIQUE**) |
| Bill — Bill_Item | A bill has **one or many** items; each item belongs to exactly one bill | `bill_item.bill_id` → `bill` (NOT NULL, ON DELETE CASCADE) |
| Bill — Payment | A bill has zero or many payments (partial payments allowed); each payment is for exactly one bill | `payment.bill_id` → `bill` (NOT NULL) |

### Many-to-many relationships resolved by "item" tables

| Many-to-many | Resolved by | Extra attributes on the link |
|---|---|---|
| Prescription ⟷ Medicine | `prescription_item` | dosage, frequency, duration, quantity |
| Lab_Order ⟷ Lab_Test | `lab_order_item` | result_date, result_value, result_notes, item_status |

`UNIQUE (prescription_id, medicine_id)` and `UNIQUE (lab_order_id, lab_test_id)` stop the same medicine/test from being added twice to one document.

### Delete rules

- **RESTRICT** (default for all "real world" parents): e.g. a patient who has appointments, a department that has doctors, or a medicine used in a prescription **cannot be deleted**.
- **CASCADE** only for line items: deleting a prescription / lab order / bill deletes its items. (A bill that has payments still cannot be deleted, because `payment.bill_id` is RESTRICT.)
- `user_account` foreign keys use RESTRICT for both delete and update, because MySQL does not allow a CHECK constraint (`chk_user_link`) on columns that use CASCADE/SET NULL actions.

---

## 3. Changes from the uploaded ERD and why

The uploaded ERD was used as the source of truth. The following points describe every place where the implementation interprets or differs from the drawing.

### (1) Cardinality labels were read in the standard direction
On the uploaded diagram the cardinality labels appear at the **opposite ends** from the usual reading. For example, on the Department–Doctor line the label `0..*` is drawn next to **Department** and `1` next to **Doctor**; read literally that would mean "a doctor works in many departments, and a department has exactly one doctor", which does not match the attributes (Doctor contains the foreign key `department_id`, so each doctor can only reference one department).

**Implemented meaning:** the table that holds the foreign key is the "many" side. So:
Department 1 — 0..* Doctor, Department 1 — 0..* Room, Department 1 — 0..* Staff, Patient 1 — 0..* Appointment, Doctor 1 — 0..* Appointment, Room 1 — 0..* Admission, Medical_Record 1 — 0..* Prescription, Bill 1 — 0..* Payment, and so on (see section 2).

**Why:** a single FK column can only store one value, so the FK side is always the "many" side in a relational model. The attributes in the ERD (which FK sits in which entity) are therefore treated as the definitive information.

### (2) No entities or attributes were added or removed
All 18 entities and **all attributes shown in the ERD are preserved with the same names**. No helper columns were added. Data types, NOT NULL, UNIQUE, DEFAULT and CHECK constraints were added to the attributes (the ERD does not show these).

### (3) Lowercase table names
`Medical_Record` → `medical_record`, `User_Account` → `user_account`, etc. MySQL on Linux (used by most hosting providers) treats table names as **case-sensitive**, while Windows does not. Lowercase names make the same SQL and backend code work on both.

### (4) Derived attributes are kept but maintained by the database
The ERD contains some values that can be calculated from other data:

| Attribute | Calculated from | How it is kept correct |
|---|---|---|
| `bill_item.subtotal` | quantity × unit_price | Trigger `trg_bill_item_before_insert/update` sets it; CHECK `chk_bill_item_subtotal` guarantees it |
| `bill.total_amount` | SUM of the bill's item subtotals | Triggers `trg_bill_item_after_insert/update/delete` recalculate it |
| `bill.net_amount` | total_amount − discount_amount | Triggers `trg_bill_before_insert/update` set it; CHECK `chk_bill_net` guarantees it |
| `bill.payment_status` | net_amount vs. sum of completed payments | `trg_bill_before_update` and `trg_payment_after_insert` using `fn_payment_status` |
| `room.room_status` (Occupied/Available) | whether an active admission exists | `trg_admission_after_insert/update/delete` |

This is **controlled redundancy**: the columns are kept (as in the ERD) because they make reports fast and simple, but the user/application can never store a wrong value — the database calculates them.

### (5) "1..*" minimum item counts are enforced by the API
The ERD shows Prescription 1 — **1..*** Prescription_Item, Lab_Order 1 — **1..*** Lab_Order_Item and Bill 1 — **1..*** Bill_Item. MySQL constraints cannot require "at least one child row". This rule is therefore enforced in the backend:
- `POST /api/prescriptions`, `/api/lab-orders` and `/api/bills` require an `items` array with at least one item, and save the header + items in **one transaction** (`withTransaction` in `backend/config/db.js`) — if any item fails, nothing is saved.
- `DELETE …/:id/items/:itemId` refuses to delete the **last** item (`itemsControllerFactory.js`).

(Rows inserted directly in MySQL Workbench bypass this API rule.)

### (6) 0..1 relationships use UNIQUE foreign keys
Appointment → Medical_Record (0..1), Appointment → Bill (0..1), and Patient/Doctor/Staff → User_Account (0..1) are implemented with a foreign key that is also `UNIQUE`. This allows "none" but never "two".
`chk_user_link` also ensures the link matches the role (a `doctor` account must have `doctor_id`, a `patient` account must have `patient_id`, `receptionist`/`staff` must have `staff_id`, `admin` may optionally link to a staff record).

### (7) Assumption: one room holds one admitted patient
`room.room_status` has a single value, so the system assumes **one patient per room at a time**. Admitting a patient into an Occupied or Maintenance room is rejected by `trg_admission_before_insert`.

### (8) Bills belong to appointments (admission charges are not billed automatically)
As drawn in the ERD, a Bill is linked to an **Appointment**, not to an Admission. The view `vw_admission_details` shows `days_stayed` and `room_charges` (days × daily_rate), but these charges are **not added to any bill automatically**; staff must add them as a bill item on the related appointment's bill. This is a documented limitation.

### (9) SQL file order
Views, procedures/functions and triggers (`03`, `04`, `05`) are created **before** the sample data (`06`). This way the sample data is validated by the triggers, and derived values (bill totals, room status, payment status, lab order completion) are calculated by the database itself instead of being typed by hand.

---

## 4. Diagram (Mermaid)

The diagram below can be viewed on GitHub (it renders Mermaid automatically) or at https://mermaid.live.

```mermaid
erDiagram
    DEPARTMENT ||--o{ ROOM : has
    DEPARTMENT ||--o{ DOCTOR : employs
    DEPARTMENT ||--o{ STAFF : employs
    PATIENT ||--o| USER_ACCOUNT : "may have"
    DOCTOR ||--o| USER_ACCOUNT : "may have"
    STAFF ||--o| USER_ACCOUNT : "may have"
    PATIENT ||--o{ APPOINTMENT : books
    DOCTOR ||--o{ APPOINTMENT : attends
    PATIENT ||--o{ ADMISSION : "is admitted"
    ROOM ||--o{ ADMISSION : hosts
    DOCTOR ||--o{ ADMISSION : "responsible for"
    STAFF ||--o{ ADMISSION : admits
    APPOINTMENT ||--o| MEDICAL_RECORD : produces
    APPOINTMENT ||--o| BILL : "billed by"
    MEDICAL_RECORD ||--o{ PRESCRIPTION : contains
    MEDICAL_RECORD ||--o{ LAB_ORDER : requests
    PRESCRIPTION ||--|{ PRESCRIPTION_ITEM : lists
    MEDICINE ||--o{ PRESCRIPTION_ITEM : "used in"
    LAB_ORDER ||--|{ LAB_ORDER_ITEM : includes
    LAB_TEST ||--o{ LAB_ORDER_ITEM : "ordered as"
    BILL ||--|{ BILL_ITEM : lists
    BILL ||--o{ PAYMENT : "paid by"

    DEPARTMENT {
        int department_id PK
        varchar department_name UK
        varchar location
        varchar description
        varchar contact_phone
        varchar status
    }
    ROOM {
        int room_id PK
        int department_id FK
        varchar room_number UK
        varchar room_type
        int floor_number
        decimal daily_rate
        varchar room_status
    }
    DOCTOR {
        int doctor_id PK
        int department_id FK
        varchar doctor_name
        varchar specialization
        varchar phone
        varchar email UK
        varchar availability_status
    }
    STAFF {
        int staff_id PK
        int department_id FK
        varchar staff_name
        varchar designation
        varchar phone
        varchar email UK
        date hire_date
        varchar employment_status
    }
    PATIENT {
        int patient_id PK
        varchar patient_name
        date date_of_birth
        varchar gender
        varchar phone
        varchar email
        varchar address
        date registration_date
    }
    USER_ACCOUNT {
        int user_id PK
        varchar username UK
        varchar password_hash
        varchar role
        varchar account_status
        datetime created_at
        int patient_id FK "nullable, UK"
        int doctor_id FK "nullable, UK"
        int staff_id FK "nullable, UK"
    }
    APPOINTMENT {
        int appointment_id PK
        int patient_id FK
        int doctor_id FK
        date appointment_date
        time appointment_time
        varchar status
        varchar reason
    }
    ADMISSION {
        int admission_id PK
        int patient_id FK
        int room_id FK
        int doctor_id FK
        int admitted_by_staff_id FK
        date admission_date
        date discharge_date
        varchar admission_reason
        varchar admission_status
    }
    MEDICAL_RECORD {
        int record_id PK
        int appointment_id FK "UK"
        varchar diagnosis
        varchar symptoms
        text treatment_notes
        date record_date
        text follow_up_notes
    }
    PRESCRIPTION {
        int prescription_id PK
        int record_id FK
        date prescription_date
        varchar instructions
        date valid_until
        varchar status
    }
    PRESCRIPTION_ITEM {
        int prescription_item_id PK
        int prescription_id FK
        int medicine_id FK
        varchar dosage
        varchar frequency
        varchar duration
        int quantity
    }
    MEDICINE {
        int medicine_id PK
        varchar medicine_name
        varchar manufacturer
        varchar medicine_type
        decimal unit_price
        varchar description
    }
    LAB_TEST {
        int lab_test_id PK
        varchar test_name UK
        varchar description
        decimal test_price
        varchar preparation_notes
        varchar status
    }
    LAB_ORDER {
        int lab_order_id PK
        int record_id FK
        date order_date
        varchar order_status
        date completion_date
        varchar remarks
    }
    LAB_ORDER_ITEM {
        int lab_order_item_id PK
        int lab_order_id FK
        int lab_test_id FK
        date result_date
        varchar result_value
        varchar result_notes
        varchar item_status
    }
    BILL {
        int bill_id PK
        int appointment_id FK "UK"
        date bill_date
        decimal total_amount
        decimal discount_amount
        decimal net_amount
        varchar payment_status
    }
    BILL_ITEM {
        int bill_item_id PK
        int bill_id FK
        varchar item_description
        int quantity
        decimal unit_price
        decimal subtotal
    }
    PAYMENT {
        int payment_id PK
        int bill_id FK
        date payment_date
        decimal amount
        varchar payment_method
        varchar transaction_reference UK
        varchar payment_status
    }
```

To see the real diagram generated from the database: MySQL Workbench → **Database → Reverse Engineer…** → select `smartcare_hospital_db` (see `MYSQL_WORKBENCH_GUIDE`).
