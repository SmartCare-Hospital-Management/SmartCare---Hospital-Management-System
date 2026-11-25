// Usage:  npm run hash-password -- MyNewPassword@1
// Prints a bcrypt hash you can store in user_account.password_hash.
const bcrypt = require('bcryptjs');

const password = process.argv[2];
if (!password) {
  console.log('Usage: npm run hash-password -- <password>');
  process.exit(1);
}
console.log(bcrypt.hashSync(password, 10));
