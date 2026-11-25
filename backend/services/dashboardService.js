// Numbers shown on the dashboard
const { pool } = require('../config/db');

async function hospitalStats() {
  const [[counts]] = await pool.query(`
    SELECT
      (SELECT COUNT(*) FROM patient)                                         AS total_patients,
      (SELECT COUNT(*) FROM doctor WHERE availability_status = 'Available')  AS available_doctors,
      (SELECT COUNT(*) FROM appointment WHERE appointment_date = CURDATE()
                                          AND status <> 'Cancelled')         AS appointments_today,
      (SELECT COUNT(*) FROM appointment WHERE status = 'Scheduled'
                                          AND appointment_date >= CURDATE())  AS upcoming_appointments,
      (SELECT COUNT(*) FROM admission WHERE admission_status = 'Admitted')   AS current_admissions,
      (SELECT COUNT(*) FROM room WHERE room_status = 'Available')            AS available_rooms,
      (SELECT COUNT(*) FROM room)                                            AS total_rooms,
      (SELECT COUNT(*) FROM lab_order WHERE order_status IN ('Pending','In Progress')) AS pending_lab_orders,
      (SELECT COALESCE(SUM(amount), 0) FROM payment WHERE payment_status = 'Completed') AS total_revenue,
      (SELECT COALESCE(SUM(balance_due), 0) FROM vw_bill_summary)            AS outstanding_balance
  `);
  const [upcoming] = await pool.query(`
    SELECT * FROM vw_appointment_details
    WHERE status = 'Scheduled' AND appointment_date >= CURDATE()
    ORDER BY appointment_date, appointment_time LIMIT 8`);
  const [admissions] = await pool.query('SELECT * FROM vw_current_admissions ORDER BY admission_date DESC LIMIT 8');
  return { counts, upcoming, admissions };
}

async function patientStats(patientId) {
  const [[counts]] = await pool.query(
    `SELECT
       (SELECT COUNT(*) FROM appointment WHERE patient_id = ? AND status = 'Scheduled'
                                           AND appointment_date >= CURDATE())   AS upcoming_appointments,
       (SELECT COUNT(*) FROM vw_medical_record_details WHERE patient_id = ?)  AS medical_records,
       (SELECT COUNT(*) FROM vw_prescription_details WHERE patient_id = ? AND status = 'Active') AS active_prescriptions,
       (SELECT COALESCE(SUM(balance_due), 0) FROM vw_bill_summary WHERE patient_id = ?) AS outstanding_balance`,
    [patientId, patientId, patientId, patientId]
  );
  const [upcoming] = await pool.query(
    `SELECT * FROM vw_appointment_details
     WHERE patient_id = ? AND status = 'Scheduled' AND appointment_date >= CURDATE()
     ORDER BY appointment_date, appointment_time`,
    [patientId]
  );
  return { counts, upcoming, admissions: [] };
}

module.exports = { hospitalStats, patientStats };
