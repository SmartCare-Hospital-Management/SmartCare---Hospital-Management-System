# Troubleshooting — MySQL and Workbench

### Workbench: "Cannot Connect to Database Server" / backend: `ECONNREFUSED`
MySQL Server is not running.
1. Press the Windows key, type **Services**, open it.
2. Find **MySQL80** → right-click → **Start** (set "Startup type" to Automatic).
3. Try again.

### `Access denied for user 'root'@'localhost'` (Error 1045) / backend `ER_ACCESS_DENIED_ERROR`
- Wrong password. Type it carefully in Workbench first; use the same one in `backend/.env` (`DB_PASSWORD=`).
- For `smartcare_app`, make sure you ran the `CREATE USER` and `GRANT` commands (Workbench guide section 9).
- Forgot the root password? Re-run **MySQL Installer → Reconfigure** on MySQL Server and set a new one.

### Authentication plugin / `caching_sha2_password` messages
MySQL 8 uses `caching_sha2_password`. Our backend driver (`mysql2`) supports it, so no change is needed.
If an **old** tool complains, update the tool rather than weakening the password method.

### Port conflict on 3306 (XAMPP / MariaDB)
If XAMPP is installed, its MariaDB may already use port 3306 and our triggers/CHECK constraints may behave differently.
- Stop MySQL in the XAMPP Control Panel, then start **MySQL80**, or
- Configure MySQL80 on port 3307 (MySQL Installer → Reconfigure) and set `DB_PORT=3307` in `backend/.env`
  and port 3307 in the Workbench connection.

Check what is using the port (Command Prompt):
```bat
netstat -ano | findstr :3306
```

### `Unknown database 'smartcare_hospital_db'` (Error 1049) / backend `ER_BAD_DB_ERROR`
Run `01_create_database.sql` and then 02 → 06.

### Error 1064 "You have an error in your SQL syntax ... near 'DELIMITER'" or near `END$$`
You ran the file with **Ctrl + Enter** (one statement). Use the **lightning icon** to run the whole script.

### Error 1050 "Table 'department' already exists"
You ran `02_create_tables.sql` twice. To start fresh (local only):
run `00_reset_database.sql`, then 01 → 06 in order.

### Error 1062 "Duplicate entry '1' for key ... PRIMARY" while running 06
Sample data was already inserted. Reset as above (00, then 01 → 06).

### Error 1418 / 1419 when creating functions or triggers
"This function has none of DETERMINISTIC, NO SQL, or READS SQL DATA..." or
"You do not have the SUPER privilege and binary logging is enabled".
- Locally: run the scripts as `root`.
- Our functions already declare `NO SQL` / `READS SQL DATA`; if a hosted server still refuses, enable
  `log_bin_trust_function_creators` in the provider's advanced settings (see DEPLOYMENT_GUIDE/02_MYSQL_HOSTING.md),
  or run as an admin user, or (local admin only):
  ```sql
  SET GLOBAL log_bin_trust_function_creators = 1;
  ```

### Error Code 2013 "Lost connection to MySQL server during query" / timeout
Usually on slow or remote connections. In Workbench: **Edit → Preferences → SQL Editor** →
increase **DBMS connection read timeout** (e.g. 600 seconds) → reconnect and run again.

### Error 1175 "You are using safe update mode"
Only happens with your own `UPDATE`/`DELETE` without a key in `WHERE`. Add `WHERE id_column = ...`, or
**Edit → Preferences → SQL Editor** → untick **Safe Updates** and reconnect. Our scripts do not need this.

### Error 1644 messages such as "The selected room is already occupied"
This is not a bug — it is a **trigger** protecting data integrity. Read the message; it tells you what rule was broken.

### Error 3819 "Check constraint 'chk_...' is violated"
A CHECK constraint rejected the value (e.g. negative price). See `documentation/DATA_DICTIONARY.md` for each rule.

### Error 1451 "Cannot delete or update a parent row: a foreign key constraint fails"
You tried to delete a record that other records use (e.g. a patient with appointments). This is intended.

### `08_test_cases.sql` shows some FAIL rows
The tests expect the **original** sample data. If you (or the integration tests) changed data, reset:
`00_reset_database.sql`, then 01 → 06, then run 08 again.

### Tables do not appear in the Navigator
Right-click **Schemas** → **Refresh All**.
