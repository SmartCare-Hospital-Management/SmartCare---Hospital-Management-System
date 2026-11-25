// SQL for the room table
const { pool } = require('../config/db');
const { createCrudService } = require('./crudService');

const service = createCrudService({
  table: 'room',
  idColumn: 'room_id',
  columns: ['department_id', 'room_number', 'room_type', 'floor_number', 'daily_rate', 'room_status'],
  source: `(SELECT r.*, d.department_name
            FROM room r JOIN department d ON d.department_id = r.department_id) AS t`,
  searchColumns: ['room_number', 'room_type', 'department_name'],
  filterColumns: ['room_status', 'room_type', 'department_id'],
  orderBy: 'room_number',
});

// Is a patient currently admitted in this room?
service.hasActiveAdmission = async (roomId) => {
  const [rows] = await pool.query(
    "SELECT COUNT(*) AS n FROM admission WHERE room_id = ? AND admission_status = 'Admitted'",
    [roomId]
  );
  return rows[0].n > 0;
};

module.exports = service;
