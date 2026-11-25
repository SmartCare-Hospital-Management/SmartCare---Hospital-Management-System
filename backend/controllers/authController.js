// Login, current user and change password
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const userService = require('../services/userService');
const asyncHandler = require('../utils/asyncHandler');
const HttpError = require('../utils/httpError');

function publicUser(u) {
  return {
    user_id: u.user_id,
    username: u.username,
    role: u.role,
    display_name: u.display_name,
    patient_id: u.patient_id,
    doctor_id: u.doctor_id,
    staff_id: u.staff_id,
  };
}

const login = asyncHandler(async (req, res) => {
  const { username, password } = req.body || {};
  if (!username || !password) throw new HttpError(400, 'Username and password are required');

  const user = await userService.findByUsername(String(username).trim());
  // Same message for "no such user" and "wrong password" (do not reveal which one)
  if (!user || !(await bcrypt.compare(password, user.password_hash))) {
    throw new HttpError(401, 'Invalid username or password');
  }
  if (user.account_status !== 'Active') throw new HttpError(403, 'This account is inactive. Contact the administrator');

  const profile = publicUser(user);
  const token = jwt.sign(profile, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '8h' });
  res.json({ message: 'Login successful', token, user: profile });
});

const me = asyncHandler(async (req, res) => {
  res.json({ user: req.user });
});

const changePassword = asyncHandler(async (req, res) => {
  const { current_password: current, new_password: next } = req.body || {};
  if (!current || !next) throw new HttpError(400, 'Current and new password are required');
  if (String(next).length < 8) throw new HttpError(400, 'New password must be at least 8 characters');

  const hash = await userService.getPasswordHash(req.user.user_id);
  if (!hash || !(await bcrypt.compare(current, hash))) throw new HttpError(400, 'Current password is incorrect');

  await userService.setPassword(req.user.user_id, next);
  res.json({ message: 'Password changed successfully' });
});

module.exports = { login, me, changePassword };
