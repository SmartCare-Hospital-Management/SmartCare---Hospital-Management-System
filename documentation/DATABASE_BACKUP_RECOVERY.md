

\# SmartCare Hospital Management System

\# Database Backup and Recovery Guide



\## 1. Introduction



This document explains the backup and recovery

procedures for the SmartCare MySQL database.



Database backups help protect hospital information

against accidental deletion, system failure and

database corruption.



Database:

smartcare\_hospital\_db



Database engine:

MySQL / InnoDB



\## 2. Backup Requirements



Before performing a backup:



\- Verify MySQL server connectivity.

\- Verify database access permissions.

\- Ensure sufficient disk space.

\- Use an authorized database account.

\- Store backup files in a secure location.



\## 3. Creating a Database Backup



On Windows, create a backup directory:



```cmd

mkdir C:\\SmartCareBackups

```



Run the following command:



```cmd

mysqldump -h 100.100.19.4 -P 3306 -u maryam\_dev -p --single-transaction --routines --triggers --events smartcare\_hospital\_db > C:\\SmartCareBackups\\smartcare\_backup.sql

```



Enter the database password when prompted.



The backup contains the database structure and

data, together with supported routines, triggers

and events.



\## 4. Verifying the Backup



Check that the backup file exists:



```cmd

dir C:\\SmartCareBackups

```



Check that the file is not empty.



A successful backup should produce a valid SQL

file containing database definitions and data.



\## 5. Database Recovery



Recovery should first be tested on a separate

test database, never directly on the shared

production database.



Create a separate test database:



```sql

CREATE DATABASE smartcare\_restore\_test;

```



Restore the backup into the test database:



```cmd

mysql -h 100.100.19.4 -P 3306 -u maryam\_dev -p smartcare\_restore\_test < C:\\SmartCareBackups\\smartcare\_backup.sql

```



This requires appropriate permissions and a

backup created without a hardcoded source

database selection statement.



\## 6. Recovery Verification



After restoration, execute:



```sql

USE smartcare\_restore\_test;



SHOW TABLES;



SELECT COUNT(\*) FROM patient;

SELECT COUNT(\*) FROM doctor;

SELECT COUNT(\*) FROM appointment;

```



Compare the restored schema and test results

with the original database backup.



\## 7. Security Guidelines



\- Never commit database passwords to GitHub.

\- Never upload real patient records to GitHub.

\- Protect backup files from unauthorized access.

\- Store backups in approved secure storage.

\- Restrict database access to authorized users.

\- Verify backups periodically.

\- Test recovery procedures in an isolated environment.



\## 8. Important Precautions



Do not run recovery commands against the shared

production database without authorization.



Never overwrite the original database during

testing.



Keep backup files outside the Git repository.



\## 9. Conclusion



A reliable backup and recovery process helps

maintain the availability and integrity of

SmartCare hospital information.



Regular verification and controlled recovery

testing improve database reliability.



