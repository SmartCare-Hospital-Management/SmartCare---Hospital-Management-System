# SmartCare Hospital Management System

### Project Report — Database Management Systems (Lab)

| | |
|---|---|
| **Program** | BSCS, University of the Punjab, Lahore |
| **Course** | Database Management Systems Lab |
| **Group members** | _[Name — Roll No.]_<br>_[Name — Roll No.]_<br>_[Name — Roll No.]_<br>_[Name — Roll No.]_ |
| **Submitted to** | _[Instructor name]_ |
| **Date of submission** | _[Date]_ |
| **GitHub repository** | _[Repository URL]_ |
| **Live application** | _[Vercel URL]_ (frontend) · _[Render URL]_ (backend) |

---

## Table of contents

1. Introduction
2. Problem statement
3. Objectives
4. Scope
5. Target users
6. Functional requirements
7. Non-functional requirements
8. Technology stack
9. Entity Relationship Diagram (ERD)
10. Entity descriptions
11. Relational schema
12. Normalization
13. Database constraints
14. SQL implementation
15. Screenshots
16. Application functionality
17. Testing and edge cases
18. Team contribution
19. Limitations
20. Future enhancements
21. Conclusion

---

## 1. Introduction

SmartCare Hospital Management System is a web-based application backed by a MySQL relational database. It brings the main activities of a hospital — patient registration, doctor schedules, appointments, admissions, medical records, prescriptions, laboratory tests, billing and payments — into one central system.

The project was built for the DBMS Lab. Its main focus is **correct database design and data integrity**: the database itself rejects invalid data (for example, a doctor booked twice at the same time, a payment larger than the bill, or a patient admitted to an occupied room), and the web application shows those messages clearly to the user.

## 2. Problem statement

Hospitals frequently rely on manual record-keeping and disconnected systems to manage patient information, doctor schedules, appointments, medical records, and billing.

This causes data duplication, paperwork, human errors, delays, and difficulty accessing accurate patient information.

SmartCare aims to solve these problems through a centralized database-driven hospital management platform.

## 3. Objectives

1. Design a normalized database of 18 entities based on the team's ERD.
2. Implement primary keys, foreign keys, UNIQUE, NOT NULL, DEFAULT and CHECK constraints.
3. Use views, stored functions, stored procedures, triggers and transactions where they add value.
4. Build a REST API (Node.js + Express.js) using parameterized queries.
5. Build a responsive React.js interface with add, view, update, delete, search and filter on each module.
6. Provide secure login (bcrypt password hashing, JWT tokens) and role-based access.
7. Test edge cases at database, API and user-interface level.
8. Collaborate through GitHub with clearly separated member responsibilities.

## 4. Scope

**In scope**

- Departments, rooms, doctors and staff (hospital setup)
- Patient registration with duplicate detection
- Appointment booking with conflict and availability checks
- Admissions and discharge with automatic room status
- Medical records, prescriptions, medicines
- Laboratory test catalogue, lab orders and results
- Bills with line items, discounts, partial payments
- User accounts for five roles

**Out of scope**

- Insurance claims, payroll, pharmacy stock control
- SMS/email notifications, online consultations
- Multiple hospital branches

## 5. Target users

| Role | Description | Main permissions |
|---|---|---|
| **Administrator** | Hospital administrator | Full access, including user accounts and hospital setup |
| **Receptionist** | Front desk | Patients, appointments, admissions, bills and payments |
| **Doctor** | Physician | Appointments (update), medical records, prescriptions, lab orders |
| **Medical Staff** | Nurse, lab technician, pharmacist | Admissions, lab results, medicines and lab test catalogue |
| **Patient** | Registered patient | Read-only view of **their own** profile, appointments, records, prescriptions, lab results, bills and payments |

## 6. Functional requirements

| ID | Requirement |
|---|---|
| FR-1 | Users log in with a username and password. |
| FR-2 | The system shows only the pages and buttons the user's role is allowed to use, and the backend enforces the same rules. |
| FR-3 | Staff can add, view, update, search, filter and delete departments, rooms, doctors, staff, patients, medicines and lab tests. |
| FR-4 | The same patient (same name, date of birth and phone) cannot be registered twice. |
| FR-5 | Receptionists can book appointments; the system blocks double booking, past dates, times outside 08:00–20:00 and doctors who are not available. |
| FR-6 | Staff can admit a patient to an available room; the room becomes Occupied, and becomes Available again on discharge. |
| FR-7 | Doctors can create one medical record per appointment; this marks the appointment Completed. |
| FR-8 | Doctors can create prescriptions with one or more medicines. |
| FR-9 | Doctors can order lab tests; staff enter results; the order completes automatically when all results are in. |
| FR-10 | Receptionists can create bills with line items and a discount; totals are calculated by the database. |
| FR-11 | Receptionists can record full or partial payments; over-payment is blocked. |
| FR-12 | The administrator manages user accounts linked to patients, doctors or staff. |
| FR-13 | A dashboard shows key counts (patients, appointments, admissions, rooms, revenue, balance). |
| FR-14 | Patients see only their own data. |

## 7. Non-functional requirements

| Category | Requirement |
|---|---|
| Security | Passwords hashed with bcrypt; JWT tokens expire (default 8 hours); all SQL uses parameterized queries; credentials only in `.env` files; CORS limited to the frontend address. |
| Integrity | Business rules enforced in the database (constraints and triggers), not only in the user interface. |
| Usability | Clear success/error messages, loading and empty states, confirmation before delete, form validation. |
| Responsiveness | Layout works on desktop, tablet and mobile (sidebar becomes a menu, tables become cards). |
| Maintainability | Organized folders (routes, controllers, services, middleware); reusable components; commented code. |
| Portability | Runs on Windows, Linux or macOS with Node.js 20+ and MySQL 8. |
| Performance | Indexes on frequently searched columns; list queries limited to 1000 rows. |

## 8. Technology stack

| Layer | Technology | Purpose |
|---|---|---|
| Frontend | React.js 18 (built with Vite) | User interface |
| Styling | HTML, CSS (plain CSS, no framework) | Page structure and design |
| Programming | JavaScript | Application functionality |
| Backend | Node.js (v20 or newer; developed on v24) | Server-side execution |
| Framework | Express.js 4 | REST API and routes |
| Database | MySQL 8 | Relational data management |
| DB driver | mysql2 | Connection pool, parameterized queries |
| Security | bcryptjs, jsonwebtoken | Password hashing, login tokens |
| Tools | MySQL Workbench, Visual Studio Code | Database and code editing |
| Version control | Git & GitHub | Team collaboration |
| Hosting | Vercel (frontend), Render (backend), hosted MySQL provider (database) | Live deployment |

## 9. Entity Relationship Diagram (ERD)

> **[Insert ERD image here — "SmartCare Hospital Management System — Complete ERD (18 entities)"]**

The ERD contains 18 entities: Department, Room, Doctor, Staff, Patient, User_Account, Appointment, Admission, Medical_Record, Prescription, Prescription_Item, Medicine, Lab_Test, Lab_Order, Lab_Order_Item, Bill, Bill_Item and Payment.

A detailed explanation of every relationship, its cardinality, and the small, justified corrections made during implementation is given in [ERD_EXPLANATION.md](ERD_EXPLANATION.md).

Main relationships (implemented direction: the table holding the foreign key is the "many" side):

| Parent | Child | Cardinality |
|---|---|---|
| Department | Room, Doctor, Staff | 1 : 0..* |
| Patient | Appointment, Admission | 1 : 0..* |
| Doctor | Appointment, Admission | 1 : 0..* |
| Room | Admission | 1 : 0..* |
| Staff | Admission (admitted by) | 1 : 0..* |
| Patient / Doctor / Staff | User_Account | 1 : 0..1 |
| Appointment | Medical_Record | 1 : 0..1 |
| Appointment | Bill | 1 : 0..1 |
| Medical_Record | Prescription, Lab_Order | 1 : 0..* |
| Prescription | Prescription_Item | 1 : 1..* |
| Medicine | Prescription_Item | 1 : 0..* |
| Lab_Order | Lab_Order_Item | 1 : 1..* |
| Lab_Test | Lab_Order_Item | 1 : 0..* |
| Bill | Bill_Item | 1 : 1..* |
| Bill | Payment | 1 : 0..* |

## 10. Entity descriptions

| # | Entity (table) | Description |
|---|---|---|
| 1 | Department (`department`) | Hospital departments such as Cardiology or Pathology. |
| 2 | Room (`room`) | Hospital rooms with type, floor, daily rate and status (Available / Occupied / Maintenance). |
| 3 | Doctor (`doctor`) | Doctors, their specialization, department and availability. |
| 4 | Staff (`staff`) | Non-doctor employees: nurses, receptionists, lab technicians, pharmacists, administrators. |
| 5 | Patient (`patient`) | Registered patients with personal and contact details. |
| 6 | User_Account (`user_account`) | Login accounts with hashed passwords and a role; optionally linked to one patient, doctor or staff member. |
| 7 | Appointment (`appointment`) | A patient's visit with a doctor at a date and time, with a status. |
| 8 | Admission (`admission`) | A patient's stay in a room, the responsible doctor and the staff member who admitted them. |
| 9 | Medical_Record (`medical_record`) | Diagnosis, symptoms and treatment notes for one appointment. |
| 10 | Prescription (`prescription`) | A prescription written against a medical record. |
| 11 | Prescription_Item (`prescription_item`) | One medicine on a prescription with dosage, frequency, duration and quantity. |
| 12 | Medicine (`medicine`) | Medicine catalogue with manufacturer, type and unit price. |
| 13 | Lab_Test (`lab_test`) | Catalogue of laboratory tests with price and preparation notes. |
| 14 | Lab_Order (`lab_order`) | A request for lab tests linked to a medical record. |
| 15 | Lab_Order_Item (`lab_order_item`) | One test in a lab order together with its result. |
| 16 | Bill (`bill`) | The bill for one appointment, with total, discount, net amount and payment status. |
| 17 | Bill_Item (`bill_item`) | One charge on a bill (quantity × unit price = subtotal). |
| 18 | Payment (`payment`) | A payment (full or partial) made against a bill. |

The full column list, data types and constraints are in [DATA_DICTIONARY.md](DATA_DICTIONARY.md).

## 11. Relational schema

Primary keys are **underlined** in the full document; foreign keys are marked with `FK`. Summary:

```
department(department_id PK, department_name UK, location, description, contact_phone, status)
room(room_id PK, department_id FK, room_number UK, room_type, floor_number, daily_rate, room_status)
doctor(doctor_id PK, department_id FK, doctor_name, specialization, phone, email UK, availability_status)
staff(staff_id PK, department_id FK, staff_name, designation, phone, email UK, hire_date, employment_status)
patient(patient_id PK, patient_name, date_of_birth, gender, phone, email, address, registration_date)
        UK(patient_name, date_of_birth, phone)
user_account(user_id PK, username UK, password_hash, role, account_status, created_at,
             patient_id FK UK NULL, doctor_id FK UK NULL, staff_id FK UK NULL)
appointment(appointment_id PK, patient_id FK, doctor_id FK, appointment_date, appointment_time, status, reason)
admission(admission_id PK, patient_id FK, room_id FK, doctor_id FK, admitted_by_staff_id FK,
          admission_date, discharge_date, admission_reason, admission_status)
medical_record(record_id PK, appointment_id FK UK, diagnosis, symptoms, treatment_notes, record_date, follow_up_notes)
prescription(prescription_id PK, record_id FK, prescription_date, instructions, valid_until, status)
prescription_item(prescription_item_id PK, prescription_id FK, medicine_id FK, dosage, frequency, duration, quantity)
                  UK(prescription_id, medicine_id)
medicine(medicine_id PK, medicine_name, manufacturer, medicine_type, unit_price, description)
         UK(medicine_name, manufacturer)
lab_test(lab_test_id PK, test_name UK, description, test_price, preparation_notes, status)
lab_order(lab_order_id PK, record_id FK, order_date, order_status, completion_date, remarks)
lab_order_item(lab_order_item_id PK, lab_order_id FK, lab_test_id FK, result_date, result_value, result_notes, item_status)
               UK(lab_order_id, lab_test_id)
bill(bill_id PK, appointment_id FK UK, bill_date, total_amount, discount_amount, net_amount, payment_status)
bill_item(bill_item_id PK, bill_id FK, item_description, quantity, unit_price, subtotal)
payment(payment_id PK, bill_id FK, payment_date, amount, payment_method, transaction_reference UK, payment_status)
```

Full details: [RELATIONAL_SCHEMA.md](RELATIONAL_SCHEMA.md).

## 12. Normalization

All tables are in **Third Normal Form (3NF)** (and in BCNF for practical purposes). Full working is in [NORMALIZATION.md](NORMALIZATION.md). Summary:

- **1NF:** every column holds a single (atomic) value. Lists such as "medicines on a prescription" or "tests in a lab order" are stored as rows in separate item tables (`prescription_item`, `lab_order_item`, `bill_item`) instead of repeating columns.
- **2NF:** every table has a single-column surrogate primary key, so there are no partial dependencies.
- **3NF:** no non-key column depends on another non-key column. For example, a doctor's department name is not stored in `doctor`; it is fetched through `department_id`. Patient name is not copied into `appointment`; it is fetched through `patient_id`.
- **Many-to-many relationships** are resolved by associative tables: Prescription ↔ Medicine through `prescription_item`; Lab_Order ↔ Lab_Test through `lab_order_item`.

**Controlled derived values.** `bill.total_amount`, `bill.net_amount`, `bill.payment_status` and `bill_item.subtotal` are derived values kept from the ERD. To avoid update anomalies they are **never typed by hand**: triggers always recalculate them, and CHECK constraints (`chk_bill_net`, `chk_bill_item_subtotal`) guarantee they are correct.

## 13. Database constraints

| Constraint type | How it is used (examples) |
|---|---|
| **PRIMARY KEY** | Every table has an `AUTO_INCREMENT` integer key, e.g. `pk_patient`. |
| **FOREIGN KEY** | 22 foreign keys connect the 18 tables. |
| **ON DELETE RESTRICT** | Used for main records: a department with doctors, a patient with appointments, a medicine used in prescriptions, or a bill with payments cannot be deleted. |
| **ON DELETE CASCADE** | Used only for line-item tables: deleting a prescription, lab order or bill also deletes its items. |
| **UNIQUE** | `uq_username`, `uq_room_number`, `uq_patient_identity` (name + DOB + phone), `uq_record_appointment`, `uq_bill_appointment`, `uq_payment_reference`, `uq_prescription_medicine`, `uq_lab_order_test`, etc. |
| **NOT NULL** | Required information such as patient name, phone, diagnosis, symptoms, dosage, amount. |
| **DEFAULT** | `status` columns (e.g. `'Active'`, `'Scheduled'`, `'Pending'`, `'Unpaid'`), dates (`CURRENT_DATE`), `created_at` (`CURRENT_TIMESTAMP`). |
| **CHECK** | Allowed values (gender, roles, statuses, payment methods); non-negative prices; quantities 1–1000; appointment time 08:00–20:00; discharge after admission; `chk_user_link` (account linked correctly to its role); `chk_bill_net` (net = total − discount); `chk_payment_reference` (non-cash payments need a reference). |
| **Triggers** | Rules that depend on other rows: double booking, doctor availability, past dates, occupied rooms, double admission, automatic room status, automatic appointment completion, inactive lab tests, automatic lab order completion, bill totals, payment status, over-payment, and blocking edits/deletes of payments. |

## 14. SQL implementation

All SQL is in the `database/` folder and was executed successfully on MySQL 8.0.

| File | Purpose |
|---|---|
| `00_reset_database.sql` | Drops the whole database (local use only). |
| `01_create_database.sql` | Creates `smartcare_hospital_db` (utf8mb4). |
| `02_create_tables.sql` | Creates the 18 tables in foreign-key order with all constraints and indexes. |
| `03_views.sql` | 9 views. |
| `04_procedures_functions.sql` | 4 functions and 5 stored procedures. |
| `05_triggers.sql` | 24 triggers. |
| `06_insert_sample_data.sql` | Realistic, connected sample data and 8 demo login accounts. |
| `07_demo_queries.sql` | Demonstration queries: SELECT, JOINs, GROUP BY/HAVING, subqueries, views, functions, procedures, a transaction demo and metadata queries. |
| `08_test_cases.sql` | 69 automated edge-case tests + 5 data-consistency checks. |

> Note: sample data (06) is loaded **after** the triggers (05), so the sample data is itself validated by the triggers, and values such as bill totals and room status are calculated by the database.

**Views:** `vw_appointment_details`, `vw_admission_details`, `vw_current_admissions`, `vw_medical_record_details`, `vw_prescription_details`, `vw_lab_order_details`, `vw_lab_results`, `vw_bill_summary`, `vw_payment_details`. The backend reads most lists from these views so users see names instead of ID numbers.

**Functions:** `fn_patient_age(dob)`, `fn_bill_paid(bill_id)`, `fn_bill_balance(bill_id)`, `fn_payment_status(net, paid)`.

**Stored procedures:**

- `sp_book_appointment` — books an appointment (validated by triggers).
- `sp_discharge_patient` — **transaction**: locks the admission row (`SELECT ... FOR UPDATE`), validates, discharges; rolls back on any error. Used by the API.
- `sp_record_payment` — **transaction**: locks the bill row, checks the outstanding balance, inserts the payment. Used by the API.
- `sp_patient_history`, `sp_doctor_schedule` — reporting.

**Transactions in the backend:** creating a prescription with its medicines, a lab order with its tests, and a bill with its items each happen inside one transaction (`withTransaction` in `backend/config/db.js`). If any item is invalid, nothing is saved.

## 15. Screenshots

> The following are placeholders. Take the screenshots after running the project and insert them here.

1. **[Insert screenshot: Login page]**
2. **[Insert screenshot: Administrator dashboard]**
3. **[Insert screenshot: Patients page with Add Patient form]**
4. **[Insert screenshot: Appointments page showing a double-booking error]**
5. **[Insert screenshot: Admissions page with Discharge dialog]**
6. **[Insert screenshot: Billing page — Add Bill form with items and live total]**
7. **[Insert screenshot: Payments page — over-payment error]**
8. **[Insert screenshot: Laboratory — lab order with entered results]**
9. **[Insert screenshot: Patient dashboard (patient.ali)]**
10. **[Insert screenshot: MySQL Workbench — 08_test_cases.sql results showing PASS]**

## 16. Application functionality

### 16.1 Modules

| Module | Functions |
|---|---|
| Login | Username/password login, error on wrong credentials, automatic logout when the token expires. |
| Dashboard | Counts of patients, today's and upcoming appointments, admitted patients, available rooms/doctors, pending lab orders, revenue and outstanding balance; upcoming appointments and current admissions tables. Patients see their own summary. |
| Patients | Add, view details, edit, delete, search by name/phone/email, filter by gender. Duplicate patients are rejected. |
| Doctors | Add, edit, delete, search, filter by department and availability. |
| Departments | Add, edit, delete, search, filter by status; shows doctor and staff counts. |
| Staff | Add, edit, delete, search, filter by department and status. |
| Rooms | Add, edit, delete, filter by status and type. "Occupied" can only be set by an admission. |
| Appointments | Book, edit, change status, delete (if no record/bill), search, filter by status and doctor. |
| Admissions | Admit (only available rooms are offered), edit doctor/reason, discharge with a date, filter by status. Shows days stayed and room charges. |
| Medical records | Create for a past/today appointment without a record; view, edit, search. |
| Prescriptions | Create with one or more medicines; view/add/remove medicines (at least one must remain); change status. |
| Medicines | Add, edit, delete, search, filter by type. |
| Laboratory | Lab orders with tests, enter results, automatic completion; test catalogue (Active/Inactive). |
| Billing | Create a bill with items and discount (live total in the form); details show items and payments; items locked after first payment. |
| Payments | Record full or partial payments; reference required for non-cash; over-payment rejected; list and search. |
| User accounts | Administrator creates/edits/deletes accounts, links them to a patient, doctor or staff member, and can reset passwords. |

### 16.2 Access per role

| Module | Admin | Receptionist | Doctor | Staff | Patient |
|---|---|---|---|---|---|
| Patients | Full | Add/Edit | View | View | Own profile |
| Appointments | Full | Full | View/Edit | View | Own (view) |
| Admissions | Full | Add/Edit/Discharge | Edit/Discharge | Add/Edit/Discharge | — |
| Medical records | Full | View | Add/Edit | View | Own (view) |
| Prescriptions | Full | View | Add/Edit/Delete | View | Own (view) |
| Lab orders | Full | View | Order/Results | Results | Own (view) |
| Lab tests, Medicines | Full | View | View | Add/Edit | — |
| Bills | Full | Add/Edit | — | — | Own (view) |
| Payments | Add/View | Add/View | — | — | Own (view) |
| Doctors, Staff, Departments, Rooms | Full | View | View | View | — |
| User accounts | Full | — | — | — | — |

These rules are enforced by the backend (`backend/routes/*.js`, `authorize()` middleware); the frontend only hides buttons the user cannot use.

## 17. Testing and edge cases

All results below were produced by the development tooling on **Linux with MySQL 8.0.46 and Node.js v24**. The team should re-run every test on their own machines before submission and record their own results in [TESTING_REPORT.md](TESTING_REPORT.md).

### 17.1 Database tests — `database/08_test_cases.sql`

**Result: 69 / 69 PASS**, plus **5 / 5** data-consistency checks PASS. Each test runs inside a transaction that is rolled back, so sample data is not changed.

| Edge case | Example test | Enforced by |
|---|---|---|
| Duplicate patient | Same name, DOB, phone | `uq_patient_identity` |
| Duplicate username | `admin` again | `uq_username` |
| Invalid foreign keys | Appointment for patient 9999 | FK constraints |
| Conflicting doctor appointment | Same doctor, date, time | `trg_appointment_before_insert` |
| Unavailable doctor | Doctor On Leave | Trigger |
| Invalid appointment date/time | Past date; 23:00 | Trigger; `chk_appointment_time` |
| Occupied room | Admit into A-201 | `trg_admission_before_insert` |
| Room under maintenance | Admit into C-003 | Trigger |
| Invalid patient admission | Patient already admitted | Trigger |
| Invalid discharge date | Before admission date | `chk_admission_dates`, `sp_discharge_patient` |
| Missing medical information | Blank diagnosis, NULL symptoms | `chk_record_diagnosis`, NOT NULL |
| Invalid prescription quantity | 0 and −5 | `chk_prescription_qty` |
| Invalid lab orders | Inactive test, non-existent test, duplicate test, completed order | Trigger, FK, UNIQUE |
| Negative prices/quantities | Medicine, lab test, bill item | CHECK constraints |
| Incorrect bill calculations | Wrong subtotal typed by hand → corrected; discount > total rejected | Triggers + `chk_bill_net` |
| Partial payments | 500 of 1500 accepted | `trg_payment_after_insert` |
| Payment exceeding balance | 2500 when balance is 2000 | `trg_payment_before_insert`, `sp_record_payment` |
| Invalid payment references | Card without reference; duplicate reference | `chk_payment_reference`, `uq_payment_reference` |
| Deleting referenced records | Department, patient, medicine, paid bill | FK `RESTRICT` |
| Editing/deleting payments | UPDATE / DELETE payment | Triggers |
| Wrong role link | Doctor account without doctor | `chk_user_link` |

### 17.2 Backend tests — `npm test` in `backend/`

- **Without database:** 25 tests pass — 12 validation unit tests (`tests/validators.test.js`) and 13 authentication/authorization API tests (`tests/auth-and-roles.test.js`), e.g. requests without a token return 401; a patient creating a doctor, a receptionist opening user accounts, or a doctor recording a payment return 403.
- **With database (`RUN_DB_TESTS=true`):** **48 / 48 pass**, including 23 integration tests (`tests/integration.test.js`) covering duplicate patient/username (409), invalid reference (400), double booking, doctor on leave, past date, occupied room, bill totals calculated by the database, partial payment, over-payment, items locked after payment, deleting referenced patient (409), prescription transaction rollback, minimum one item, inactive lab test, and patient data isolation.

### 17.3 User-interface tests

During development a headless-browser end-to-end run (47 checks) passed **47 / 47** with no browser console errors. It covered every page for five roles, form validation messages, success messages, confirmation before delete, and the main edge cases through the real UI. **This E2E script is not included in the repository**; the team should repeat the manual checks listed in TESTING_REPORT.md.

## 18. Team contribution

Each member's actual work, branch names, pull requests and commits are recorded in [TEAM_CONTRIBUTIONS.md](../TEAM_CONTRIBUTIONS.md), [CONTRIBUTION_TRACKER.csv](../CONTRIBUTION_TRACKER.csv) and [TASK_ASSIGNMENT.md](../TASK_ASSIGNMENT.md).

| Member | Module | Summary of work |
|---|---|---|
| _[Member 1]_ | Database & SQL | _[fill in]_ |
| _[Member 2]_ | Backend | _[fill in]_ |
| _[Member 3]_ | Frontend | _[fill in]_ |
| _[Member 4]_ | Integration, testing, deployment | _[fill in]_ |

## 19. Limitations

1. One room holds one patient at a time (no beds inside wards).
2. Bills are linked to appointments only, so room charges for an admission must be added manually as a bill item (the admission view shows the calculated room charges to help).
3. Lists return at most 1000 rows; there is no page-by-page pagination.
4. The login token is stored in the browser's localStorage, which is simple but less secure than HTTP-only cookies.
5. There is no "forgot password" email; the administrator resets passwords.
6. No appointment reminders (SMS/email).
7. Payments cannot be edited, refunded or deleted (by design, to protect financial history).
8. Designed for a single hospital.

## 20. Future enhancements

- Admission billing (automatic room charges on discharge) and insurance claims.
- Beds inside rooms/wards and bed-level occupancy.
- Pagination and export to PDF/Excel.
- Refund workflow with approval.
- Email/SMS appointment reminders and password reset.
- Pharmacy stock management.
- Audit log of who changed what.
- HTTP-only cookie sessions and two-factor authentication.

## 21. Conclusion

SmartCare Hospital Management System implements the team's 18-entity ERD as a normalized MySQL database and a working full-stack web application. The project demonstrates core DBMS concepts — keys, constraints, normalization, views, functions, stored procedures, triggers and transactions — and shows how they protect data integrity in realistic hospital scenarios such as double bookings, occupied rooms and over-payments. The automated tests at the database, API and interface levels confirm that invalid operations are rejected with clear messages. The project also follows a team workflow on GitHub and can be deployed online using Vercel, Render and a hosted MySQL database.
