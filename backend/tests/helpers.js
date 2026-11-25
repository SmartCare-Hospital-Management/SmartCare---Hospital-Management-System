// Test helpers: start the API on a random port and call it with fetch.
process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-secret-for-automated-tests-only';
const jwt = require('jsonwebtoken');
const app = require('../app');

async function startServer() {
  return new Promise((resolve) => {
    const server = app.listen(0, () => {
      const { port } = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${port}` });
    });
  });
}

// Make a token without touching the database (for permission tests)
function tokenFor(role, extra = {}) {
  return jwt.sign({ user_id: 999, username: `test_${role}`, role, ...extra }, process.env.JWT_SECRET, { expiresIn: '5m' });
}

async function call(baseUrl, method, path, { token, body } = {}) {
  const res = await fetch(baseUrl + path, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  let data = null;
  try {
    data = await res.json();
  } catch (e) {
    data = null;
  }
  return { status: res.status, data };
}

module.exports = { startServer, tokenFor, call };
