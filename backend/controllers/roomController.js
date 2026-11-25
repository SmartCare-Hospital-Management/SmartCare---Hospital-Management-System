// Rooms: standard CRUD + protection of the 'Occupied' status,
// which is managed automatically by admissions (MySQL triggers).
const roomService = require('../services/roomService');
const { createCrudController } = require('./crudController');
const asyncHandler = require('../utils/asyncHandler');
const HttpError = require('../utils/httpError');

const base = createCrudController(roomService, { entityName: 'Room' });

const create = asyncHandler(async (req, res, next) => {
  if (req.body.room_status === 'Occupied') {
    throw new HttpError(400, 'A new room cannot be Occupied. Rooms become Occupied when a patient is admitted');
  }
  return base.create(req, res, next);
});

const update = asyncHandler(async (req, res, next) => {
  const room = await roomService.getById(req.params.id);
  if (!room) throw new HttpError(404, 'Room not found');
  const occupied = await roomService.hasActiveAdmission(req.params.id);
  const newStatus = req.body.room_status || room.room_status;

  if (occupied && newStatus !== 'Occupied') {
    throw new HttpError(400, 'This room has an admitted patient. Discharge the patient first');
  }
  if (!occupied && newStatus === 'Occupied') {
    throw new HttpError(400, 'Rooms become Occupied only when a patient is admitted');
  }
  return base.update(req, res, next);
});

module.exports = { ...base, create, update };
