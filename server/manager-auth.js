import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';

const SESSION_COOKIE = 'cafelino_manager_session';
const SESSION_TTL_MS = 8 * 60 * 60 * 1000;
const sessions = new Map();

function matchesCredential(candidate, expected) {
  const candidateHash = createHash('sha256').update(candidate).digest();
  const expectedHash = createHash('sha256').update(expected).digest();
  return timingSafeEqual(candidateHash, expectedHash);
}

function readSessionToken(request) {
  const cookies = request.get('cookie') || '';
  const sessionCookie = cookies
    .split(';')
    .map((cookie) => cookie.trim())
    .find((cookie) => cookie.startsWith(`${SESSION_COOKIE}=`));

  return sessionCookie?.slice(SESSION_COOKIE.length + 1) || '';
}

export function createManagerAuth({
  email = process.env.MANAGER_EMAIL || '',
  password = process.env.MANAGER_PASSWORD || '',
} = {}) {
  function requireSession(request, response, next) {
    const token = readSessionToken(request);
    const expiresAt = sessions.get(token);
    if (!expiresAt || expiresAt <= Date.now()) {
      sessions.delete(token);
      response.status(401).json({ error: 'Manager sign-in is required to view customer feedback.' });
      return;
    }

    response.set('Cache-Control', 'no-store');
    next();
  }

  function login(request, response) {
    if (!email.trim() || !password) {
      response.status(503).json({
        error: 'Manager sign-in is not configured. Set MANAGER_EMAIL and MANAGER_PASSWORD in .env or server/.env.',
      });
      return;
    }

    const suppliedEmail = typeof request.body?.email === 'string'
      ? request.body.email.trim().toLowerCase()
      : '';
    const suppliedPassword = typeof request.body?.password === 'string'
      ? request.body.password
      : '';
    if (
      !matchesCredential(suppliedEmail, email.trim().toLowerCase()) ||
      !matchesCredential(suppliedPassword, password)
    ) {
      response.status(401).json({ error: 'Invalid email or password.' });
      return;
    }

    const now = Date.now();
    for (const [token, expiresAt] of sessions) {
      if (expiresAt <= now) sessions.delete(token);
    }

    const token = randomBytes(32).toString('base64url');
    sessions.set(token, now + SESSION_TTL_MS);
    const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
    response.set(
      'Set-Cookie',
      `${SESSION_COOKIE}=${token}; HttpOnly; SameSite=Strict; Path=/api; Max-Age=${SESSION_TTL_MS / 1000}${secure}`,
    );
    response.set('Cache-Control', 'no-store').json({ authenticated: true });
  }

  function logout(request, response) {
    sessions.delete(readSessionToken(request));
    response.set(
      'Set-Cookie',
      `${SESSION_COOKIE}=; HttpOnly; SameSite=Strict; Path=/api; Max-Age=0`,
    );
    response.set('Cache-Control', 'no-store').json({ authenticated: false });
  }

  return { login, logout, requireSession };
}
