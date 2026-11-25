// ---------------------------------------------------------------------
// MySQL connection pool (mysql2/promise).
// All settings come from environment variables (.env file locally,
// Render "Environment" settings in production). Nothing is hardcoded.
// ---------------------------------------------------------------------
const mysql = require('mysql2/promise');
require('dotenv').config();

// SSL is needed by most hosted MySQL services (e.g. Aiven).
function buildSslOptions() {
  if (process.env.DB_SSL !== 'true') return undefined;
  const ssl = {
    rejectUnauthorized: process.env.DB_SSL_REJECT_UNAUTHORIZED !== 'false',
  };
  if (process.env.DB_SSL_CA) {
    // The CA certificate can be pasted into one env variable using \n for new lines.
    ssl.ca = process.env.DB_SSL_CA.replace(/\\n/g, '\n');
  }
  return ssl;
}

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME || 'smartcare_hospital_db',
  waitForConnections: true,
  connectionLimit: 10,
  // Return DATE / DATETIME as plain strings ('2025-01-31') so dates are
  // never shifted by time zones when sent to the browser.
  dateStrings: true,
  decimalNumbers: true,
  ssl: buildSslOptions(),
});

/**
 * Run several queries as ONE transaction.
 * If any query fails, everything is rolled back.
 *
 *   await withTransaction(async (conn) => {
 *     await conn.query('INSERT ...');
 *     await conn.query('INSERT ...');
 *   });
 */
async function withTransaction(work) {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const result = await work(conn);
    await conn.commit();
    return result;
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

module.exports = { pool, withTransaction };
