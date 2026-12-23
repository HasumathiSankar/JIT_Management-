import 'dotenv/config';
import express, { type NextFunction, type Request, type Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import {
  authenticateDemoAccount,
  authenticateUser,
  createUser,
  deleteSession,
  findStoredUserById,
  getActiveSessionUser,
  getAvailableDepartments,
  hasAnyUsers,
  initializeAccountsFromEnvOnce,
  listDemoAccountsForPortal,
  listPublicUsers,
  resetUserPassword,
  toggleUserActive,
  updateOwnStudentProfile,
  updateUser,
  type PortalType,
  type PublicUser,
  type UpdateUserParams,
  type UserRole,
} from './server/userStore.ts';

const SESSION_COOKIE_NAME = 'jit_session';
const SESSION_MAX_AGE_SECONDS = 7 * 24 * 60 * 60;
const PORT = Number(process.env.PORT) || 3000;
const VALID_PORTALS = new Set<PortalType>(['admin', 'boys', 'girls']);

interface AuthedRequest extends Request {
  authUser?: PublicUser;
  authToken?: string;
  authViaCookie?: boolean;
}

const loginAttempts = new Map<string, { count: number; resetAt: number }>();

function parsePortal(value: unknown): PortalType | undefined {
  if (typeof value === 'string' && VALID_PORTALS.has(value as PortalType)) {
    return value as PortalType;
  }
  return undefined;
}

function parseCookies(cookieHeader: string | undefined): Record<string, string> {
  const result: Record<string, string> = {};
  if (!cookieHeader) return result;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx <= 0) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    try {
      result[key] = decodeURIComponent(val);
    } catch {
      result[key] = val;
    }
  }
  return result;
}

function extractToken(req: Request): { token: string | null; viaCookie: boolean } {
  const authHeader = req.headers.authorization;
  if (typeof authHeader === 'string' && authHeader.toLowerCase().startsWith('bearer ')) {
    const token = authHeader.slice(7).trim();
    if (token) return { token, viaCookie: false };
  }

  const cookies = parseCookies(req.headers.cookie);
  if (cookies[SESSION_COOKIE_NAME]) {
    return { token: cookies[SESSION_COOKIE_NAME], viaCookie: true };
  }

  return { token: null, viaCookie: false };
}

function setSessionCookie(res: Response, token: string): void {
  res.setHeader(
    'Set-Cookie',
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=None; Secure; Partitioned; Max-Age=${SESSION_MAX_AGE_SECONDS}`
  );
}

function clearSessionCookie(res: Response): void {
  res.setHeader(
    'Set-Cookie',
    `${SESSION_COOKIE_NAME}=; Path=/; HttpOnly; SameSite=None; Secure; Partitioned; Max-Age=0`
  );
}

function verifyCsrf(req: Request): boolean {
  if (req.headers['x-requested-with'] === 'JIT-Portal') return true;
  const origin = req.headers.origin;
  if (typeof origin !== 'string') return false;
  try {
    const originHost = new URL(origin).host;
    const expectedHost =
      (typeof req.headers['x-forwarded-host'] === 'string'
        ? req.headers['x-forwarded-host'].split(',')[0].trim()
        : '') || req.headers.host || '';
    return Boolean(originHost && expectedHost && originHost === expectedHost);
  } catch {
    return false;
  }
}

function requireAuth(req: AuthedRequest, res: Response, next: NextFunction): void {
  const { token, viaCookie } = extractToken(req);
  if (!token) {
    res.status(401).json({ ok: false, error: 'Authentication required.' });
    return;
  }
  const user = getActiveSessionUser(token);
  if (!user) {
    if (viaCookie) clearSessionCookie(res);
    res.status(401).json({ ok: false, error: 'Session expired or invalid. Please sign in again.' });
    return;
  }
  if (
    viaCookie &&
    ['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method.toUpperCase()) &&
    !verifyCsrf(req)
  ) {
    res.status(403).json({ ok: false, error: 'Invalid request origin.' });
    return;
  }
  req.authUser = user;
  req.authToken = token;
  req.authViaCookie = viaCookie;
  next();
}

function canActorManageUsers(actor: PublicUser): boolean {
  return (
    actor.role === 'director' ||
    actor.role === 'college_admin' ||
    actor.role === 'boys_admin' ||
    actor.role === 'girls_admin'
  );
}

function canActorManageTarget(actor: PublicUser, targetRole: UserRole, targetHostel?: string): boolean {
  if (actor.role === 'director') return true;
  if (actor.role === 'college_admin') return targetRole !== 'director';
  if (actor.role === 'boys_admin') {
    return (
      targetRole === 'boys_warden' ||
      (targetRole === 'student' && targetHostel === 'boys')
    );
  }
  if (actor.role === 'girls_admin') {
    return (
      targetRole === 'girls_warden' ||
      (targetRole === 'student' && targetHostel === 'girls')
    );
  }
  return false;
}

function checkRateLimit(key: string): boolean {
  const now = Date.now();
  const entry = loginAttempts.get(key);
  if (!entry || entry.resetAt <= now) {
    loginAttempts.set(key, { count: 1, resetAt: now + 5 * 60 * 1000 });
    return true;
  }
  if (entry.count >= 40) return false;
  entry.count += 1;
  return true;
}

function clearRateLimit(key: string): void {
  loginAttempts.delete(key);
}

async function startServer() {
  await initializeAccountsFromEnvOnce();

  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '1mb' }));

  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.get('/api/departments', (_req, res) => {
    res.json({ ok: true, departments: getAvailableDepartments() });
  });

  app.get('/api/auth/status', (_req, res) => {
    res.json({ hasConfiguredAccounts: hasAnyUsers() });
  });

  app.get('/api/auth/demo-accounts', (req, res) => {
    const portal = parsePortal(req.query.portal);
    res.json({ ok: true, accounts: listDemoAccountsForPortal(portal) });
  });

  app.get('/api/auth/me', (req: AuthedRequest, res) => {
    const { token, viaCookie } = extractToken(req);
    if (!token) {
      res.status(401).json({ ok: false, error: 'Not signed in.' });
      return;
    }
    const user = getActiveSessionUser(token);
    if (!user) {
      if (viaCookie) clearSessionCookie(res);
      res.status(401).json({ ok: false, error: 'Session expired.' });
      return;
    }
    res.json({ ok: true, user });
  });

  app.post('/api/auth/login', async (req, res) => {
    const username = typeof req.body?.username === 'string' ? req.body.username : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const portal = parsePortal(req.body?.portal);
    const rateKey = `${req.ip || 'unknown'}:${username.trim().toLowerCase()}`;

    if (!checkRateLimit(rateKey)) {
      res.status(429).json({
        ok: false,
        error: 'Too many sign-in attempts. Please wait a few minutes and try again.',
      });
      return;
    }

    const result = await authenticateUser(username, password, portal);
    if (!result.ok) {
      res.status(result.status).json({ ok: false, error: result.error });
      return;
    }

    clearRateLimit(rateKey);
    setSessionCookie(res, result.token);
    res.json({ ok: true, user: result.user, token: result.token });
  });

  app.post('/api/auth/demo-login', (req, res) => {
    const username = typeof req.body?.username === 'string' ? req.body.username : '';
    const portal = parsePortal(req.body?.portal);
    const result = authenticateDemoAccount(username, portal);
    if (!result.ok) {
      res.status(result.status).json({ ok: false, error: result.error });
      return;
    }
    setSessionCookie(res, result.token);
    res.json({ ok: true, user: result.user, token: result.token });
  });

  app.post('/api/auth/logout', (req: AuthedRequest, res) => {
    const { token, viaCookie } = extractToken(req);
    if (viaCookie && !verifyCsrf(req)) {
      res.status(403).json({ ok: false, error: 'Invalid request origin.' });
      return;
    }
    deleteSession(token);
    clearSessionCookie(res);
    res.json({ ok: true });
  });

  app.patch('/api/auth/profile', requireAuth, (req: AuthedRequest, res) => {
    const actor = req.authUser!;
    const result = updateOwnStudentProfile(actor.id, {
      departmentName: typeof req.body?.departmentName === 'string' ? req.body.departmentName : undefined,
      floor: typeof req.body?.floor === 'string' ? req.body.floor : undefined,
      roomNumber: typeof req.body?.roomNumber === 'string' ? req.body.roomNumber : undefined,
    });
    if (!result.ok) {
      res.status(result.status).json({ ok: false, error: result.error });
      return;
    }
    res.json({ ok: true, user: result.user });
  });

  app.get('/api/users', requireAuth, (req: AuthedRequest, res) => {
    const actor = req.authUser!;
    const all = listPublicUsers();

    if (actor.role === 'director' || actor.role === 'college_admin') {
      res.json({ ok: true, users: all });
      return;
    }

    if (actor.role === 'boys_admin' || actor.role === 'boys_warden') {
      const scoped = all.filter(
        (u) =>
          u.id === actor.id ||
          u.role === 'boys_warden' ||
          (actor.role === 'boys_admin' && u.role === 'boys_admin') ||
          (u.role === 'student' && u.hostelType === 'boys')
      );
      res.json({ ok: true, users: scoped });
      return;
    }

    if (actor.role === 'girls_admin' || actor.role === 'girls_warden') {
      const scoped = all.filter(
        (u) =>
          u.id === actor.id ||
          u.role === 'girls_warden' ||
          (actor.role === 'girls_admin' && u.role === 'girls_admin') ||
          (u.role === 'student' && u.hostelType === 'girls')
      );
      res.json({ ok: true, users: scoped });
      return;
    }

    res.json({ ok: true, users: [actor] });
  });

  app.post('/api/users', requireAuth, async (req: AuthedRequest, res) => {
    const actor = req.authUser!;
    if (!canActorManageUsers(actor)) {
      res.status(403).json({ ok: false, error: 'You are not authorized to create accounts.' });
      return;
    }

    const body = req.body ?? {};
    const targetRole = body.role as UserRole;
    const targetHostel =
      actor.role === 'boys_admin'
        ? 'boys'
        : actor.role === 'girls_admin'
          ? 'girls'
          : body.hostelType;

    if (!canActorManageTarget(actor, targetRole, targetHostel)) {
      res.status(403).json({
        ok: false,
        error: 'You are not authorized to create accounts with that role or hostel.',
      });
      return;
    }

    const result = await createUser({
      name: body.name,
      username: body.username,
      password: body.password,
      role: targetRole,
      departmentName: body.departmentName,
      registerNumber: body.registerNumber,
      year: body.year,
      section: body.section,
      hostelType: targetRole === 'student' ? targetHostel : undefined,
      hostelBlock: body.hostelBlock,
      floor: body.floor,
      roomNumber: body.roomNumber,
    });
    if (!result.ok) {
      res.status(result.status).json({ ok: false, error: result.error });
      return;
    }
    res.status(201).json({ ok: true, user: result.user });
  });

  app.patch('/api/users/:id', requireAuth, async (req: AuthedRequest, res) => {
    const actor = req.authUser!;
    const targetId = req.params.id;
    const body = req.body ?? {};
    const target = findStoredUserById(targetId);

    if (!target) {
      res.status(404).json({ ok: false, error: 'User account not found.' });
      return;
    }

    if (canActorManageUsers(actor)) {
      if (!canActorManageTarget(actor, target.role, target.hostelType)) {
        res.status(403).json({
          ok: false,
          error: 'You are not authorized to modify this account.',
        });
        return;
      }

      const nextRole = (body.role as UserRole | undefined) ?? target.role;
      const nextHostel = body.hostelType ?? target.hostelType;
      if (!canActorManageTarget(actor, nextRole, nextHostel)) {
        res.status(403).json({
          ok: false,
          error: 'You are not authorized to assign that role or hostel.',
        });
        return;
      }

      const updates: UpdateUserParams = {
        name: body.name,
        username: body.username,
        role: body.role,
        departmentName: body.departmentName,
        registerNumber: body.registerNumber,
        year: body.year,
        section: body.section,
        hostelType: body.hostelType,
        hostelBlock: body.hostelBlock,
        floor: body.floor,
        roomNumber: body.roomNumber,
        newPassword: body.newPassword,
      };
      const result = await updateUser(targetId, updates);
      if (!result.ok) {
        res.status(result.status).json({ ok: false, error: result.error });
        return;
      }
      res.json({ ok: true, user: result.user });
      return;
    }

    // Wardens may only update room placement for students belonging strictly to their own hostel
    if (actor.role === 'boys_warden' || actor.role === 'girls_warden') {
      const expectedHostel = actor.role === 'boys_warden' ? 'boys' : 'girls';
      if (target.role !== 'student' || target.hostelType !== expectedHostel) {
        res.status(403).json({
          ok: false,
          error: 'You are not authorized to modify this account.',
        });
        return;
      }
      const allowedKeys = new Set(['hostelBlock', 'floor', 'roomNumber']);
      const submittedKeys = Object.keys(body);
      if (submittedKeys.some((k) => !allowedKeys.has(k))) {
        res.status(403).json({
          ok: false,
          error: 'Wardens can only update hostel floor and room placement details.',
        });
        return;
      }
      const result = await updateUser(targetId, {
        hostelBlock: body.hostelBlock,
        floor: body.floor,
        roomNumber: body.roomNumber,
      });
      if (!result.ok) {
        res.status(result.status).json({ ok: false, error: result.error });
        return;
      }
      res.json({ ok: true, user: result.user });
      return;
    }

    res.status(403).json({ ok: false, error: 'You are not authorized to modify user accounts.' });
  });

  app.post('/api/users/:id/toggle-active', requireAuth, (req: AuthedRequest, res) => {
    const actor = req.authUser!;
    const targetId = req.params.id;
    if (!canActorManageUsers(actor)) {
      res.status(403).json({ ok: false, error: 'You are not authorized to change account status.' });
      return;
    }
    if (targetId === actor.id) {
      res.status(400).json({ ok: false, error: 'You cannot deactivate your own active account.' });
      return;
    }
    const target = findStoredUserById(targetId);
    if (!target) {
      res.status(404).json({ ok: false, error: 'User account not found.' });
      return;
    }
    if (!canActorManageTarget(actor, target.role, target.hostelType)) {
      res.status(403).json({ ok: false, error: 'You are not authorized to modify this account.' });
      return;
    }
    const result = toggleUserActive(targetId);
    if (!result.ok) {
      res.status(result.status).json({ ok: false, error: result.error });
      return;
    }
    res.json({ ok: true, user: result.user });
  });

  app.post('/api/users/:id/reset-password', requireAuth, async (req: AuthedRequest, res) => {
    const actor = req.authUser!;
    const targetId = req.params.id;
    if (!canActorManageUsers(actor)) {
      res.status(403).json({ ok: false, error: 'You are not authorized to reset passwords.' });
      return;
    }
    const target = findStoredUserById(targetId);
    if (!target) {
      res.status(404).json({ ok: false, error: 'User account not found.' });
      return;
    }
    if (!canActorManageTarget(actor, target.role, target.hostelType)) {
      res.status(403).json({ ok: false, error: 'You are not authorized to reset this password.' });
      return;
    }
    const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';
    const result = await resetUserPassword(targetId, newPassword);
    if (!result.ok) {
      res.status(result.status).json({ ok: false, error: result.error });
      return;
    }
    res.json({ ok: true, user: result.user });
  });

  app.use('/api', (_req, res) => {
    res.status(404).json({ ok: false, error: 'API endpoint not found.' });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.use((_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`JIT Management server listening on port ${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
