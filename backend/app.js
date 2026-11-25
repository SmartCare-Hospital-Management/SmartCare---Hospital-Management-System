// ---------------------------------------------------------------------
// Express application: middleware + all API routes.
// (server.js starts it; tests import it directly.)
// ---------------------------------------------------------------------
const express = require('express');
const cors = require('cors');
const { pool } = require('./config/db');
const { errorHandler, notFound } = require('./middleware/errorHandler');

const app = express();

// CORS: only the frontend URL(s) in CORS_ORIGIN may call this API.
// Several URLs can be separated by commas.
const allowedOrigins = (process.env.CORS_ORIGIN || 'http://localhost:5173')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      // Requests without an Origin header (Postman, curl, server-to-server) are allowed.
      if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
      return callback(null, false);
    },
  })
);
app.use(express.json({ limit: '100kb' }));

// Health checks (useful on Render)
app.get('/', (req, res) => res.json({ message: 'SmartCare Hospital Management System API is running' }));
app.get('/api/health', (req, res) => res.json({ status: 'ok', time: new Date().toISOString() }));
app.get('/api/health/db', async (req, res, next) => {
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'ok', database: 'connected' });
  } catch (err) {
    next(err);
  }
});

// API routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/dashboard', require('./routes/dashboardRoutes'));
app.use('/api/users', require('./routes/userRoutes'));
app.use('/api/departments', require('./routes/departmentRoutes'));
app.use('/api/rooms', require('./routes/roomRoutes'));
app.use('/api/doctors', require('./routes/doctorRoutes'));
app.use('/api/staff', require('./routes/staffRoutes'));
app.use('/api/patients', require('./routes/patientRoutes'));
app.use('/api/appointments', require('./routes/appointmentRoutes'));
app.use('/api/admissions', require('./routes/admissionRoutes'));
app.use('/api/medical-records', require('./routes/medicalRecordRoutes'));
app.use('/api/prescriptions', require('./routes/prescriptionRoutes'));
app.use('/api/medicines', require('./routes/medicineRoutes'));
app.use('/api/lab-tests', require('./routes/labTestRoutes'));
app.use('/api/lab-orders', require('./routes/labOrderRoutes'));
app.use('/api/bills', require('./routes/billRoutes'));
app.use('/api/payments', require('./routes/paymentRoutes'));

app.use(notFound);
app.use(errorHandler);

module.exports = app;
