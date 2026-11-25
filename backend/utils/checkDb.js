// Usage: npm run check-db
// Checks that the backend can reach MySQL with the settings in .env
const { pool } = require('../config/db');

(async () => {
  try {
    const [rows] = await pool.query(
      "SELECT COUNT(*) AS tables_found FROM information_schema.tables WHERE table_schema = DATABASE() AND table_type = 'BASE TABLE'"
    );
    console.log(`Connected to MySQL database "${process.env.DB_NAME}". Tables found: ${rows[0].tables_found} (expected 18)`);
    process.exit(0);
  } catch (err) {
    console.error('Could not connect to MySQL:', err.code || '', err.message);
    process.exit(1);
  } finally {
    pool.end();
  }
})();
