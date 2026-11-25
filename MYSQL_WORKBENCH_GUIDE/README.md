# MySQL Workbench Guide — SmartCare HMS

This guide explains how to create the `smartcare_hospital_db` database with MySQL Workbench,
check it, test it, back it up and connect the Node.js backend to it.

> Problems? See [TROUBLESHOOTING.md](TROUBLESHOOTING.md).

---

## LOCAL vs PRODUCTION — read this first

| | **Local (your laptop)** | **Production (deployed)** |
|---|---|---|
| Where MySQL runs | MySQL Server 8 installed on your PC | A hosted MySQL service (e.g. Aiven) |
| Host | `localhost` | Long host name from the provider, e.g. `mysql-xxxx.aivencloud.com` |
| Port | `3306` | Provider's port (often **not** 3306, e.g. `12345`) |
| User | `root` or `smartcare_app` | User given by the provider (e.g. `avnadmin`) |
| SSL | Off (`DB_SSL=false`) | **On** (`DB_SSL=true` + CA certificate) |
| Settings stored in | `backend/.env` (never on GitHub) | Render → Environment variables |
| Can be reset freely? | Yes (`00_reset_database.sql`) | **No** — never run the reset script on production |

This guide is mainly about the **local** database. Production steps are in
[`DEPLOYMENT_GUIDE/02_MYSQL_HOSTING.md`](../DEPLOYMENT_GUIDE/02_MYSQL_HOSTING.md).

---

## 1. Connect to the local MySQL server

1. Open **MySQL Workbench**.
2. On the home screen, under **MySQL Connections**, click **Local instance MySQL80**.
   - If it is not there: click the **+** next to "MySQL Connections" and enter
     Connection Name `SmartCare Local`, Hostname `127.0.0.1`, Port `3306`, Username `root`.
     Click **Test Connection**.
3. Enter your root password (tick **Save password in vault** if you like) → **OK**.

A SQL editor tab opens. The left panel (**Navigator → Schemas**) lists the databases.

## 2. Create the database and run the SQL files

The files are in the project's `database/` folder. Run them **in this exact order**:

| # | File | What it does |
|---|---|---|
| 1 | `01_create_database.sql` | Creates `smartcare_hospital_db` |
| 2 | `02_create_tables.sql` | Creates the 18 tables with keys and constraints |
| 3 | `03_views.sql` | Creates 9 views |
| 4 | `04_procedures_functions.sql` | Creates 4 functions and 5 stored procedures |
| 5 | `05_triggers.sql` | Creates 24 triggers (business rules) |
| 6 | `06_insert_sample_data.sql` | Inserts realistic sample data |
| 7 | `07_demo_queries.sql` | *(optional)* Demonstration queries for the viva |
| 8 | `08_test_cases.sql` | *(optional)* Automated edge-case tests |

> `00_reset_database.sql` **deletes the whole database**. Use it only locally when you want to start again,
> then run 01 → 06 again.

For each file:

1. **File → Open SQL Script...** (Ctrl + Shift + O) → choose the file.
2. Click the **lightning bolt icon** ⚡ (**Execute the selected portion of the script or everything**)
   with nothing selected — this runs the **whole** file.
   - Do **not** use Ctrl + Enter: it runs only the statement under the cursor and breaks files that use `DELIMITER $$` (04 and 05).
3. Look at the **Output** panel at the bottom. Every line should have a **green tick**.
   A red ❌ means an error — read the message (see TROUBLESHOOTING.md).

Why sample data is file **06** (after triggers): the inserts pass through the triggers, so room status,
bill totals and payment status are calculated by the database itself.

At the end of file 06 you will see a result grid with row counts:
`department 7, room 10, doctor 8, staff 8, patient 12, user_account 8, appointment 15, admission 4,
medical_record 8, prescription 6, prescription_item 12, medicine 12, lab_test 9, lab_order 6,
lab_order_item 9, bill 7, bill_item 16, payment 6`.

> "Safe Updates" mode in Workbench does not affect our scripts (all updates use the primary key).

## 3. Check that all 18 tables exist

1. In the **Navigator**, right-click **Schemas** → **Refresh All**.
2. Expand `smartcare_hospital_db` → **Tables**. You should see 18 tables:

`admission, appointment, bill, bill_item, department, doctor, lab_order, lab_order_item, lab_test,
medical_record, medicine, patient, payment, prescription, prescription_item, room, staff, user_account`

Or run this query:

```sql
USE smartcare_hospital_db;
SELECT COUNT(*) AS total_tables
FROM information_schema.tables
WHERE table_schema = 'smartcare_hospital_db' AND table_type = 'BASE TABLE';
-- Expected: 18
```

Also expand **Views** (9), **Stored Procedures** (5) and **Functions** (4).
Triggers are shown under each table → **Triggers**, or run:

```sql
SHOW TRIGGERS FROM smartcare_hospital_db;   -- Expected: 24 rows
```

## 4. View the relationships (EER diagram)

1. Menu **Database → Reverse Engineer...** (Ctrl + R).
2. Choose your connection → **Next** → enter password → **Next**.
3. Tick `smartcare_hospital_db` → **Next** → **Next** → keep "Import MySQL Table Objects" ticked → **Execute** → **Next** → **Finish**.
4. Workbench draws the diagram with all 18 tables and the foreign-key lines.
   Drag tables to arrange them, then **File → Export → Export as PNG** to save it for your report.

## 5. Run queries

1. Click the **SQL+** icon (new query tab).
2. Type a query, for example:

```sql
USE smartcare_hospital_db;
SELECT * FROM vw_appointment_details ORDER BY appointment_date DESC;
```

3. Press **Ctrl + Enter** to run the statement under the cursor (fine for single queries).

Ready-made queries (joins, GROUP BY, subqueries, views, functions, procedures, a transaction demo) are in
`database/07_demo_queries.sql`. Open the file and run the queries **one by one** with Ctrl + Enter.

## 6. Verify the foreign keys

Run section **I** of `07_demo_queries.sql`, or:

```sql
SELECT table_name, constraint_name, column_name, referenced_table_name, referenced_column_name
FROM information_schema.key_column_usage
WHERE table_schema = 'smartcare_hospital_db' AND referenced_table_name IS NOT NULL
ORDER BY table_name;
```

You can also right-click a table → **Alter Table...** → **Foreign Keys** tab.

## 7. Test the constraints (edge cases)

1. Open `database/08_test_cases.sql`.
2. Click the **lightning icon** (run the whole file).
3. The first result tab lists every test with `expected`, `actual` and `result`.
   Expected outcome: **69 tests, 69 PASS, 0 FAIL**, plus a second summary grid and
   **5 data-consistency checks** that all show **PASS**.

Every test runs inside a transaction that is **rolled back**, so your sample data is not changed.

You can also try a rule by hand, for example:

```sql
INSERT INTO payment (bill_id, amount, payment_method) VALUES (3, 999999, 'Cash');
-- Error Code: 1644. Payment amount exceeds the outstanding balance
```

## 8. Export a database backup

1. Menu **Server → Data Export**.
2. Tick `smartcare_hospital_db` (all tables are selected).
3. Under **Objects to Export**, tick **Dump Stored Procedures and Functions**, **Dump Events** (optional) and **Dump Triggers**.
4. Choose **Export to Self-Contained File** and pick a path, e.g. `C:\Backups\smartcare_backup.sql`.
5. Tick **Include Create Schema**.
6. Click **Start Export**.

To restore: **Server → Data Import → Import from Self-Contained File** → choose the file → **Start Import**.

> Never upload a backup that contains real patient data to GitHub.

## 9. (Recommended) Create a dedicated user for the app

Using `root` in the app works, but a limited user is safer. Run in a query tab (change the password):

```sql
CREATE USER 'smartcare_app'@'localhost' IDENTIFIED BY 'Choose_A_Strong_Password_1';
GRANT SELECT, INSERT, UPDATE, DELETE, EXECUTE ON smartcare_hospital_db.* TO 'smartcare_app'@'localhost';
FLUSH PRIVILEGES;
```

This user can read/write data and call stored procedures, but cannot drop tables.
(Keep using `root` in Workbench to run the setup scripts, because creating tables/triggers needs more privileges.)

## 10. Connect the Node.js backend to MySQL

1. In VS Code, go to `backend/` and create `.env` from the example:

```bash
cd backend
copy .env.example .env
```

2. Edit `backend/.env` — sample for **local** MySQL:

```ini
PORT=5000

# ---------- LOCAL MySQL ----------
DB_HOST=localhost
DB_PORT=3306
DB_USER=smartcare_app
DB_PASSWORD=Choose_A_Strong_Password_1
DB_NAME=smartcare_hospital_db
DB_SSL=false
DB_SSL_CA=
DB_SSL_REJECT_UNAUTHORIZED=true

JWT_SECRET=replace_with_a_long_random_secret
JWT_EXPIRES_IN=8h
CORS_ORIGIN=http://localhost:5173
```

For **production** the same variable names are used, but with the hosted values and SSL on
(these are entered in Render, never in a file on GitHub):

```ini
DB_HOST=mysql-xxxx.aivencloud.com
DB_PORT=12345
DB_USER=avnadmin
DB_PASSWORD=(from the provider)
DB_NAME=smartcare_hospital_db
DB_SSL=true
DB_SSL_CA=-----BEGIN CERTIFICATE-----\nMIIE...\n-----END CERTIFICATE-----
```

3. Test the connection:

```bash
npm run check-db
```

Expected:

```
Connected to MySQL database "smartcare_hospital_db". Tables found: 18 (expected 18)
```

4. Start the backend with `npm run dev`. Expected:

```
SmartCare API running on http://localhost:5000
Connected to MySQL database "smartcare_hospital_db"
```

5. Open http://localhost:5000/api/health/db → `{"status":"ok","database":"connected"}`.
