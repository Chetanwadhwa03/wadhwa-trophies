import { randomBytes, scryptSync } from 'node:crypto';

// Input is hidden on interactive terminals; no password enters command history.
process.stdout.write('New staff password (at least 14 characters): ');
let password = '';
if (process.stdin.isTTY) process.stdin.setRawMode(true);
process.stdin.setEncoding('utf8');
process.stdin.resume();
process.stdin.on('data', (chunk) => {
  for (const char of chunk) {
    if (char === '\u0003') process.exit(130);
    if (char === '\r' || char === '\n') {
      if (process.stdin.isTTY) process.stdin.setRawMode(false);
      if (password.length < 14) {
        process.stderr.write('\nUse at least 14 characters.\n');
        process.exit(1);
      }
      const salt = randomBytes(16).toString('hex');
      const hash = scryptSync(password, salt, 64).toString('hex');
      process.stdout.write(`\nADMIN_PASSWORD_HASH=${salt}:${hash}\n`);
      process.exit(0);
    }
    if (char === '\u007f' || char === '\b') password = password.slice(0, -1);
    else password += char;
  }
});
