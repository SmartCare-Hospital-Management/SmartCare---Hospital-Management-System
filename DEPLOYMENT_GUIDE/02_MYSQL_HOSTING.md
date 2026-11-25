# Step 2 — Hosted MySQL Database

**Important:** Render does **not** give you a MySQL database (its built-in database is PostgreSQL).
You need a separate MySQL 8 provider.

## 2.1 Choose a provider

Our database uses **foreign keys, CHECK constraints, triggers, stored procedures and functions**.
The provider must support all of these in **MySQL 8**. Check this before signing up.

| Provider | Notes |
|---|---|
| **Aiven for MySQL** (recommended for students) | Real MySQL 8; has a free plan (limits apply); requires SSL and provides a CA certificate. |
| **Railway** (MySQL template) | Real MySQL; usage-based / trial credit rather than free forever. |
| Other managed MySQL 8 (cloud providers, university servers) | Fine if they allow triggers and stored routines. |

Avoid "MySQL-compatible" serverless databases that **do not support triggers or stored procedures/foreign keys**
(some distributed databases fall in this category) — our business rules would not work there.

Free plans, prices and limits change — read the provider's current pricing page.

## 2.2 Create an Aiven MySQL service (example)

Screens may differ slightly from this description.

1. Sign up at https://aiven.io and create a project.
2. **Create service** → choose **MySQL** → choose the **Free** plan (if offered) and a nearby region.
3. Wait until the service status is **Running**.
4. Open the service **Overview / Connection information** and note:
   - **Host** (e.g. `mysql-xxxx-yourproject.aivencloud.com`)
   - **Port** (e.g. `12345` — usually *not* 3306)
   - **User** (e.g. `avnadmin`)
   - **Password**
   - **Database name** (default is `defaultdb`)
   - **SSL mode: REQUIRED**
5. Download the **CA certificate** (`ca.pem`). Keep it on your PC; do **not** commit it to GitHub.

## 2.3 Connect MySQL Workbench to the hosted database

1. Workbench home → **+** next to "MySQL Connections".
2. Connection Name: `SmartCare PRODUCTION` (a clear name so you never confuse it with local).
3. Hostname / Port / Username: values from 2.2. Click **Store in Vault** to enter the password.
4. **SSL** tab:
   - Use SSL: **Require** (or "Require and Verify CA")
   - SSL CA File: select the downloaded `ca.pem`
5. **Test Connection** → "Successfully made the MySQL connection" → **OK**.

## 2.4 Import the SQL files

Open the PRODUCTION connection and run, **in order**, with the **lightning icon**:

1. `01_create_database.sql` — creates `smartcare_hospital_db`
   (alternative: skip it, use `defaultdb`, and set `DB_NAME=defaultdb` on Render — then also remove the
   `USE smartcare_hospital_db;` lines or select `defaultdb` first. Running 01 is simpler.)
2. `02_create_tables.sql`
3. `03_views.sql`
4. `04_procedures_functions.sql`
5. `05_triggers.sql`
6. `06_insert_sample_data.sql` (sample/demo data — useful for the presentation)

Optional: run `08_test_cases.sql` to prove the rules work online (69 PASS; it rolls back its changes).

**Never** run `00_reset_database.sql` here.

### If you get Error 1419 / 1418 on files 04 or 05

"You do not have the SUPER privilege and binary logging is enabled" means the server blocks creating
functions/triggers for normal users.

- In Aiven: service → **Advanced configuration** → add/enable `mysql.log_bin_trust_function_creators` = **true**
  (option name may differ slightly) → save, wait for the service to apply it, then run 04 and 05 again.
- Other providers: look for the same parameter (`log_bin_trust_function_creators`) in their settings,
  or ask support.

### Error 3750 about primary keys (`sql_require_primary_key`)
Some providers require every table to have a primary key. All 18 SmartCare tables already have one, so this should not happen.

## 2.5 User permissions

The provider's admin user (e.g. `avnadmin`) works for the app. For better security, create an app user
(provider may also let you create users in its dashboard):

```sql
CREATE USER 'smartcare_app'@'%' IDENTIFIED BY 'A_Long_Strong_Password_9';
GRANT SELECT, INSERT, UPDATE, DELETE, EXECUTE ON smartcare_hospital_db.* TO 'smartcare_app'@'%';
```

`'%'` means "from any host", which is needed because Render connects over the internet.

## 2.6 Values you will give to Render

| Render variable | Value |
|---|---|
| `DB_HOST` | provider host |
| `DB_PORT` | provider port |
| `DB_USER` | `avnadmin` or `smartcare_app` |
| `DB_PASSWORD` | the password |
| `DB_NAME` | `smartcare_hospital_db` |
| `DB_SSL` | `true` |
| `DB_SSL_CA` | contents of `ca.pem` (see 03_RENDER_BACKEND.md for the format) |
| `DB_SSL_REJECT_UNAUTHORIZED` | `true` |

Keep these values private. Never put them in GitHub, in screenshots in your report, or in chat groups.
