import { cookies, headers } from 'next/headers';
import { randomBytes, timingSafeEqual } from 'node:crypto';
import { redirect } from 'next/navigation';
import { db } from './db';
import { digest, verifyPassword } from './security';

const cookieName = 'wt_staff_session';
const sessionSeconds = 60 * 60 * 8;

export async function hasSession() {
  const token = (await cookies()).get(cookieName)?.value;
  const credential = process.env.ADMIN_PASSWORD_HASH;
  if (!token || !/^[a-f0-9]{64}$/.test(token) || !credential) return false;
  try {
    const result = await db().execute({
      sql: 'SELECT token_hash FROM sessions WHERE token_hash = $1 AND expires_at > $2 AND credential_version = $3',
      args: [digest(token), Date.now(), digest(credential)],
    });
    return result.rows.length === 1;
  } catch {
    return false;
  }
}

export async function requireSession() {
  if (!(await hasSession())) redirect('/studio/login');
}

export async function assertSameOrigin() {
  const origin = (await headers()).get('origin');
  const allowed = process.env.SITE_URL || 'http://localhost:3000';
  if (!origin || new URL(origin).origin !== new URL(allowed).origin) {
    throw new Error(
      'This request could not be verified. Refresh the page and try again.',
    );
  }
}

export async function attemptLogin(username: string, password: string) {
  if (!process.env.ADMIN_PASSWORD_HASH || !process.env.ADMIN_USERNAME) {
    return { error: 'Staff access has not been configured.' };
  }
  if (username.length > 100 || password.length > 512)
    return { error: 'Invalid credentials.' };
  // A database-backed bucket works across serverless instances. No trusted proxy/IP required.
  const now = Date.now();
  const bucket = 'staff-login';
  const count = await db().execute({
    sql: `INSERT INTO login_limits(bucket, attempts, reset_at) VALUES ($1, 1, $2)
      ON CONFLICT(bucket) DO UPDATE SET
      attempts = CASE WHEN login_limits.reset_at < $3 THEN 1 ELSE login_limits.attempts + 1 END,
      reset_at = CASE WHEN login_limits.reset_at < $4 THEN excluded.reset_at ELSE login_limits.reset_at END
      RETURNING attempts`,
    args: [bucket, now + 15 * 60 * 1000, now, now],
  });
  if (Number(count.rows[0].attempts) > 10) {
    return { error: 'Too many attempts. Please try again in 15 minutes.' };
  }
  const expectedUsername = Buffer.from(digest(process.env.ADMIN_USERNAME));
  const givenUsername = Buffer.from(digest(username));
  const validPassword = verifyPassword(password, process.env.ADMIN_PASSWORD_HASH);
  if (!timingSafeEqual(expectedUsername, givenUsername) || !validPassword) {
    return { error: 'Invalid credentials.' };
  }
  const token = randomBytes(32).toString('hex');
  await db().batch([
    { sql: 'DELETE FROM sessions WHERE expires_at <= $1', args: [now] },
    { sql: 'DELETE FROM login_limits WHERE bucket = $1', args: [bucket] },
    {
      sql: 'INSERT INTO sessions(token_hash, expires_at, credential_version) VALUES ($1, $2, $3)',
      args: [
        digest(token),
        now + sessionSeconds * 1000,
        digest(process.env.ADMIN_PASSWORD_HASH),
      ],
    },
  ]);
  (await cookies()).set(cookieName, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/',
    maxAge: sessionSeconds,
  });
  return { success: true };
}

export async function destroySession() {
  const store = await cookies();
  const token = store.get(cookieName)?.value;
  if (token)
    await db().execute({
      sql: 'DELETE FROM sessions WHERE token_hash = $1',
      args: [digest(token)],
    });
  store.delete(cookieName);
}
