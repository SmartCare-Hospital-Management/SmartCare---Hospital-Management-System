# Relational Schema — SmartCare Hospital Management System

Notation:
- **<u>attribute</u>** (also marked **PK**) = primary key
- *attribute* → table(column) = foreign key
- **UK** = unique key (candidate key)
- All primary keys are `INT AUTO_INCREMENT` surrogate keys.

Source of truth: `database/02_create_tables.sql`.

---

1. **DEPARTMENT** (<u>department_id</u>, department_name, location, description, contact_phone, status)
   - PK: department_id
   - UK: department_name

2. **ROOM** (<u>room_id</u>, *department_id*, room_number, room_type, floor_number, daily_rate, room_status)
   - PK: room_id
   - FK: department_id → DEPARTMENT(department_id)
   - UK: room_number

3. **DOCTOR** (<u>doctor_id</u>, *department_id*, doctor_name, specialization, phone, email, availability_status)
   - PK: doctor_id
   - FK: department_id → DEPARTMENT(department_id)
   - UK: email

4. **STAFF** (<u>staff_id</u>, *department_id*, staff_name, designation, phone, email, hire_date, employment_status)
   - PK: staff_id
   - FK: department_id → DEPARTMENT(department_id)
   - UK: email

5. **PATIENT** (<u>patient_id</u>, patient_name, date_of_birth, gender, phone, email, address, registration_date)
   - PK: patient_id
   - UK: (patient_name, date_of_birth, phone)

6. **USER_ACCOUNT** (<u>user_id</u>, username, password_hash, role, account_status, created_at, *patient_id*, *doctor_id*, *staff_id*)
   - PK: user_id
   - FK: patient_id → PATIENT(patient_id) (nullable)
   - FK: doctor_id → DOCTOR(doctor_id) (nullable)
   - FK: staff_id → STAFF(staff_id) (nullable)
   - UK: username; UK: patient_id; UK: doctor_id; UK: staff_id

7. **APPOINTMENT** (<u>appointment_id</u>, *patient_id*, *doctor_id*, appointment_date, appointment_time, status, reason)
   - PK: appointment_id
   - FK: patient_id → PATIENT(patient_id)
   - FK: doctor_id → DOCTOR(doctor_id)

8. **ADMISSION** (<u>admission_id</u>, *patient_id*, *room_id*, *doctor_id*, *admitted_by_staff_id*, admission_date, discharge_date, admission_reason, admission_status)
   - PK: admission_id
   - FK: patient_id → PATIENT(patient_id)
   - FK: room_id → ROOM(room_id)
   - FK: doctor_id → DOCTOR(doctor_id)
   - FK: admitted_by_staff_id → STAFF(staff_id)

9. **MEDICAL_RECORD** (<u>record_id</u>, *appointment_id*, diagnosis, symptoms, treatment_notes, record_date, follow_up_notes)
   - PK: record_id
   - FK: appointment_id → APPOINTMENT(appointment_id)
   - UK: appointment_id

10. **PRESCRIPTION** (<u>prescription_id</u>, *record_id*, prescription_date, instructions, valid_until, status)
    - PK: prescription_id
    - FK: record_id → MEDICAL_RECORD(record_id)

11. **PRESCRIPTION_ITEM** (<u>prescription_item_id</u>, *prescription_id*, *medicine_id*, dosage, frequency, duration, quantity)
    - PK: prescription_item_id
    - FK: prescription_id → PRESCRIPTION(prescription_id) (ON DELETE CASCADE)
    - FK: medicine_id → MEDICINE(medicine_id)
    - UK: (prescription_id, medicine_id)

12. **MEDICINE** (<u>medicine_id</u>, medicine_name, manufacturer, medicine_type, unit_price, description)
    - PK: medicine_id
    - UK: (medicine_name, manufacturer)

13. **LAB_TEST** (<u>lab_test_id</u>, test_name, description, test_price, preparation_notes, status)
    - PK: lab_test_id
    - UK: test_name

14. **LAB_ORDER** (<u>lab_order_id</u>, *record_id*, order_date, order_status, completion_date, remarks)
    - PK: lab_order_id
    - FK: record_id → MEDICAL_RECORD(record_id)

15. **LAB_ORDER_ITEM** (<u>lab_order_item_id</u>, *lab_order_id*, *lab_test_id*, result_date, result_value, result_notes, item_status)
    - PK: lab_order_item_id
    - FK: lab_order_id → LAB_ORDER(lab_order_id) (ON DELETE CASCADE)
    - FK: lab_test_id → LAB_TEST(lab_test_id)
    - UK: (lab_order_id, lab_test_id)

16. **BILL** (<u>bill_id</u>, *appointment_id*, bill_date, total_amount, discount_amount, net_amount, payment_status)
    - PK: bill_id
    - FK: appointment_id → APPOINTMENT(appointment_id)
    - UK: appointment_id

17. **BILL_ITEM** (<u>bill_item_id</u>, *bill_id*, item_description, quantity, unit_price, subtotal)
    - PK: bill_item_id
    - FK: bill_id → BILL(bill_id) (ON DELETE CASCADE)

18. **PAYMENT** (<u>payment_id</u>, *bill_id*, payment_date, amount, payment_method, transaction_reference, payment_status)
    - PK: payment_id
    - FK: bill_id → BILL(bill_id)
    - UK: transaction_reference (NULL allowed for cash payments)

---

## Foreign key summary

| Child table | FK column | Parent table | ON DELETE | ON UPDATE |
|---|---|---|---|---|
| room | department_id | department | RESTRICT | CASCADE |
| doctor | department_id | department | RESTRICT | CASCADE |
| staff | department_id | department | RESTRICT | CASCADE |
| user_account | patient_id | patient | RESTRICT | RESTRICT |
| user_account | doctor_id | doctor | RESTRICT | RESTRICT |
| user_account | staff_id | staff | RESTRICT | RESTRICT |
| appointment | patient_id | patient | RESTRICT | CASCADE |
| appointment | doctor_id | doctor | RESTRICT | CASCADE |
| admission | patient_id | patient | RESTRICT | CASCADE |
| admission | room_id | room | RESTRICT | CASCADE |
| admission | doctor_id | doctor | RESTRICT | CASCADE |
| admission | admitted_by_staff_id | staff | RESTRICT | CASCADE |
| medical_record | appointment_id | appointment | RESTRICT | CASCADE |
| prescription | record_id | medical_record | RESTRICT | CASCADE |
| prescription_item | prescription_id | prescription | **CASCADE** | CASCADE |
| prescription_item | medicine_id | medicine | RESTRICT | CASCADE |
| lab_order | record_id | medical_record | RESTRICT | CASCADE |
| lab_order_item | lab_order_id | lab_order | **CASCADE** | CASCADE |
| lab_order_item | lab_test_id | lab_test | RESTRICT | CASCADE |
| bill | appointment_id | appointment | RESTRICT | CASCADE |
| bill_item | bill_id | bill | **CASCADE** | CASCADE |
| payment | bill_id | bill | RESTRICT | CASCADE |

Total: 22 foreign keys.

## Extra indexes (besides PK / UK / FK indexes created automatically)

| Index | Table (columns) | Purpose |
|---|---|---|
| idx_doctor_name | doctor (doctor_name) | Search doctors by name |
| idx_staff_name | staff (staff_name) | Search staff by name |
| idx_patient_name | patient (patient_name) | Search patients by name |
| idx_patient_phone | patient (phone) | Search patients by phone |
| idx_appointment_doctor_slot | appointment (doctor_id, appointment_date, appointment_time) | Fast double-booking check |
| idx_appointment_date | appointment (appointment_date) | Daily schedule / dashboard |
| idx_appointment_status | appointment (status) | Filter by status |
| idx_admission_status | admission (admission_status) | Current admissions |
| idx_bill_status | bill (payment_status) | Unpaid bills |
| idx_payment_date | payment (payment_date) | Revenue reports |
