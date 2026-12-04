// Usage: npm run hash-password            (prompts for the password)
// Prints a bcrypt hash (base64 encoded) for ADMIN_PASSWORD_HASH. The password itself is never stored.
import bcrypt from 'bcryptjs';
import readline from 'node:readline';

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
rl.question('Admin password (12+ characters): ', async (pw) => {
  rl.close();
  if (!pw || pw.length < 12) {
    console.error('Use at least 12 characters.');
    process.exit(1);
  }
  const hash = await bcrypt.hash(pw, 12);
  // base64 so the "$" signs in a bcrypt hash survive .env variable expansion
  console.log('\nADMIN_PASSWORD_HASH=' + Buffer.from(hash).toString('base64'));
});
