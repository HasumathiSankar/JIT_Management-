import { HostelType, PortalType, User, UserRole } from '../types';
import { ACADEMIC_DEPARTMENTS } from '../constants/categories';

// Ephemeral bearer token held strictly in memory (never written to localStorage/sessionStorage).
// HttpOnly Secure SameSite=None Partitioned cookie handles persistence across page refreshes.
let inMemoryToken: string | null = null;

export interface DemoAccountOption {
  username: string;
  role: UserRole;
  label: string;
  portal: PortalType;
  description: string;
}

interface ApiResult<T> {
  ok: true;
  data: T;
}

interface ApiError {
  ok: false;
  status: number;
  error: string;
}

async function apiRequest<T>(
  path: string,
  options: RequestInit = {}
): Promise<ApiResult<T> | ApiError> {
  const headers: Record<string, string> = {
    'X-Requested-With': 'JIT-Portal',
  };

  if (options.body) {
    headers['Content-Type'] = 'application/json';
  }
  if (inMemoryToken) {
    headers.Authorization = `Bearer ${inMemoryToken}`;
  }

  try {
    const response = await fetch(path, {
      ...options,
      credentials: 'same-origin',
      headers: {
        ...headers,
        ...(options.headers as Record<string, string> | undefined),
      },
    });

    const payload = (await response.json().catch(() => ({}))) as T & {
      ok?: boolean;
      error?: string;
    };

    if (!response.ok || payload.ok === false) {
      return {
        ok: false,
        status: response.status,
        error: payload.error || 'Request failed. Please try again.',
      };
    }

    return { ok: true, data: payload };
  } catch {
    return {
      ok: false,
      status: 0,
      error: 'Unable to reach the authentication server. Please verify the server is running.',
    };
  }
}

export async function fetchAuthStatus(): Promise<boolean> {
  const res = await apiRequest<{ hasConfiguredAccounts?: boolean }>('/api/auth/status');
  if (!res.ok) return false;
  return Boolean(res.data.hasConfiguredAccounts);
}

export async function fetchDepartments(): Promise<string[]> {
  const res = await apiRequest<{ ok: true; departments: string[] }>('/api/departments');
  if (!res.ok || !Array.isArray(res.data.departments) || res.data.departments.length === 0) {
    return ACADEMIC_DEPARTMENTS;
  }
  return res.data.departments;
}

export async function fetchDemoAccounts(portal: PortalType): Promise<DemoAccountOption[]> {
  const res = await apiRequest<{ ok: true; accounts: DemoAccountOption[] }>(
    `/api/auth/demo-accounts?portal=${encodeURIComponent(portal)}`
  );
  if (!res.ok || !Array.isArray(res.data.accounts)) return [];
  return res.data.accounts;
}

export async function fetchSessionUser(): Promise<User | null> {
  const res = await apiRequest<{ ok: true; user: User }>('/api/auth/me');
  if (!res.ok) {
    if (res.status === 401) inMemoryToken = null;
    return null;
  }
  return res.data.user;
}

export async function fetchAllUsers(): Promise<User[]> {
  const res = await apiRequest<{ ok: true; users: User[] }>('/api/users');
  if (!res.ok) return [];
  return Array.isArray(res.data.users) ? res.data.users : [];
}

export async function loginWithCredentials(
  username: string,
  password: string,
  portal?: PortalType
): Promise<{ ok: true; user: User } | { ok: false; error: string }> {
  const res = await apiRequest<{ ok: true; user: User; token?: string }>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ username, password, portal }),
  });

  if (!res.ok) {
    return { ok: false, error: res.error };
  }

  inMemoryToken = res.data.token ?? null;
  return { ok: true, user: res.data.user };
}

export async function loginWithDemoAccount(
  username: string,
  portal: PortalType
): Promise<{ ok: true; user: User } | { ok: false; error: string }> {
  const res = await apiRequest<{ ok: true; user: User; token?: string }>('/api/auth/demo-login', {
    method: 'POST',
    body: JSON.stringify({ username, portal }),
  });

  if (!res.ok) {
    return { ok: false, error: res.error };
  }

  inMemoryToken = res.data.token ?? null;
  return { ok: true, user: res.data.user };
}

export async function logoutSession(): Promise<void> {
  await apiRequest<{ ok: true }>('/api/auth/logout', { method: 'POST' });
  inMemoryToken = null;
}

export async function updateMyProfile(updates: {
  departmentName: string;
  floor?: string;
  roomNumber?: string;
}): Promise<{ ok: true; user: User } | { ok: false; error: string }> {
  const res = await apiRequest<{ ok: true; user: User }>('/api/auth/profile', {
    method: 'PATCH',
    body: JSON.stringify(updates),
  });
  if (!res.ok) return { ok: false, error: res.error };
  return { ok: true, user: res.data.user };
}

export interface CreateUserInput {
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

export async function createUserAccount(
  input: CreateUserInput
): Promise<{ ok: true; user: User } | { ok: false; error: string }> {
  const res = await apiRequest<{ ok: true; user: User }>('/api/users', {
    method: 'POST',
    body: JSON.stringify(input),
  });
  if (!res.ok) return { ok: false, error: res.error };
  return { ok: true, user: res.data.user };
}

export async function updateUserAccount(
  userId: string,
  updates: Partial<Omit<User, 'id' | 'createdAt'>> & { newPassword?: string }
): Promise<{ ok: true; user: User } | { ok: false; error: string }> {
  const res = await apiRequest<{ ok: true; user: User }>(
    `/api/users/${encodeURIComponent(userId)}`,
    {
      method: 'PATCH',
      body: JSON.stringify(updates),
    }
  );
  if (!res.ok) return { ok: false, error: res.error };
  return { ok: true, user: res.data.user };
}

export async function toggleUserActive(
  userId: string
): Promise<{ ok: true; user: User } | { ok: false; error: string }> {
  const res = await apiRequest<{ ok: true; user: User }>(
    `/api/users/${encodeURIComponent(userId)}/toggle-active`,
    { method: 'POST' }
  );
  if (!res.ok) return { ok: false, error: res.error };
  return { ok: true, user: res.data.user };
}

export async function resetUserPassword(
  userId: string,
  newPassword: string
): Promise<{ ok: true; user: User } | { ok: false; error: string }> {
  const res = await apiRequest<{ ok: true; user: User }>(
    `/api/users/${encodeURIComponent(userId)}/reset-password`,
    {
      method: 'POST',
      body: JSON.stringify({ newPassword }),
    }
  );
  if (!res.ok) return { ok: false, error: res.error };
  return { ok: true, user: res.data.user };
}
