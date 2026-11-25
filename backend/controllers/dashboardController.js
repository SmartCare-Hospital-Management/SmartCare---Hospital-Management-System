const dashboardService = require('../services/dashboardService');
const asyncHandler = require('../utils/asyncHandler');

const stats = asyncHandler(async (req, res) => {
  if (req.user.role === 'patient') {
    return res.json(await dashboardService.patientStats(req.user.patient_id));
  }
  return res.json(await dashboardService.hospitalStats());
});

module.exports = { stats };
