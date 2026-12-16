# Testing Report – SmartCare Hospital Management System

This report lists the test cases, how to run them, and the results that were **actually
obtained** while the project was being built. The team should run them again on their own
computers before submission and update the "Team re-run" column.

**Test environment used during development:** Linux (WSL2), MySQL Server 8.0.46,
Node.js 24, Chromium (headless). Your Windows results should be the same, but please verify.

---

## 1. Summary

| Test suite | Where | How to run | Result during development | Team re-run |
|---|---|---|---|---|
| Database edge cases | `database/08_test_cases.sql` | Workbench → Execute all | **69 / 69 PASS** | ☐ |
| Database consistency checks | end of `08_test_cases.sql` | same | **5 / 5 PASS** | ☐ |
| Backend unit tests (validation) | `backend/tests/validators.test.js` | `npm test` | **12 / 12 pass** | ☐ |
| Backend API security tests (no DB) | `backend/tests/auth-and-roles.test.js` | `npm test` | **13 / 13 pass** | ☐ |
| Backend integration tests (real DB) | `backend/tests/integration.test.js` | `RUN_DB_TESTS=true npm test` | **23 / 23 pass** (48 total) | ☐ |
| Frontend production build | `frontend` | `npm run build` | **Success** | ☐ |
| Browser end-to-end checks | development tool script (not in repo) | – | **47 / 47 pass**, 0 browser console errors | Manual checklist in §5 |

`npm audit` reported **0 vulnerabilities** in both `backend` and `frontend` at the time of building.

---

## 2. Database edge-case tests (`08_test_cases.sql`)

Each test runs inside a transaction that is **rolled back**, so the sample data is not changed.
"ERROR" = the database must reject the statement; "OK" = it must accept it.

| # | Edge case | Expected | Enforced by |
|---|---|---|---|
| 1 | Duplicate username | ERROR | `uq_username` |
| 2 | Duplicate patient (name + DOB + phone) | ERROR | `uq_patient_identity` |
| 3 | Same name, different DOB | OK | – |
| 4 | Duplicate department name | ERROR | `uq_department_name` |
| 5 | Duplicate room number | ERROR | `uq_room_number` |
| 6 | Second medical record for one appointment | ERROR | `uq_record_appointment` |
| 7 | Second bill for one appointment | ERROR | `uq_bill_appointment` |
| 8 | Same medicine twice in a prescription | ERROR | `uq_prescription_medicine` |
| 9–12 | Invalid foreign keys (patient, doctor, department, medicine) | ERROR | FOREIGN KEY |
| 13 | Valid new appointment | OK | – |
| 14 | Doctor double booking | ERROR | `trg_appointment_before_insert` |
| 15 | Patient double booking | ERROR | `trg_appointment_before_insert` |
| 16 | Doctor on leave | ERROR | `trg_appointment_before_insert` |
| 17 | Appointment in the past | ERROR | `trg_appointment_before_insert` |
| 18 | Time outside 08:00–20:00 | ERROR | `chk_appointment_time` |
| 19 | Future appointment marked Completed | ERROR | `trg_appointment_before_update` |
| 20 | Cancelling frees the slot | OK | – |
| 21 | Admission into occupied room | ERROR | `trg_admission_before_insert` |
| 22 | Admission into room under maintenance | ERROR | `trg_admission_before_insert` |
| 23 | Patient already admitted | ERROR | `trg_admission_before_insert` |
| 24 | Future admission date | ERROR | `trg_admission_before_insert` |
| 25 | Admitted by inactive staff | ERROR | `trg_admission_before_insert` |
| 26 | Valid admission | OK | – |
| 27 | Discharge date before admission date | ERROR | `chk_admission_dates` |
| 28 | Discharged without discharge date | ERROR | `chk_admission_discharge` |
| 29 | Discharging an already discharged patient | ERROR | `sp_discharge_patient` |
| 30 | Valid discharge | OK | – |
| 31 | Re-opening a discharged admission | ERROR | `trg_admission_before_update` |
| 32 | Blank diagnosis | ERROR | `chk_record_diagnosis` |
| 33 | Missing (NULL) symptoms | ERROR | NOT NULL |
| 34 | Medical record for cancelled appointment | ERROR | `trg_medical_record_before_insert` |
| 35 | Medical record for future appointment | ERROR | `trg_medical_record_before_insert` |
| 36–37 | Prescription quantity 0 / negative | ERROR | `chk_prescription_qty` |
| 38 | `valid_until` before prescription date | ERROR | `chk_prescription_validity` |
| 39 | Negative medicine price | ERROR | `chk_medicine_price` |
| 40 | Ordering an inactive lab test | ERROR | `trg_lab_item_before_insert` |
| 41 | Ordering a non-existent lab test | ERROR | FOREIGN KEY |
| 42 | Adding a test to a completed lab order | ERROR | `trg_lab_item_before_insert` |
| 43 | Completed result without a value | ERROR | `chk_lab_item_result` |
| 44 | Negative lab test price | ERROR | `chk_lab_test_price` |
| 45–46 | Bill item negative quantity / price | ERROR | `chk_bill_item_qty`, `chk_bill_item_price` |
| 47 | Discount greater than bill total | ERROR | `trg_bill_before_update` |
| 48 | Changing items after a payment | ERROR | `trg_bill_item_before_insert` |
| 49 | Bill for a cancelled appointment | ERROR | `trg_bill_before_insert` |
| 50 | Wrong subtotal typed by hand is corrected | OK | `trg_bill_item_before_insert` |
| 51 | Partial payment | OK | – |
| 52 | Payment exceeding the balance | ERROR | `trg_payment_before_insert` |
| 53 | Payment on a fully paid bill | ERROR | `trg_payment_before_insert` |
| 54 | Zero payment | ERROR | `chk_payment_amount` |
| 55 | Payment for non-existent bill | ERROR | FOREIGN KEY |
| 56 | Card payment without reference | ERROR | `chk_payment_reference` |
| 57 | Duplicate transaction reference | ERROR | `uq_payment_reference` |
| 58 | Over-payment through the stored procedure | ERROR | `sp_record_payment` |
| 59 | Paying exactly the balance | OK | – |
| 60 | Editing a recorded payment | ERROR | `trg_payment_before_update` |
| 61–64 | Deleting a referenced department / patient / medicine / bill with payments | ERROR | `ON DELETE RESTRICT` |
| 65 | Deleting a payment | ERROR | `trg_payment_before_delete` |
| 66 | Deleting an unpaid bill also deletes its items | OK | `ON DELETE CASCADE` |
| 67 | Doctor account not linked to a doctor | ERROR | `chk_user_link` |
| 68 | Invalid role name | ERROR | `chk_user_link` / `chk_user_role` |
| 69 | Two accounts for one patient | ERROR | `uq_user_patient` |

**Consistency checks** (each must find 0 problem rows): bill total = sum of items;
net = total − discount; payment status matches payments; no bill over-paid;
occupied rooms ⇔ exactly one active admission. **All 5 PASS.**

---

## 3. Backend automated tests (`backend/tests`)

### 3.1 Validation unit tests – `validators.test.js` (no database)
Valid patient accepted; missing name / bad phone / bad gender reported; future date of birth;
invalid calendar date (2024-02-31); appointment outside working hours; prescription with no
items and quantity 0; same medicine twice; `valid_until` before prescription date; negative
bill price and discount above total; zero payment and missing card reference; doctor account
without doctor link and short password; completed lab result without value.

### 3.2 Authentication and authorization – `auth-and-roles.test.js` (no database)

| Test | Expected status |
|---|---|
| Health endpoint | 200 |
| No token | 401 |
| Invalid token | 401 |
| Login without username/password | 400 |
| Patient creates a doctor | 403 |
| Receptionist opens user accounts | 403 |
| Doctor records a payment | 403 |
| Staff deletes a patient | 403 |
| Patient views staff list | 403 |
| Receptionist writes a medical record | 403 |
| Invalid patient data | 400 with list of errors |
| Bill without items | 400 |
| Unknown route | 404 |

### 3.3 Integration tests – `integration.test.js` (real MySQL, `RUN_DB_TESTS=true`)
Wrong password (401); create patient (201); duplicate patient (409); duplicate username (409);
appointment with invalid patient (400); valid booking (201); doctor double booking (400);
doctor on leave (400); past date (400); medical record for future appointment (400);
admission into occupied room (400); setting an occupied room to Available (400);
bill with items – total 3500, net 3000 calculated by MySQL (201); partial payment →
"Partially Paid"; over-payment (400); adding items after payment (400); paying the rest →
"Paid"; deleting a patient with appointments (409); **transaction rollback** – a prescription
with one invalid medicine leaves nothing half-saved; last prescription item cannot be removed
(400); inactive lab test (400); patient sees only own appointments and gets 404 for another
patient's bill; dashboard statistics.

> These integration tests **add records** to the database (payments cannot be deleted by
> design). Reload the database (00 → 06) afterwards if you want the original sample data.

---

## 4. Frontend checks performed during development (headless browser)

The development tooling drove the real React app in a headless Chromium browser against the
real backend and database. The script itself is **not** part of the repository. 47 checks passed,
including: login validation and wrong password; all pages load for admin, receptionist, doctor,
lab staff and patient roles without errors; patient sees only own data and gets "Access denied"
on admin pages; add / duplicate / search / edit / delete-with-confirmation for patients; blocked
deletion of a referenced patient; appointment conflict, unavailable doctor and past-date errors;
occupied rooms not offered for admission; admit and discharge; medical record creation;
prescription with items, quantity 0 rejected, last item cannot be removed; lab results entry and
automatic order completion; bill with items, discount above total rejected, live total, database
totals; over-payment rejected, card payment without reference rejected, partial payment, bill
becomes "Partially Paid" and items lock; occupied room status locked; duplicate username rejected;
mobile layout.

**Known display note:** sidebar/dashboard icons are emoji characters. They display on Windows,
macOS and Android, but appeared as empty boxes in the Linux test browser, which had no emoji font.

## 5. Manual test checklist for the team (please tick on your own PC)

| # | Action | Expected | ✓ |
|---|---|---|---|
| 1 | Log in as `admin` / `Password@123` | Dashboard with statistics | ✓ |
| 2 | Log in with a wrong password | "Invalid username or password" | ✓ |
| 3 | Add a patient with an empty form | Red messages under required fields | ✓ |
| 4 | Add the same patient twice | "This patient is already registered" | ✓ |
| 5 | Book a doctor at an already-booked slot | "The doctor already has an appointment…" | ✓ |
| 6 | Book Dr. Zainab Ali (On Leave) | "…not available for appointments" | ✓ |
| 7 | Admit a patient; open Rooms | Room shows Occupied | ✓ |
| 8 | Discharge the patient | Room shows Available | ✓ |
| 9 | Create a bill with 2 items and a discount | Total and net calculated | ✓ |
| 10 | Pay more than the balance | "Payment amount exceeds the outstanding balance" | ✓ |
| 11 | Pay part of the balance | Bill becomes "Partially Paid" | ✓ |
| 12 | Delete patient "Ali Hassan" | "…other records depend on it" | ✓ |
| 13 | Log in as `patient.ali` | Only Ali's appointments/bills | ✓ |
| 14 | As patient, open `/users` in the address bar | "Access denied" | ✓ |
| 15 | Resize browser to phone width | Menu button (☰) and stacked tables | ✓ |
---

## 6. Additional Windows Testing – Moosa

**Testing environment:**
- Operating System: Windows
- Node.js: 26.13.1
- Database: MySQL
- Project: SmartCare Hospital Management System

### Database verification
- Database connection: Successful
- Expected tables: 18
- Tables found: 18
- Result: PASS

### Backend verification
- API root endpoint: HTTP 200 OK
- API response: SmartCare Hospital Management System API is running
- Patient endpoint: Authentication required
- Doctor endpoint: Authentication required
- Result: Initial checks successful

### Frontend integration verification
- Login: PASS
- Dashboard: PASS
- Patient list: PASS
- Doctor list: PASS
- Patient registration: PASS
- Appointment creation: PASS
- Logout: PASS

### Port configuration observation
Port 5000 was already occupied by a running Node.js process. The existing SmartCare API responded successfully on that port.

### Conclusion
Initial Windows environment testing and frontend integration checks were successful. Further automated backend testing, frontend production build verification and deployment checks remain pending.
## 7. Testing Documentation Maintenance

The testing documentation has been reviewed and updated
to include additional Windows environment verification
results and manual integration testing observations.

This section will be updated as further testing is completed.