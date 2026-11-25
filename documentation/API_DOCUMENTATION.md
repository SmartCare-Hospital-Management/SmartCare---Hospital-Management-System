# API Documentation — SmartCare Hospital Management System

REST API built with **Node.js + Express.js**, data stored in **MySQL**.
Source: `backend/app.js`, `backend/routes/*.js`, `backend/controllers/*.js`, `backend/services/*.js`.

---

## 1. Base URL

| Environment | Base URL |
|---|---|
| Local (your computer) | `http://localhost:5000/api` |
| Production (Render) | `https://<your-render-app>.onrender.com/api` |

All request and response bodies are JSON. Send the header `Content-Type: application/json` with POST/PUT requests.

---

## 2. Authentication

1. Log in with `POST /api/auth/login` to receive a **JWT token**.
2. Send the token with every other request:

```
Authorization: Bearer <token>
```

- The token contains `user_id, username, role, display_name, patient_id, doctor_id, staff_id`.
- It expires after `JWT_EXPIRES_IN` (default **8h**, set in `.env`). After expiry the API returns **401** and the frontend logs the user out.
- Passwords are checked with **bcrypt**; the hash is never returned by the API.
- Accounts with `account_status = 'Inactive'` cannot log in (403).

### Roles

`admin`, `receptionist`, `doctor`, `staff` (medical staff: nurses, lab technicians, pharmacists), `patient`.
"Hospital team" below means admin + receptionist + doctor + staff. "All" means every role including patient.

### Patient-scoped data

For a user with role `patient`, these endpoints **only return the patient's own rows** (the backend adds `WHERE patient_id = <their id>`): patients, appointments, medical-records, prescriptions, lab-orders, bills, payments (both list and `GET /:id`). Asking for someone else's record returns **404**.

---

## 3. Access matrix (role × module)

R = read (list + get), C = create, U = update, D = delete. Exactly as enforced in `backend/routes`.

| Module | admin | receptionist | doctor | staff | patient |
|---|---|---|---|---|---|
| Users `/users` | R C U D | – | – | – | – |
| Departments | R C U D | R | R | R | – |
| Rooms | R C U D | R | R | R | – |
| Doctors | R C U D | R | R | R | – |
| Staff | R C U D | R | R | R | – |
| Patients | R C U D | R C U | R | R | R (own) |
| Appointments | R C U D | R C U D | R U | R | R (own) |
| Admissions | R C U D + discharge | R C U + discharge | R U + discharge | R C U + discharge | – |
| Medical records | R C U D | R | R C U | R | R (own) |
| Prescriptions (+ items) | R C U D | R | R C U D | R | R (own) |
| Medicines | R C U D | R | R | R C U | – |
| Lab tests (catalogue) | R C U D | R | R | R C U | – |
| Lab orders (+ items) | R C U D, results | R | R C U, results | R U, results | R (own) |
| Bills (+ items) | R C U D | R C U | – | – | R (own) |
| Payments | R C | R C | – | – | R (own) |
| Dashboard | ✓ | ✓ | ✓ | ✓ | ✓ (own stats) |

Payments have **no update or delete** endpoint (and the database blocks it with triggers).

---

## 4. Response format and status codes

Success:
- `GET` list → JSON array of rows (max 1000, newest/alphabetical first)
- `GET /:id` → one JSON object
- `POST` → `201 { "message": "... created successfully", "data": { ...new row } }`
- `PUT` → `200 { "message": "... updated successfully", "data": { ...updated row } }`
- `DELETE` → `200 { "message": "... deleted successfully" }`

Error: `{ "message": "Short explanation", "errors": ["all validation messages"] }` (`errors` only for validation failures).

| Code | Meaning in this API |
|---|---|
| 200 | OK |
| 201 | Created |
| 400 | Validation failed, a business rule from a trigger/procedure failed, invalid foreign key, or a CHECK constraint failed |
| 401 | Missing / invalid / expired token, or wrong username/password |
| 403 | Logged in, but the role is not allowed (or account inactive at login) |
| 404 | Record not found (or not yours, for patients) / unknown route |
| 409 | Duplicate value (UNIQUE key) or record cannot be deleted because other records depend on it |
| 500 | Unexpected server error |
| 503 | Backend cannot connect to MySQL |

### How MySQL errors are translated (`backend/middleware/errorHandler.js`)

| MySQL error | HTTP | Message returned |
|---|---|---|
| 1062 Duplicate entry | 409 | Friendly message per unique key, e.g. `uq_username` → "This username is already taken", `uq_patient_identity` → "This patient is already registered (same name, date of birth and phone)" |
| 1451 Row is referenced | 409 | "This record cannot be deleted because other records depend on it" |
| 1452 FK parent missing | 400 | "Invalid reference: the selected related record does not exist" |
| 3819 CHECK violated | 400 | Friendly message per constraint, e.g. `chk_payment_reference` → "Transaction reference is required for non-cash payments" |
| 1644 SIGNAL (trigger / procedure) | 400 | The trigger's own message, e.g. "The doctor already has an appointment at this date and time" |
| 1048 NULL in NOT NULL | 400 | "Required field missing: <column>" |
| 1265 / 1292 / 1366 / 1406 | 400 | "One of the values has an invalid format or is too long" |
| ECONNREFUSED, ER_ACCESS_DENIED_ERROR, ER_BAD_DB_ERROR, ETIMEDOUT, ENOTFOUND | 503 | "Cannot connect to the database. Please check the server configuration" |
| Invalid JSON body | 400 | "Request body is not valid JSON" |

---

## 5. Query parameters for lists

Every list endpoint (`GET /api/<module>`) accepts:

- `search` — partial text match (SQL `LIKE %text%`) on the module's search columns
- exact filters — `?column=value` for the module's filter columns

Example: `GET /api/appointments?status=Scheduled&doctor_id=6&search=Hira`

| Endpoint | `search` looks in | Exact filters |
|---|---|---|
| /departments | department_name, location | status |
| /rooms | room_number, room_type, department_name | room_status, room_type, department_id |
| /doctors | doctor_name, specialization, phone, email | department_id, availability_status |
| /staff | staff_name, designation, phone, email | department_id, employment_status |
| /patients | patient_name, phone, email | gender, patient_id |
| /users | username, linked_name | role, account_status |
| /appointments | patient_name, doctor_name, reason | status, doctor_id, patient_id, appointment_date |
| /admissions | patient_name, room_number, doctor_name, admission_reason | admission_status, room_id, patient_id |
| /medical-records | patient_name, doctor_name, diagnosis | patient_id, doctor_id, appointment_id |
| /prescriptions | patient_name, doctor_name, diagnosis | status, patient_id, record_id |
| /medicines | medicine_name, manufacturer | medicine_type |
| /lab-tests | test_name, description | status |
| /lab-orders | patient_name, doctor_name, remarks | order_status, patient_id, record_id |
| /bills | patient_name, doctor_name | payment_status, patient_id, appointment_id |
| /payments | patient_name, transaction_reference | payment_method, bill_id, patient_id, payment_status |

All values are sent to MySQL as **parameterized queries** (`?` placeholders), so SQL injection is not possible.

---

## 6. Endpoints

### 6.1 Health (no login needed)

| Method | Path | Description |
|---|---|---|
| GET | `/` (no `/api`) | `{ "message": "SmartCare Hospital Management System API is running" }` |
| GET | `/api/health` | `{ "status": "ok", "time": "..." }` |
| GET | `/api/health/db` | `{ "status": "ok", "database": "connected" }` or 503 |

### 6.2 Auth — `/api/auth`

| Method | Path | Roles | Body |
|---|---|---|---|
| POST | `/auth/login` | public | `username`*, `password`* |
| GET | `/auth/me` | any logged-in user | – |
| PUT | `/auth/change-password` | any logged-in user | `current_password`*, `new_password`* (min 8 chars) |

Login request / response:

```json
POST /api/auth/login
{ "username": "admin", "password": "Password@123" }

200
{
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": { "user_id": 1, "username": "admin", "role": "admin", "display_name": "Tariq Mahmood",
            "patient_id": null, "doctor_id": null, "staff_id": 7 }
}
```

Wrong password → `401 { "message": "Invalid username or password" }`. Missing fields → 400.

### 6.3 Dashboard — `/api/dashboard`

| Method | Path | Roles | Returns |
|---|---|---|---|
| GET | `/dashboard/stats` | all | Hospital team: `counts` (total_patients, available_doctors, appointments_today, upcoming_appointments, current_admissions, available_rooms, total_rooms, pending_lab_orders, total_revenue, outstanding_balance), `upcoming` (8 next appointments), `admissions` (8 current). Patient: `counts` (upcoming_appointments, medical_records, active_prescriptions, outstanding_balance) and own `upcoming`. |

### 6.4 Users — `/api/users` (admin only)

| Method | Path | Body |
|---|---|---|
| GET | `/users`, `/users/:id` | – (never returns password_hash; includes `linked_name`) |
| POST | `/users` | `username`* (3–50: letters, numbers, `.` `_`), `password`* (8–72), `role`* (admin/receptionist/doctor/staff/patient), `account_status` (Active/Inactive), `patient_id` (required if role patient), `doctor_id` (required if role doctor), `staff_id` (required if receptionist/staff, optional for admin) |
| PUT | `/users/:id` | same as POST but `password` optional (empty = keep current) |
| DELETE | `/users/:id` | – |

Rules: password stored as bcrypt hash; only the link matching the role is saved; an admin cannot delete or deactivate their **own** account (400); duplicate username → 409.

### 6.5 Departments — `/api/departments`

Roles: read = hospital team; create/update/delete = admin.
Body: `department_name`* (≤100), `location`, `description`, `contact_phone` (phone format), `status` (Active/Inactive).
List rows also include `doctor_count`, `staff_count`.

### 6.6 Rooms — `/api/rooms`

Roles: read = hospital team; create/update/delete = admin.
Body: `department_id`*, `room_number`* (≤10, unique), `room_type`* (General/Semi-Private/Private/ICU/Emergency), `floor_number` (0–50), `daily_rate`* (≥0), `room_status` (Available/Occupied/Maintenance).
Rules: a new room cannot be created as Occupied; a room with an admitted patient cannot be changed away from Occupied; a room without an admission cannot be set to Occupied (all 400). Rows include `department_name`.

### 6.7 Doctors — `/api/doctors`

Roles: read = hospital team; create/update/delete = admin.
Body: `department_id`*, `doctor_name`*, `specialization`*, `phone`*, `email` (unique), `availability_status` (Available/On Leave/Unavailable).

### 6.8 Staff — `/api/staff`

Roles: read = hospital team; create/update/delete = admin.
Body: `department_id`*, `staff_name`*, `designation`*, `phone`*, `email` (unique), `hire_date`* (not future), `employment_status` (Active/On Leave/Resigned).

### 6.9 Patients — `/api/patients`

Roles: read = all (patient: own record only); create/update = admin, receptionist; delete = admin.
Body: `patient_name`*, `date_of_birth`* (not future), `gender`* (Male/Female/Other), `phone`*, `email`, `address`, `registration_date` (not future, not before DOB).
Rows include `age` (from `fn_patient_age`). Duplicate name + DOB + phone → 409. Patient with appointments/admissions/account → delete 409.

```json
POST /api/patients
{ "patient_name": "Ayesha Siddiqui", "date_of_birth": "1998-03-14", "gender": "Female",
  "phone": "0333-1234567", "email": "ayesha@example.com", "address": "Johar Town, Lahore" }

201
{ "message": "Patient created successfully",
  "data": { "patient_id": 13, "patient_name": "Ayesha Siddiqui", "date_of_birth": "1998-03-14",
            "gender": "Female", "phone": "0333-1234567", "email": "ayesha@example.com",
            "address": "Johar Town, Lahore", "registration_date": "2026-11-25", "age": 28 } }
```

### 6.10 Appointments — `/api/appointments`

Roles: read = all (patient: own); create = admin, receptionist; update = admin, receptionist, doctor (e.g. a doctor marks an appointment Completed / No-Show); delete = admin, receptionist.
Body: `patient_id`*, `doctor_id`*, `appointment_date`*, `appointment_time`* (HH:MM, 08:00–20:00), `status` (Scheduled/Completed/Cancelled/No-Show), `reason` (≤255).
Rows come from `vw_appointment_details` (patient_name, doctor_name, specialization, department_name, record_id, bill_id).

Database rules (400 with message): past date for Scheduled, doctor not Available, doctor double booking, patient double booking, future appointment marked Completed/No-Show, cancelling an appointment that has a medical record. Cancelled appointments free their time slot.

```json
POST /api/appointments
{ "patient_id": 5, "doctor_id": 6, "appointment_date": "2026-11-26", "appointment_time": "10:00" }

400
{ "message": "The doctor already has an appointment at this date and time" }
```

### 6.11 Admissions — `/api/admissions`

| Method | Path | Roles | Body |
|---|---|---|---|
| GET | `/admissions`, `/admissions/:id` | hospital team | – |
| POST | `/admissions` | admin, receptionist, staff | `patient_id`*, `room_id`*, `doctor_id`*, `admitted_by_staff_id`*, `admission_date`* (not future), `admission_reason`* |
| PUT | `/admissions/:id` | admin, receptionist, doctor, staff | `doctor_id`*, `admission_reason`* (only these can change) |
| POST | `/admissions/:id/discharge` | admin, receptionist, doctor, staff | `discharge_date`* (not future) |
| DELETE | `/admissions/:id` | admin | – |

Rows come from `vw_admission_details` (includes `days_stayed`, `room_charges`). Discharge calls the stored procedure `sp_discharge_patient` (transaction). Database rules: room Occupied/Maintenance, patient already admitted, inactive staff, discharge before admission date, already discharged (all 400). Admitting sets the room Occupied; discharge/delete sets it Available.

```json
POST /api/admissions/3/discharge
{ "discharge_date": "2026-11-25" }

200 { "message": "Patient discharged successfully", "data": { ...admission row, "admission_status": "Discharged" } }
```

### 6.12 Medical records — `/api/medical-records`

Roles: read = all (patient: own); create/update = admin, doctor; delete = admin.
POST body: `appointment_id`*, `diagnosis`* (≤255, not blank), `symptoms`* (≤500, not blank), `treatment_notes`, `record_date` (not future), `follow_up_notes`.
PUT body: `diagnosis`*, `symptoms`*, `treatment_notes`, `record_date`, `follow_up_notes` (appointment cannot change).
Rules: one record per appointment (409); not for cancelled or future appointments (400); creating a record marks the appointment Completed.

### 6.13 Prescriptions — `/api/prescriptions`

| Method | Path | Roles | Body |
|---|---|---|---|
| GET | `/prescriptions` | all (patient: own) | – |
| GET | `/prescriptions/:id` | all (patient: own) | returns prescription + `items` (with medicine_name, medicine_type, unit_price) |
| POST | `/prescriptions` | admin, doctor | `record_id`*, `prescription_date`, `valid_until` (≥ prescription date), `instructions` (≤500), `status`, `items`* (≥1) |
| PUT | `/prescriptions/:id` | admin, doctor | `status`* (Active/Completed/Cancelled), `valid_until`, `instructions` |
| DELETE | `/prescriptions/:id` | admin, doctor | deletes prescription and its items |
| POST | `/prescriptions/:id/items` | admin, doctor | one item |
| DELETE | `/prescriptions/:id/items/:itemId` | admin, doctor | refused (400) if it is the last item |

Item fields: `medicine_id`*, `dosage`*, `frequency`*, `duration`* (each ≤50), `quantity`* (integer 1–1000). The same medicine cannot appear twice.
POST saves the prescription and all items in **one transaction** — if any item is invalid, nothing is saved.

```json
POST /api/prescriptions
{ "record_id": 8, "valid_until": "2026-12-10", "instructions": "After meals",
  "items": [ { "medicine_id": 1, "dosage": "1 tablet", "frequency": "Twice a day", "duration": "5 days", "quantity": 10 } ] }

201 { "message": "Prescription created successfully", "data": { "prescription_id": 7, ..., "items": [ ... ] } }
```

### 6.14 Medicines — `/api/medicines`

Roles: read = hospital team; create/update = admin, staff; delete = admin.
Body: `medicine_name`*, `manufacturer`*, `medicine_type`* (Tablet/Capsule/Syrup/Injection/Ointment/Drops/Inhaler/Other), `unit_price`* (≥0), `description`. Name + manufacturer must be unique. Medicines used in prescriptions cannot be deleted (409).

### 6.15 Lab tests — `/api/lab-tests`

Roles: read = hospital team; create/update = admin, staff; delete = admin.
Body: `test_name`* (unique), `test_price`* (≥0), `description`, `preparation_notes`, `status` (Active/Inactive). Inactive tests cannot be ordered.

### 6.16 Lab orders — `/api/lab-orders`

| Method | Path | Roles | Body |
|---|---|---|---|
| GET | `/lab-orders` | all (patient: own) | rows include `test_count`, `completed_count` |
| GET | `/lab-orders/:id` | all (patient: own) | order + `items` (from `vw_lab_results`) |
| POST | `/lab-orders` | admin, doctor | `record_id`*, `order_date` (not future), `remarks`, `items`* (≥1, each `lab_test_id`*; no duplicates) |
| PUT | `/lab-orders/:id` | admin, doctor, staff | `order_status`* (Pending/In Progress/Completed/Cancelled), `remarks` |
| DELETE | `/lab-orders/:id` | admin | deletes order and its items |
| POST | `/lab-orders/:id/items` | admin, doctor | `lab_test_id`* |
| PUT | `/lab-orders/:id/items/:itemId` | admin, doctor, staff | enter result: `item_status`* (Pending/Completed/Cancelled), `result_value` (required if Completed), `result_date` (not future; defaults to today when Completed), `result_notes` |
| DELETE | `/lab-orders/:id/items/:itemId` | admin, doctor | refused if it is the last test |

Rules: inactive test, test added to a completed/cancelled order (400); when no test is Pending any more and at least one is Completed, the database marks the order Completed. Setting `order_status` to Completed by hand fills `completion_date` with today if empty.

### 6.17 Bills — `/api/bills`

| Method | Path | Roles | Body |
|---|---|---|---|
| GET | `/bills` | admin, receptionist, patient (own) | rows from `vw_bill_summary` incl. `paid_amount`, `balance_due` |
| GET | `/bills/:id` | admin, receptionist, patient (own) | bill + `items` + `payments` |
| POST | `/bills` | admin, receptionist | `appointment_id`*, `bill_date` (not future), `discount_amount` (≥0, ≤ items total), `items`* (≥1) |
| PUT | `/bills/:id` | admin, receptionist | `bill_date`*, `discount_amount`* |
| DELETE | `/bills/:id` | admin | refused (409) if the bill has payments |
| POST | `/bills/:id/items` | admin, receptionist | one item |
| DELETE | `/bills/:id/items/:itemId` | admin, receptionist | refused if last item |

Item fields: `item_description`* (≤150), `quantity`* (integer 1–1000), `unit_price`* (≥0).
`total_amount`, `net_amount`, `subtotal` and `payment_status` are **calculated by the database** — values sent by the client for these are ignored. Bill + items + discount are saved in one transaction. Rules: one bill per appointment (409), no bill for a cancelled appointment (400), items cannot change after a payment (400), bill amount cannot drop below the amount already paid (400).

```json
POST /api/bills
{ "appointment_id": 9, "discount_amount": 500,
  "items": [ { "item_description": "Consultation", "quantity": 1, "unit_price": 2000 },
             { "item_description": "Medicines", "quantity": 2, "unit_price": 250 } ] }

201 { "message": "Bill created successfully",
      "data": { "bill_id": 8, "total_amount": 2500, "discount_amount": 500, "net_amount": 2000,
                "paid_amount": 0, "balance_due": 2000, "payment_status": "Unpaid", "items": [ ... ] } }
```

### 6.18 Payments — `/api/payments`

| Method | Path | Roles | Body |
|---|---|---|---|
| GET | `/payments`, `/payments/:id` | admin, receptionist, patient (own) | rows from `vw_payment_details` |
| POST | `/payments` | admin, receptionist | `bill_id`*, `amount`* (> 0), `payment_method`* (Cash/Card/Bank Transfer/JazzCash/EasyPaisa), `transaction_reference` (required unless Cash, unique, ≤50) |

POST calls the stored procedure `sp_record_payment`, which locks the bill row in a transaction. Partial payments are allowed; payment above the outstanding balance or on a fully paid bill → 400; duplicate reference → 409; unknown bill → 400 "Bill not found". The bill's `payment_status` becomes Partially Paid / Paid automatically.

```json
POST /api/payments
{ "bill_id": 3, "amount": 2500, "payment_method": "Cash" }

400 { "message": "Payment amount exceeds the outstanding balance" }
```

---

## 7. Testing the API quickly

- Automated: `cd backend && npm test` (unit + permission tests; add `RUN_DB_TESTS=true` to also run the MySQL integration tests — see `backend/tests/integration.test.js`).
- Manual: use Postman / Thunder Client (VS Code extension) or `curl`:

```bash
curl -X POST http://localhost:5000/api/auth/login -H "Content-Type: application/json" -d "{\"username\":\"admin\",\"password\":\"Password@123\"}"
curl http://localhost:5000/api/patients -H "Authorization: Bearer <token>"
```
