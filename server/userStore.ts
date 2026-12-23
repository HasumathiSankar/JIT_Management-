import bcrypt from 'bcryptjs';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

export type UserRole =
  | 'director'
  | 'college_admin'
  | 'boys_admin'
  | 'boys_warden'
  | 'girls_admin'
  | 'girls_warden'
  | 'student';

export type PortalType = 'admin' | 'boys' | 'girls';

export type HostelType = 'boys' | 'girls' | 'day_scholar';

export interface StoredUser {
  id: string;
  name: string;
  username: string;
  passwordHash: string;
  role: UserRole;
  isActive: boolean;
  departmentName: string;
  registerNumber?: string;
  year?: string;
  section?: string;
  hostelType?: HostelType;
  hostelBlock?: string;
  floor?: string;
  roomNumber?: string;
  createdAt: string;
}

export type PublicUser = Omit<StoredUser, 'passwordHash'>;

interface StoredSession {
  tokenHash: string;
  userId: string;
  role: UserRole;
  createdAt: string;
  expiresAt: string;
}

export interface CreateUserParams {
  id?: string;
  name: string;
  username: string;
  password: string;
  role: UserRole;
  departmentName: string;
  registerNumber?: string;
  year?: string;
  section?: string;
  hostelType?: HostelType;
  hostelBlock?: string;
  floor?: string;
  roomNumber?: string;
}

export interface UpdateUserParams {
  name?: string;
  username?: string;
  role?: UserRole;
  departmentName?: string;
  registerNumber?: string;
  year?: string;
  section?: string;
  hostelType?: HostelType;
  hostelBlock?: string;
  floor?: string;
  roomNumber?: string;
  newPassword?: string;
}

export interface DemoAccountInfo {
  username: string;
  role: UserRole;
  label: string;
  portal: PortalType;
  description: string;
}

export const DEMO_ACCOUNTS_CATALOG: DemoAccountInfo[] = [
  {
    username: 'admin@jansons.edu',
    role: 'college_admin',
    label: 'College Admin',
    portal: 'admin',
    description: 'College-level administration & overall hostel oversight',
  },
  {
    username: 'boysadmin@jansons.edu',
    role: 'boys_admin',
    label: 'Boys Hostel Admin',
    portal: 'boys',
    description: 'Manage boys hostel students, rooms, mess, and complaints',
  },
  {
    username: 'boyswarden@jansons.edu',
    role: 'boys_warden',
    label: 'Boys Warden',
    portal: 'boys',
    description: 'Assigned boys hostel operations and complaint handling',
  },
  {
    username: 'boysstudent@jansons.edu',
    role: 'student',
    label: 'Boys Student',
    portal: 'boys',
    description: 'Resident student profile, complaints, and tracking',
  },
  {
    username: 'girlsadmin@jansons.edu',
    role: 'girls_admin',
    label: 'Girls Hostel Admin',
    portal: 'girls',
    description: 'Manage girls hostel students, rooms, mess, and complaints',
  },
  {
    username: 'girlswarden@jansons.edu',
    role: 'girls_warden',
    label: 'Girls Warden',
    portal: 'girls',
    description: 'Assigned girls hostel operations and complaint handling',
  },
  {
    username: 'girlsstudent@jansons.edu',
    role: 'student',
    label: 'Girls Student',
    portal: 'girls',
    description: 'Resident student profile, complaints, and tracking',
  },
];

const DEMO_USERNAME_MAP = new Map(
  DEMO_ACCOUNTS_CATALOG.map((item) => [item.username.toLowerCase(), item])
);

export const OFFICIAL_JIT_DEPARTMENTS = [
  'Artificial Intelligence & Data Science',
  'Computer Science & Business Systems',
  'Computer Science & Engineering',
  'Electronics & Communication Engineering',
  'Electrical & Electronics Engineering',
  'Mechanical Engineering',
  'Civil Engineering',
  'M.E. Computer Science & Engineering (AI & ML)',
  'M.E. VLSI Design & Embedded Systems',
  'M.E. Computer-Aided Design',
  'Science & Humanities',
];

const VALID_ROLES = new Set<UserRole>([
  'director',
  'college_admin',
  'boys_admin',
  'boys_warden',
  'girls_admin',
  'girls_warden',
  'student',
]);

const VALID_HOSTEL_TYPES = new Set<HostelType>(['boys', 'girls', 'day_scholar']);

const USERNAME_PATTERN = /^[a-z0-9._@+-]{3,80}$/;

const DATA_DIR = path.resolve(process.cwd(), 'data');
const USERS_FILE = resolveDataPath('users.json');
const SESSIONS_FILE = resolveDataPath('sessions.json');
const INIT_MARKER_FILE = resolveDataPath('.accounts-initialized');

const BCRYPT_COST = 10;
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;

function resolveDataPath(filename: string): string {
  const resolved = path.resolve(DATA_DIR, filename);
  if (!resolved.startsWith(DATA_DIR + path.sep)) {
    throw new Error('Invalid storage path.');
  }
  return resolved;
}

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true, mode: 0o700 });
  }
}

function readJsonFile<T>(filePath: string, fallback: T): T {
  try {
    if (!fs.existsSync(filePath)) return fallback;
    const raw = fs.readFileSync(filePath, 'utf8');
    if (!raw.trim()) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJsonAtomic(filePath: string, value: unknown): void {
  ensureDataDir();
  const tmpName = `${path.basename(filePath)}.${process.pid}.${crypto.randomBytes(6).toString('hex')}.tmp`;
  const tmpPath = resolveDataPath(tmpName);
  fs.writeFileSync(tmpPath, JSON.stringify(value, null, 2), { encoding: 'utf8', mode: 0o600 });
  fs.renameSync(tmpPath, filePath);
}

export function markAccountsInitialized(): void {
  ensureDataDir();
  if (!fs.existsSync(INIT_MARKER_FILE)) {
    fs.writeFileSync(INIT_MARKER_FILE, new Date().toISOString() + '\n', {
      encoding: 'utf8',
      mode: 0o600,
    });
  }
}

export function isUserAllowedInPortal(user: PublicUser | StoredUser, portal: PortalType): boolean {
  if (!user.isActive) return false;
  switch (portal) {
    case 'admin':
      return user.role === 'director' || user.role === 'college_admin';
    case 'boys':
      return (
        user.role === 'boys_admin' ||
        user.role === 'boys_warden' ||
        (user.role === 'student' && user.hostelType === 'boys')
      );
    case 'girls':
      return (
        user.role === 'girls_admin' ||
        user.role === 'girls_warden' ||
        (user.role === 'student' && user.hostelType === 'girls')
      );
    default:
      return false;
  }
}

export function getPortalLabel(portal: PortalType): string {
  if (portal === 'admin') return 'College Administration';
  if (portal === 'boys') return 'Boys Hostel Management';
  return 'Girls Hostel Management';
}

export async function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, BCRYPT_COST);
}

function verifyLegacyScrypt(plain: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 3 || parts[0] !== 'scrypt') return false;
  const [, saltHex, keyHex] = parts;
  if (!/^[0-9a-f]+$/i.test(saltHex) || !/^[0-9a-f]+$/i.test(keyHex)) return false;

  const expectedBuf = Buffer.from(keyHex, 'hex');
  const actualBuf = crypto.scryptSync(plain, saltHex, expectedBuf.length);
  if (actualBuf.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(actualBuf, expectedBuf);
}

export async function verifyPassword(plain: string, storedHash: string): Promise<boolean> {
  if (!plain || typeof storedHash !== 'string') return false;
  if (
    storedHash.startsWith('$2a$') ||
    storedHash.startsWith('$2b$') ||
    storedHash.startsWith('$2y$')
  ) {
    return bcrypt.compare(plain, storedHash);
  }
  if (storedHash.startsWith('scrypt:')) {
    return verifyLegacyScrypt(plain, storedHash);
  }
  return false;
}

function hashSessionToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

function loadStoredUsers(): StoredUser[] {
  const parsed = readJsonFile<unknown>(USERS_FILE, []);
  if (!Array.isArray(parsed)) return [];
  return parsed.filter(
    (item): item is StoredUser =>
      Boolean(item) &&
      typeof item === 'object' &&
      typeof (item as StoredUser).id === 'string' &&
      typeof (item as StoredUser).username === 'string' &&
      typeof (item as StoredUser).passwordHash === 'string' &&
      VALID_ROLES.has((item as StoredUser).role) &&
      typeof (item as StoredUser).isActive === 'boolean'
  );
}

function saveStoredUsers(users: StoredUser[]): void {
  writeJsonAtomic(USERS_FILE, users);
}

function loadSessions(): StoredSession[] {
  const parsed = readJsonFile<unknown>(SESSIONS_FILE, []);
  if (!Array.isArray(parsed)) return [];
  const now = Date.now();
  return parsed.filter(
    (s): s is StoredSession =>
      Boolean(s) &&
      typeof s === 'object' &&
      typeof (s as StoredSession).tokenHash === 'string' &&
      typeof (s as StoredSession).userId === 'string' &&
      VALID_ROLES.has((s as StoredSession).role) &&
      new Date((s as StoredSession).expiresAt).getTime() > now
  );
}

function saveSessions(sessions: StoredSession[]): void {
  writeJsonAtomic(SESSIONS_FILE, sessions);
}

export function toPublicUser(user: StoredUser): PublicUser {
  const { passwordHash: _passwordHash, ...publicFields } = user;
  return publicFields;
}

export function hasAnyUsers(): boolean {
  return loadStoredUsers().length > 0;
}

export function listPublicUsers(): PublicUser[] {
  return loadStoredUsers().map(toPublicUser);
}

export function getAvailableDepartments(): string[] {
  const set = new Set<string>(OFFICIAL_JIT_DEPARTMENTS);
  for (const user of loadStoredUsers()) {
    if (
      user.role === 'student' &&
      user.departmentName &&
      user.departmentName.trim().length > 1
    ) {
      set.add(user.departmentName.trim());
    }
  }
  return Array.from(set);
}

export function findStoredUserById(id: string): StoredUser | undefined {
  return loadStoredUsers().find((u) => u.id === id);
}

export function findStoredUserByUsername(username: string): StoredUser | undefined {
  const normalized = username.trim().toLowerCase();
  if (!normalized) return undefined;
  return loadStoredUsers().find((u) => u.username.trim().toLowerCase() === normalized);
}

export function isDemoModeEnabled(): boolean {
  return process.env.DEMO_MODE !== 'false';
}

export function listDemoAccountsForPortal(portal?: PortalType): DemoAccountInfo[] {
  if (!isDemoModeEnabled()) return [];
  const existingUsernames = new Set(
    loadStoredUsers()
      .filter((u) => u.isActive)
      .map((u) => u.username.trim().toLowerCase())
  );
  return DEMO_ACCOUNTS_CATALOG.filter(
    (item) => (!portal || item.portal === portal) && existingUsernames.has(item.username.toLowerCase())
  );
}

/**
 * One-time optional bootstrap from process.env.JIT_INITIAL_ACCOUNTS_JSON.
 * Never overwrites or recreates accounts once data/.accounts-initialized exists
 * or once any user account is already present in data/users.json.
 */
export async function initializeAccountsFromEnvOnce(): Promise<void> {
  if (fs.existsSync(INIT_MARKER_FILE) || hasAnyUsers()) {
    return;
  }

  const raw = process.env.JIT_INITIAL_ACCOUNTS_JSON;
  if (!raw || !raw.trim()) {
    return;
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    console.error('JIT_INITIAL_ACCOUNTS_JSON is not valid JSON; skipping one-time initialization.');
    return;
  }

  if (!Array.isArray(parsed) || parsed.length === 0) {
    return;
  }

  for (const item of parsed as CreateUserParams[]) {
    if (!item || typeof item !== 'object') continue;
    await createUser(item, { skipIfExists: true });
  }
  markAccountsInitialized();
}

export async function authenticateUser(
  username: string,
  password: string,
  portal?: PortalType
): Promise<{ ok: true; user: PublicUser; token: string } | { ok: false; status: number; error: string }> {
  const users = loadStoredUsers();
  if (users.length === 0) {
    return {
      ok: false,
      status: 400,
      error: 'No account has been configured. Please contact the Director or system administrator.',
    };
  }

  const normalized = username.trim().toLowerCase();
  if (!normalized || !password) {
    return { ok: false, status: 400, error: 'Please enter both username and password.' };
  }

  const idx = users.findIndex((u) => u.username.trim().toLowerCase() === normalized);
  const user = idx >= 0 ? users[idx] : undefined;
  const passwordOk = user ? await verifyPassword(password, user.passwordHash) : false;

  if (!user || !user.isActive || !passwordOk) {
    return { ok: false, status: 401, error: 'Invalid username or password.' };
  }

  if (portal && !isUserAllowedInPortal(user, portal)) {
    return {
      ok: false,
      status: 403,
      error: `This account is not authorized for the ${getPortalLabel(portal)} portal.`,
    };
  }

  // Seamlessly upgrade legacy scrypt hashes to bcrypt upon verified sign-in
  if (user.passwordHash.startsWith('scrypt:')) {
    users[idx] = { ...user, passwordHash: await hashPassword(password) };
    saveStoredUsers(users);
  }

  const token = createSession(user.id, user.role);
  return { ok: true, user: toPublicUser(user), token };
}

export function authenticateDemoAccount(
  username: string,
  portal?: PortalType
): { ok: true; user: PublicUser; token: string } | { ok: false; status: number; error: string } {
  if (!isDemoModeEnabled()) {
    return { ok: false, status: 403, error: 'Demo sign-in is disabled in this environment.' };
  }

  const normalized = username.trim().toLowerCase();
  const demoMeta = DEMO_USERNAME_MAP.get(normalized);
  if (!demoMeta) {
    return { ok: false, status: 404, error: 'Selected account is not a configured demo account.' };
  }

  if (portal && demoMeta.portal !== portal) {
    return {
      ok: false,
      status: 403,
      error: `This demo account belongs to the ${getPortalLabel(demoMeta.portal)} portal.`,
    };
  }

  const user = findStoredUserByUsername(normalized);
  if (!user || !user.isActive) {
    return { ok: false, status: 401, error: 'This demo account is currently unavailable.' };
  }

  if (portal && !isUserAllowedInPortal(user, portal)) {
    return {
      ok: false,
      status: 403,
      error: `This account is not authorized for the ${getPortalLabel(portal)} portal.`,
    };
  }

  const token = createSession(user.id, user.role);
  return { ok: true, user: toPublicUser(user), token };
}

export function createSession(userId: string, role: UserRole): string {
  const rawToken = crypto.randomBytes(32).toString('hex');
  const sessions = loadSessions();
  const now = new Date();
  sessions.push({
    tokenHash: hashSessionToken(rawToken),
    userId,
    role,
    createdAt: now.toISOString(),
    expiresAt: new Date(now.getTime() + SESSION_TTL_MS).toISOString(),
  });
  saveSessions(sessions);
  return rawToken;
}

export function getActiveSessionUser(rawToken: string | null | undefined): PublicUser | null {
  if (!rawToken || typeof rawToken !== 'string') return null;
  const tokenHash = hashSessionToken(rawToken);
  const sessions = loadSessions();
  const session = sessions.find((s) => s.tokenHash === tokenHash);
  if (!session) return null;

  const user = loadStoredUsers().find((u) => u.id === session.userId);
  if (!user || !user.isActive || user.role !== session.role) {
    saveSessions(sessions.filter((s) => s.tokenHash !== tokenHash));
    return null;
  }

  return toPublicUser(user);
}

export function deleteSession(rawToken: string | null | undefined): void {
  if (!rawToken || typeof rawToken !== 'string') return;
  const tokenHash = hashSessionToken(rawToken);
  const sessions = loadSessions();
  const next = sessions.filter((s) => s.tokenHash !== tokenHash);
  if (next.length !== sessions.length) {
    saveSessions(next);
  }
}

export function deleteSessionsForUser(userId: string): void {
  const sessions = loadSessions();
  const next = sessions.filter((s) => s.userId !== userId);
  if (next.length !== sessions.length) {
    saveSessions(next);
  }
}

export async function createUser(
  input: CreateUserParams,
  options: { skipIfExists?: boolean } = {}
): Promise<
  | { ok: true; user: PublicUser; skipped?: boolean }
  | { ok: false; status: number; error: string }
> {
  const name = typeof input.name === 'string' ? input.name.trim() : '';
  const username = typeof input.username === 'string' ? input.username.trim().toLowerCase() : '';
  const password = typeof input.password === 'string' ? input.password : '';
  const departmentName =
    typeof input.departmentName === 'string' ? input.departmentName.trim() : '';

  if (!name) return { ok: false, status: 400, error: 'Full name is required.' };
  if (!username || !USERNAME_PATTERN.test(username)) {
    return {
      ok: false,
      status: 400,
      error: 'Username must be 3–80 characters (letters, numbers, dots, @, hyphens, or underscores).',
    };
  }
  if (!password || password.length < 8) {
    return { ok: false, status: 400, error: 'Password must be at least 8 characters long.' };
  }
  if (!VALID_ROLES.has(input.role)) {
    return { ok: false, status: 400, error: 'Invalid account role.' };
  }
  if (!departmentName) {
    return { ok: false, status: 400, error: 'Department or division is required.' };
  }

  const users = loadStoredUsers();
  const existing = users.find((u) => u.username.trim().toLowerCase() === username);
  if (existing) {
    if (options.skipIfExists) {
      return { ok: true, user: toPublicUser(existing), skipped: true };
    }
    return { ok: false, status: 409, error: `Username "${username}" is already in use.` };
  }

  const requestedId = typeof input.id === 'string' ? input.id.trim() : '';
  const id =
    requestedId && /^[a-z0-9_-]{4,64}$/i.test(requestedId) && !users.some((u) => u.id === requestedId)
      ? requestedId
      : `usr-${crypto.randomUUID()}`;

  const hostelType =
    input.role === 'student' && input.hostelType && VALID_HOSTEL_TYPES.has(input.hostelType)
      ? input.hostelType
      : input.role === 'student'
        ? 'day_scholar'
        : undefined;

  const newUser: StoredUser = {
    id,
    name,
    username,
    passwordHash: await hashPassword(password),
    role: input.role,
    isActive: true,
    departmentName,
    registerNumber:
      input.role === 'student' ? input.registerNumber?.trim() || undefined : undefined,
    year: input.role === 'student' ? input.year?.trim() || undefined : undefined,
    section: input.role === 'student' ? input.section?.trim() || undefined : undefined,
    hostelType,
    hostelBlock:
      input.role === 'student' && hostelType !== 'day_scholar'
        ? input.hostelBlock?.trim() || undefined
        : undefined,
    floor:
      input.role === 'student' && hostelType !== 'day_scholar'
        ? input.floor?.trim() || undefined
        : undefined,
    roomNumber:
      input.role === 'student' && hostelType !== 'day_scholar'
        ? input.roomNumber?.trim() || undefined
        : undefined,
    createdAt: new Date().toISOString(),
  };

  users.unshift(newUser);
  saveStoredUsers(users);
  return { ok: true, user: toPublicUser(newUser) };
}

export async function updateUser(
  userId: string,
  updates: UpdateUserParams
): Promise<{ ok: true; user: PublicUser } | { ok: false; status: number; error: string }> {
  const users = loadStoredUsers();
  const idx = users.findIndex((u) => u.id === userId);
  if (idx < 0) return { ok: false, status: 404, error: 'User account not found.' };

  const existing = users[idx];
  const nextUsername =
    updates.username !== undefined ? updates.username.trim().toLowerCase() : existing.username;

  if (!nextUsername || !USERNAME_PATTERN.test(nextUsername)) {
    return {
      ok: false,
      status: 400,
      error: 'Username must be 3–80 characters (letters, numbers, dots, @, hyphens, or underscores).',
    };
  }

  if (
    nextUsername !== existing.username.toLowerCase() &&
    users.some((u) => u.id !== userId && u.username.trim().toLowerCase() === nextUsername)
  ) {
    return { ok: false, status: 409, error: `Username "${nextUsername}" is already in use.` };
  }

  if (updates.role !== undefined && !VALID_ROLES.has(updates.role)) {
    return { ok: false, status: 400, error: 'Invalid account role.' };
  }

  if (
    updates.newPassword !== undefined &&
    updates.newPassword.length > 0 &&
    updates.newPassword.length < 8
  ) {
    return { ok: false, status: 400, error: 'New password must be at least 8 characters long.' };
  }

  const nextRole = updates.role ?? existing.role;
  const nextHostelType =
    nextRole === 'student'
      ? updates.hostelType && VALID_HOSTEL_TYPES.has(updates.hostelType)
        ? updates.hostelType
        : existing.hostelType ?? 'day_scholar'
      : undefined;

  const updated: StoredUser = {
    ...existing,
    name: updates.name !== undefined ? updates.name.trim() || existing.name : existing.name,
    username: nextUsername,
    role: nextRole,
    departmentName:
      updates.departmentName !== undefined
        ? updates.departmentName.trim() || existing.departmentName
        : existing.departmentName,
    registerNumber:
      nextRole === 'student'
        ? updates.registerNumber !== undefined
          ? updates.registerNumber.trim() || undefined
          : existing.registerNumber
        : undefined,
    year:
      nextRole === 'student'
        ? updates.year !== undefined
          ? updates.year.trim() || undefined
          : existing.year
        : undefined,
    section:
      nextRole === 'student'
        ? updates.section !== undefined
          ? updates.section.trim() || undefined
          : existing.section
        : undefined,
    hostelType: nextHostelType,
    hostelBlock:
      nextRole === 'student' && nextHostelType !== 'day_scholar'
        ? updates.hostelBlock !== undefined
          ? updates.hostelBlock?.trim() || undefined
          : existing.hostelBlock
        : undefined,
    floor:
      nextRole === 'student' && nextHostelType !== 'day_scholar'
        ? updates.floor !== undefined
          ? updates.floor?.trim() || undefined
          : existing.floor
        : undefined,
    roomNumber:
      nextRole === 'student' && nextHostelType !== 'day_scholar'
        ? updates.roomNumber !== undefined
          ? updates.roomNumber?.trim() || undefined
          : existing.roomNumber
        : undefined,
    passwordHash:
      updates.newPassword && updates.newPassword.length >= 8
        ? await hashPassword(updates.newPassword)
        : existing.passwordHash,
  };

  users[idx] = updated;
  saveStoredUsers(users);

  if (updates.newPassword && updates.newPassword.length >= 8) {
    deleteSessionsForUser(userId);
  }
  if (nextRole !== existing.role) {
    deleteSessionsForUser(userId);
  }

  return { ok: true, user: toPublicUser(updated) };
}

export function updateOwnStudentProfile(
  userId: string,
  input: { departmentName?: string; floor?: string; roomNumber?: string }
): { ok: true; user: PublicUser } | { ok: false; status: number; error: string } {
  const users = loadStoredUsers();
  const idx = users.findIndex((u) => u.id === userId);
  if (idx < 0) return { ok: false, status: 404, error: 'User account not found.' };

  const existing = users[idx];
  const departmentName =
    typeof input.departmentName === 'string' ? input.departmentName.trim() : existing.departmentName;

  if (!departmentName) {
    return { ok: false, status: 400, error: 'Department selection is required.' };
  }

  const nextFloor =
    existing.hostelType !== 'day_scholar' && input.floor !== undefined
      ? input.floor.trim() || undefined
      : existing.floor;
  const nextRoom =
    existing.hostelType !== 'day_scholar' && input.roomNumber !== undefined
      ? input.roomNumber.trim() || undefined
      : existing.roomNumber;

  const updated: StoredUser = {
    ...existing,
    departmentName,
    floor: nextFloor,
    roomNumber: nextRoom,
  };

  users[idx] = updated;
  saveStoredUsers(users);
  return { ok: true, user: toPublicUser(updated) };
}

export function toggleUserActive(
  userId: string
): { ok: true; user: PublicUser } | { ok: false; status: number; error: string } {
  const users = loadStoredUsers();
  const idx = users.findIndex((u) => u.id === userId);
  if (idx < 0) return { ok: false, status: 404, error: 'User account not found.' };

  const updated: StoredUser = {
    ...users[idx],
    isActive: !users[idx].isActive,
  };
  users[idx] = updated;
  saveStoredUsers(users);

  if (!updated.isActive) {
    deleteSessionsForUser(userId);
  }

  return { ok: true, user: toPublicUser(updated) };
}

export async function resetUserPassword(
  userId: string,
  newPassword: string
): Promise<{ ok: true; user: PublicUser } | { ok: false; status: number; error: string }> {
  if (!newPassword || newPassword.length < 8) {
    return { ok: false, status: 400, error: 'New password must be at least 8 characters long.' };
  }

  const users = loadStoredUsers();
  const idx = users.findIndex((u) => u.id === userId);
  if (idx < 0) return { ok: false, status: 404, error: 'User account not found.' };

  const updated: StoredUser = {
    ...users[idx],
    passwordHash: await hashPassword(newPassword),
  };
  users[idx] = updated;
  saveStoredUsers(users);
  deleteSessionsForUser(userId);

  return { ok: true, user: toPublicUser(updated) };
}
