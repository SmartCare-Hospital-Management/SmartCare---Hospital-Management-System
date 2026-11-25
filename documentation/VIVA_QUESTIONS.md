# Viva Preparation — SmartCare Hospital Management System

Short, clear answers based on **this** project. File names refer to the project folders (`database/`, `backend/`, `frontend/`).

---

## A. Project overview

**1. What is your project?**
SmartCare Hospital Management System: a web application with a MySQL database that manages patients, doctors, departments, staff, rooms, appointments, admissions, medical records, prescriptions, medicines, lab tests/orders/results, bills and payments.

**2. What problem does it solve?**
Hospitals that use paper or separate systems get duplicate data, errors, delays and cannot find accurate patient information. SmartCare keeps everything in one central database with rules that stop wrong data.

**3. How many entities/tables are there?**
18: department, room, doctor, staff, patient, user_account, appointment, admission, medical_record, prescription, prescription_item, medicine, lab_test, lab_order, lab_order_item, bill, bill_item, payment.

**4. Who are the users?**
Five roles: admin, receptionist, doctor, staff (nurse / lab technician / pharmacist) and patient.

**5. What is your technology stack?**
React.js (frontend), HTML/CSS, JavaScript, Node.js + Express.js (backend), MySQL 8 (database), Git & GitHub, Vercel (frontend hosting), Render (backend hosting) and a hosted MySQL service.

---

## B. Keys and relationships

**6. What is a primary key? Give an example.**
A column that uniquely identifies each row and cannot be NULL. Example: `patient_id` in `patient` (`pk_patient`).

**7. What is a foreign key? Give an example.**
A column that refers to the primary key of another table. Example: `appointment.patient_id` references `patient.patient_id` (`fk_appointment_patient`). MySQL rejects an appointment for a patient that doesn't exist.

**8. What is a candidate key / unique key in your project?**
A column (or set of columns) that could also identify a row. Examples: `user_account.username` (`uq_username`), `room.room_number`, and the composite key `(patient_name, date_of_birth, phone)` in `patient` (`uq_patient_identity`).

**9. What is a composite key?**
A key made of more than one column, e.g. `uq_prescription_medicine (prescription_id, medicine_id)` so the same medicine is not added twice to one prescription.

**10. What is a surrogate key and why did you use it?**
An artificial key with no business meaning, such as `AUTO_INCREMENT` ids. It is short, never changes, and makes joins and foreign keys simple.

**11. What is cardinality?**
How many rows of one entity relate to rows of another. Example: one doctor has 0..* appointments; one appointment has 0..1 medical record; one prescription has 1..* prescription items.

**12. How did you implement a 1 : 0..1 relationship?**
By putting a foreign key with a UNIQUE constraint on the child. Example: `medical_record.appointment_id` is UNIQUE, so one appointment can have at most one medical record. Same for `bill.appointment_id`.

**13. Why is `medical_record.appointment_id` UNIQUE?**
Each appointment (one visit) produces exactly one medical record. UNIQUE stops a second record for the same visit (test: "Second medical record for the same appointment is rejected").

**14. How did you resolve many-to-many relationships?**
With associative (junction) tables: Prescription ↔ Medicine through `prescription_item`, Lab_Order ↔ Lab_Test through `lab_order_item`. Each junction row also stores extra data (dosage, quantity, result).

**15. What is the difference between a strong and a weak entity? Do you have weak entities?**
A strong entity can be identified by its own key; a weak entity depends on its owner. Conceptually `prescription_item`, `lab_order_item` and `bill_item` are weak (they have no meaning without their parent document). We gave them their own surrogate key for simplicity, and used `ON DELETE CASCADE` to show their dependence.

**16. Which relationships in the ERD did you change and why?**
The cardinality labels in the drawing were placed at the opposite ends of some lines. We implemented the standard meaning (the table holding the foreign key is the "many" side). All changes are listed in `documentation/ERD_EXPLANATION.md`.

---

## C. Normalization

**17. What is normalization?**
Organizing tables to reduce duplicate data and avoid insert/update/delete anomalies.

**18. What is 1NF? How does your database satisfy it?**
Each column holds one atomic value and there are no repeating groups. Medicines on a prescription are separate rows in `prescription_item`, not columns like medicine1, medicine2.

**19. What is 2NF?**
1NF + no partial dependency (no non-key column depends on only part of a composite primary key). Our tables have single-column primary keys, so partial dependency cannot occur.

**20. What is 3NF?**
2NF + no transitive dependency (non-key column depending on another non-key column). Example: we don't store `department_name` inside `doctor`; we store only `department_id`.

**21. What is BCNF?**
Every determinant is a candidate key. Our tables meet BCNF in practice: the only determinants are primary keys and the unique keys.

**22. `bill.total_amount` can be calculated from `bill_item`. Doesn't that break normalization?**
It is a derived attribute kept from the ERD for fast reading. To avoid anomalies, users never type it: triggers (`trg_bill_item_after_insert/update/delete`) recalculate it, and `chk_bill_net` forces `net_amount = total_amount - discount_amount`.

**23. What is a derived attribute? Give examples.**
A value calculated from other data: patient age (`fn_patient_age`), `bill_item.subtotal`, `bill.net_amount`, `days_stayed` in `vw_admission_details`. Age is not stored because it changes every year.

---

## D. Constraints

**24. Which types of constraints did you use?**
PRIMARY KEY, FOREIGN KEY, UNIQUE, NOT NULL, DEFAULT and CHECK, plus triggers for complex rules.

**25. Give examples of CHECK constraints.**
`chk_appointment_time` (08:00–20:00), `chk_prescription_qty` (1–1000), `chk_medicine_price` (≥ 0), `chk_admission_dates` (discharge ≥ admission), `chk_payment_amount` (> 0), `chk_payment_reference` (non-cash needs a reference).

**26. What does `chk_user_link` do?**
It makes sure a user account is linked correctly to its role: a patient account must have `patient_id`, a doctor account must have `doctor_id`, receptionist/staff accounts must have `staff_id`, and admin cannot be linked to a patient or doctor.

**27. Why do the user_account foreign keys use RESTRICT instead of CASCADE?**
MySQL does not allow a CHECK constraint on columns used by a CASCADE / SET NULL foreign-key action. Since `chk_user_link` uses those columns, the FKs use RESTRICT.

**28. What is the difference between ON DELETE RESTRICT and ON DELETE CASCADE?**
RESTRICT blocks deleting a parent that still has children (e.g. a patient with appointments). CASCADE deletes the children automatically (e.g. deleting a bill deletes its bill items).

**29. Where did you use CASCADE and why?**
Only for line items: `prescription_item`, `lab_order_item`, `bill_item`. They have no meaning without the parent. Main records use RESTRICT so important history is never lost by accident.

**30. Give examples of DEFAULT values.**
`appointment.status` defaults to 'Scheduled', `lab_order.order_status` to 'Pending', `bill.payment_status` to 'Unpaid', `patient.registration_date` to `CURRENT_DATE`, `user_account.created_at` to `CURRENT_TIMESTAMP`.

**31. Why can't a CHECK constraint prevent appointments in the past?**
MySQL CHECK constraints cannot use non-deterministic functions like `CURDATE()`. So we used a trigger (`trg_appointment_before_insert`).

---

## E. Views, functions and procedures

**32. What is a view? Which views did you create?**
A saved SELECT query that behaves like a virtual table. We have 9, e.g. `vw_appointment_details`, `vw_bill_summary`, `vw_current_admissions`, `vw_lab_results`.

**33. Why does the backend read lists from views?**
Views join the tables so the user sees names (patient, doctor, room) instead of IDs, and the join logic is written once in the database. Example: `vw_bill_summary` also calculates `paid_amount` and `balance_due`.

**34. What is the difference between a stored procedure and a function?**
A function returns one value and can be used inside a SELECT (e.g. `fn_bill_balance(bill_id)`). A procedure is called with CALL, can run many statements, use transactions and return result sets (e.g. `CALL sp_record_payment(...)`).

**35. Name your functions.**
`fn_patient_age`, `fn_bill_paid`, `fn_bill_balance`, `fn_payment_status`.

**36. Name your procedures.**
`sp_book_appointment`, `sp_discharge_patient`, `sp_record_payment`, `sp_patient_history`, `sp_doctor_schedule`.

**37. Why is `DELIMITER $$` used in the SQL files?**
Procedure and trigger bodies contain semicolons. Changing the delimiter to `$$` tells MySQL Workbench that the whole CREATE statement ends at `$$`, not at the first `;`.

---

## F. Triggers

**38. What is a trigger?**
SQL code that runs automatically before or after an INSERT, UPDATE or DELETE on a table.

**39. Difference between BEFORE and AFTER triggers? Give examples.**
BEFORE runs before the row is saved: it can check or change the new values (`trg_bill_item_before_insert` sets `subtotal`, `trg_appointment_before_insert` blocks conflicts). AFTER runs after saving: used to update other tables (`trg_admission_after_insert` marks the room Occupied).

**40. How do you prevent double booking of a doctor?**
`trg_appointment_before_insert` (and `..._before_update`) checks if the same doctor already has an appointment at the same date and time that is not Cancelled. If yes, it raises `SIGNAL SQLSTATE '45000'` with the message "The doctor already has an appointment at this date and time". The same check is done for the patient.

**41. Why do the triggers ignore Cancelled appointments?**
A cancelled appointment frees the time slot so another patient can book it. A plain UNIQUE constraint on (doctor, date, time) could not ignore cancelled rows, so we used a trigger.

**42. How do room statuses change automatically?**
`trg_admission_after_insert` sets the room to Occupied; `trg_admission_after_update` sets it to Available when the patient is discharged; `trg_admission_after_delete` frees it if an active admission is deleted.

**43. How do you stop admitting a patient to an occupied room?**
`trg_admission_before_insert` reads the room status and signals an error if it is Occupied or Maintenance. It also blocks a patient who is already admitted and an inactive staff member.

**44. How do bill totals always stay correct?**
`bill_item` triggers set `subtotal = quantity * unit_price` and, after every insert/update/delete, recalculate `bill.total_amount` from the sum of items. `trg_bill_before_update` recalculates `net_amount` and `payment_status`. CHECK constraints double-check these values.

**45. How is over-payment prevented?**
Twice: `sp_record_payment` locks the bill and compares the amount with the balance, and `trg_payment_before_insert` checks again for any direct INSERT. Message: "Payment amount exceeds the outstanding balance".

**46. How are partial payments handled?**
A bill can have many payments (Bill 1 — 0..* Payment). After each payment `trg_payment_after_insert` updates `payment_status` using `fn_payment_status`: Unpaid, Partially Paid or Paid.

**47. Why can't payments be edited or deleted?**
Payments are financial history. `trg_payment_before_update` and `trg_payment_before_delete` block changes so records cannot be altered to hide money. Bill items are also locked once a payment exists.

**48. What happens when a medical record is created?**
`trg_medical_record_before_insert` blocks records for cancelled or future appointments, and `trg_medical_record_after_insert` marks the appointment Completed.

**49. When does a lab order become Completed?**
`trg_lab_item_after_update` checks if no tests are still Pending (and at least one is Completed); then it sets the order to Completed with the latest result date.

---

## G. Transactions

**50. What is a transaction?**
A group of SQL statements treated as one unit: either all succeed (COMMIT) or none are saved (ROLLBACK).

**51. Explain ACID.**
Atomicity (all or nothing), Consistency (rules are never broken), Isolation (transactions don't disturb each other), Durability (committed data survives a crash). InnoDB tables provide ACID.

**52. Where did you use transactions?**
`sp_discharge_patient` and `sp_record_payment` in MySQL; in the backend, creating a prescription with medicines, a lab order with tests, and a bill with items (`withTransaction` in `backend/config/db.js`). If one medicine is invalid, the whole prescription is rolled back (tested in `integration.test.js`).

**53. What does `SELECT ... FOR UPDATE` do in `sp_record_payment`?**
It locks the bill row until the transaction ends, so two cashiers cannot pay the same bill at the same moment and together exceed the balance.

**54. What does `DECLARE EXIT HANDLER FOR SQLEXCEPTION ... ROLLBACK; RESIGNAL;` do?**
If any error happens inside the procedure, it rolls back the transaction and then passes the original error message back to the caller.

**55. Why does `08_test_cases.sql` roll back every test?**
So running the tests never changes the sample data. Each test runs inside START TRANSACTION … ROLLBACK, and only the PASS/FAIL result is saved in a temporary table.

**56. Why are successful calls of `sp_discharge_patient` / `sp_record_payment` not used as "OK" tests?**
These procedures start and COMMIT their own transaction. Starting a transaction inside the test's transaction commits it, so the change would be saved permanently. Only calls that are expected to fail are tested; successful cases are tested with plain UPDATE/INSERT statements.

---

## H. Indexes, joins and queries

**57. What is an index and which ones did you create?**
A structure that makes searching faster. Examples: `idx_patient_name`, `idx_patient_phone`, `idx_doctor_name`, `idx_appointment_doctor_slot (doctor_id, appointment_date, appointment_time)`, `idx_bill_status`. MySQL also indexes every PK, UNIQUE and FK automatically.

**58. Why is `idx_appointment_doctor_slot` useful?**
The double-booking trigger searches by doctor, date and time on every booking. This composite index makes that search fast.

**59. Explain INNER JOIN vs LEFT JOIN with an example.**
INNER JOIN returns only matching rows (doctors with their department). LEFT JOIN returns all rows from the left table even without a match: in `07_demo_queries.sql` B3, every patient is listed with their appointment count, including patients with zero.

**60. Give an example of GROUP BY with HAVING.**
`07_demo_queries.sql` C3: doctors with more than one appointment — `GROUP BY d.doctor_id HAVING COUNT(*) > 1`.

**61. Give an example of a subquery.**
D1: patients who were never admitted — `WHERE patient_id NOT IN (SELECT patient_id FROM admission)`.

---

## I. Security and backend

**62. How are passwords stored?**
As bcrypt hashes in `user_account.password_hash` (bcryptjs, cost 10). Plain passwords are never stored or returned by the API.

**63. Why bcrypt instead of simple hashing like MD5?**
bcrypt adds a random salt and is deliberately slow, so stolen hashes are very hard to crack. MD5 is fast and has known weaknesses.

**64. How does login work (JWT)?**
`POST /api/auth/login` checks the password with `bcrypt.compare`. If correct, the server signs a JSON Web Token containing user_id, role and linked ids, with an expiry (`JWT_EXPIRES_IN`, default 8h). The frontend sends it in the header `Authorization: Bearer <token>`; `authenticate` middleware verifies it with `JWT_SECRET`.

**65. How does role-based access work?**
Each route uses `authorize(...)` middleware with allowed roles (`backend/routes/*.js`, roles in `backend/config/roles.js`). Wrong role → 403. The frontend hides buttons using `frontend/src/config/permissions.js`, but the backend is what enforces it.

**66. How do patients see only their own data?**
For patient users, `patientScope()` adds `WHERE patient_id = <their id>` to list and detail queries for appointments, records, prescriptions, lab orders, bills and payments. Asking for another patient's bill returns 404.

**67. How is SQL injection prevented?**
All values are sent as `?` placeholders (parameterized queries) using mysql2, e.g. `pool.query('SELECT ... WHERE username = ?', [username])`. Table and column names come only from code, never from user input.

**68. How are MySQL errors shown to the user?**
`backend/middleware/errorHandler.js` converts MySQL error numbers into clear messages and HTTP codes: 1062 duplicate → 409, 1451 referenced row → 409, 1452 invalid reference → 400, 3819 CHECK → 400, 1644 trigger SIGNAL → 400 with the trigger's message.

**69. Why validate in the frontend, backend AND database?**
Frontend: instant feedback. Backend: protects the API from tools like Postman. Database: final guarantee that bad data is never saved, whatever program writes to it.

**70. What is middleware in Express?**
A function that runs before the route handler, e.g. `express.json()` (reads JSON body), `cors()`, `authenticate`, `authorize`, `validate`, and `errorHandler` at the end.

**71. What is REST? Give examples from your API.**
An API style using URLs for resources and HTTP methods for actions: `GET /api/patients` (list), `POST /api/patients` (create), `PUT /api/patients/5` (update), `DELETE /api/patients/5` (delete).

**72. What are environment variables and why use them?**
Settings stored outside the code in `.env` (DB_HOST, DB_PASSWORD, JWT_SECRET, CORS_ORIGIN). Passwords are never pushed to GitHub; `.env` is in `.gitignore`, and only `.env.example` is shared.

**73. What is CORS?**
A browser rule that blocks a website from calling an API on another domain unless the API allows it. Our backend allows only the addresses in `CORS_ORIGIN` (e.g. `http://localhost:5173` or the Vercel URL).

---

## J. Frontend

**74. What is a React component? Give examples.**
A reusable piece of UI written as a function. Examples: `CrudPage`, `DataTable`, `Modal`, `ConfirmDialog`, `StatusBadge`.

**75. What is state in React?**
Data that can change and causes the screen to re-render, created with `useState` (e.g. the list of rows, the form values, error messages).

**76. Why did you build a generic `CrudPage` component?**
All modules need list, search, filter, add, edit and delete. One component configured with columns and fields avoids repeating the same code 15 times.

**77. How does the frontend know the backend URL?**
From `VITE_API_URL` in `frontend/.env` (local) or Vercel environment variables (production). Vite puts it into the build.

**78. What is `AuthContext`?**
A React context that stores the logged-in user and provides `login` and `logout` to every page.

---

## K. Git, GitHub and deployment

**79. Why use Git branches?**
Each member works on their own feature branch (e.g. `feature/patient-management`) without breaking `main`, then merges through a pull request after review.

**80. What is a pull request?**
A request on GitHub to merge a branch into `main`. Teammates can review the changes before merging.

**81. What is a merge conflict and how do you fix it?**
When two people change the same lines. Git marks the conflict in the file; you edit it to the correct version, then `git add` and `git commit`.

**82. How can the instructor verify each member's work?**
GitHub → Insights → Contributors, the commit history (`git log --author`), and the pull requests, plus `TEAM_CONTRIBUTIONS.md` and `CONTRIBUTION_TRACKER.csv`.

**83. Where is each part deployed?**
Frontend on Vercel (root folder `frontend`), backend on Render (root folder `backend`, start command `npm start`), database on a hosted MySQL provider.

**84. Why isn't MySQL hosted on Render?**
Render does not provide a native managed MySQL database, so we use an external MySQL service and give Render its host, port, user and password as environment variables.

**85. Why is SSL needed for the hosted database?**
The connection goes over the internet; SSL encrypts it so passwords and patient data cannot be read in transit. Set `DB_SSL=true` and provide the provider's CA certificate in `DB_SSL_CA`.

**86. What is the difference between localhost and the deployed URL?**
`localhost` means "this computer" and works only on your machine. Deployed URLs (e.g. `https://...vercel.app`, `https://...onrender.com`) are public. In production, `VITE_API_URL` and `CORS_ORIGIN` must use the deployed URLs.

---

## L. Testing

**87. How did you test the database?**
`database/08_test_cases.sql` runs 69 edge-case tests (expected ERROR or OK) and 5 consistency checks. All passed on MySQL 8.0.

**88. How did you test the backend?**
`npm test` (Node's built-in test runner): 25 tests without a database (validation + authentication/authorization), 48 in total with `RUN_DB_TESTS=true` including integration tests against MySQL.

**89. Give three edge cases and how the system reacts.**
(1) Booking Dr. Zainab Ali who is On Leave → "The selected doctor is not available for appointments". (2) Paying 2500 on a bill with 2000 balance → "Payment amount exceeds the outstanding balance". (3) Deleting a patient who has appointments → "This record cannot be deleted because other records depend on it".

**90. What are the limitations of your project?**
One patient per room, bills only per appointment (room charges added manually), max 1000 rows per list, JWT in localStorage, no password-reset email, no reminders, payments cannot be refunded, single hospital.
