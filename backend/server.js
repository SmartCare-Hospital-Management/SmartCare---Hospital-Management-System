// Entry point: `npm start` (production) or `npm run dev` (auto-restart)
require('dotenv').config();

if (!process.env.JWT_SECRET) {
  console.error('ERROR: JWT_SECRET is missing. Copy .env.example to .env and fill in the values.');
  process.exit(1);
}

const app = require('./app');
const { pool } = require('./config/db');

const PORT = Number(process.env.PORT) || 5000;

app.listen(PORT, async () => {
  console.log(`SmartCare API running on http://localhost:${PORT}`);
  try {
    await pool.query('SELECT 1');
    console.log(`Connected to MySQL database "${process.env.DB_NAME}"`);
  } catch (err) {
    console.error('WARNING: could not connect to MySQL ->', err.code || '', err.message);
    console.error('Check DB_HOST, DB_PORT, DB_USER, DB_PASSWORD and DB_NAME in your .env file.');
  }
});
