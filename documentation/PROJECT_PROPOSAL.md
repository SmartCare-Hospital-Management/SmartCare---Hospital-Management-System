# Project Proposal — SmartCare Hospital Management System

**Course:** Database Management Systems (Lab)
**Program:** BSCS, University of the Punjab, Lahore
**Group members:** _[Name — Roll No.]_ · _[Name — Roll No.]_ · _[Name — Roll No.]_ · _[Name — Roll No.]_
**Instructor:** _[Instructor name]_
**Date:** _[Submission date]_

---

## 1. Title

**SmartCare Hospital Management System** — a centralized, database-driven web application for managing hospital operations.

## 2. Problem statement

Hospitals frequently rely on manual record-keeping and disconnected systems to manage patient information, doctor schedules, appointments, medical records, and billing. This causes data duplication, paperwork, human errors, delays, and difficulty accessing accurate patient information.

SmartCare aims to solve these problems through a centralized database-driven hospital management platform.

## 3. Objectives

1. Design a normalized relational database (18 entities) for core hospital operations.
2. Enforce data integrity with primary keys, foreign keys, UNIQUE, NOT NULL, CHECK constraints and triggers.
3. Build a web application so staff can add, view, update, search and delete records.
4. Provide role-based access for Administrator, Receptionist, Doctor, Medical Staff and Patient.
5. Handle real-world edge cases: double bookings, occupied rooms, over-payments and invalid data.
6. Collaborate as a team using Git and GitHub, then deploy the application online.

## 4. Scope

**Included:** patients, doctors, departments, staff, rooms, appointments, admissions/discharge, medical records, prescriptions, medicines, laboratory tests/orders/results, billing, bill items, payments (including partial payments), user accounts and login.

**Not included:** insurance claims, inventory/stock control, payroll, online video consultation, SMS/email reminders, multiple hospital branches.

## 5. Users

| User | Main tasks |
|---|---|
| Administrator | Manages everything, including user accounts and hospital setup |
| Receptionist | Registers patients, books appointments, admits patients, billing and payments |
| Doctor | Views appointments, writes medical records, prescriptions and lab orders |
| Medical Staff | Nurses / lab technicians / pharmacists: admissions, lab results, medicines |
| Patient | Views own appointments, records, prescriptions, lab results and bills |

## 6. Modules

1. Authentication and role-based access
2. Department management
3. Room management
4. Doctor management
5. Staff management
6. Patient management
7. Appointment management
8. Admission management
9. Medical records
10. Prescriptions and prescription items
11. Medicine management
12. Laboratory tests, lab orders and results
13. Billing and bill items
14. Payments
15. Dashboard

## 7. Technology stack

| Layer | Technology | Purpose |
|---|---|---|
| Frontend | React.js | User interface |
| Styling | HTML, CSS | Page structure and design |
| Programming | JavaScript | Application functionality |
| Backend | Node.js | Server-side execution |
| Framework | Express.js | APIs and backend routes |
| Database | MySQL | Relational data management |
| Version Control | Git & GitHub | Team collaboration |
| Hosting | Vercel / Render | Live deployment |

## 8. Expected outcomes

- A working MySQL database with 18 related tables, sample data, views, procedures, functions and triggers.
- A full-stack web application connected to the database.
- Documented test cases showing that invalid data is rejected.
- A GitHub repository showing each member's own contributions.
- A deployed live version (frontend on Vercel, backend on Render, MySQL on a hosted provider).

## 9. Timeline

| Week | Work | Responsible |
|---|---|---|
| _[Week 1]_ | ERD and database design | _[Member]_ |
| _[Week 2]_ | SQL scripts, sample data | _[Member]_ |
| _[Week 3]_ | Backend API | _[Member]_ |
| _[Week 4]_ | Frontend pages | _[Member]_ |
| _[Week 5]_ | Integration, testing, deployment | _[Member]_ |
| _[Week 6]_ | Documentation and viva preparation | _All_ |
