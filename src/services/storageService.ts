import { StorageRepository } from '../types';

export const STORAGE_KEYS = {
  users: 'jit_mgmt_users',
  complaints: 'jit_mgmt_complaints_v1',
  notifications: 'jit_mgmt_notifications_v1',
  hostels: 'jit_mgmt_hostels_v1',
  session: 'jit_mgmt_session',
  complaintCounter: 'jit_mgmt_complaint_counter_v1',
  seeded: 'jit_mgmt_seeded_v1',
  authVersion: 'jit_mgmt_auth_version',
} as const;

export const LEGACY_AUTH_KEYS = [
  'jit_mgmt_users_v1',
  'jit_mgmt_session_v1',
  'jit_mgmt_users_v2',
  'jit_mgmt_session_v2',
] as const;

// In-memory mirror used strictly as a fallback if browser localStorage is blocked or quota-full.
const memoryStore = new Map<string, string>();
const memoryAuthoritativeKeys = new Set<string>();

function getStorage(): Storage | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage;
    }
  } catch {
    return null;
  }
  return null;
}

export function safeReadJson<T>(key: string, fallback: T): T {
  try {
    if (memoryAuthoritativeKeys.has(key)) {
      const memRaw = memoryStore.get(key);
      return memRaw ? (JSON.parse(memRaw) as T) : fallback;
    }

    const storage = getStorage();
    const raw = storage ? storage.getItem(key) : (memoryStore.get(key) ?? null);
    if (!raw) {
      const memRaw = memoryStore.get(key);
      return memRaw ? (JSON.parse(memRaw) as T) : fallback;
    }
    return JSON.parse(raw) as T;
  } catch {
    try {
      const memRaw = memoryStore.get(key);
      return memRaw ? (JSON.parse(memRaw) as T) : fallback;
    } catch {
      return fallback;
    }
  }
}

export function safeWriteJson<T>(key: string, value: T): boolean {
  let serialized: string;
  try {
    serialized = JSON.stringify(value);
  } catch {
    return false;
  }

  memoryStore.set(key, serialized);

  const storage = getStorage();
  if (!storage) {
    memoryAuthoritativeKeys.add(key);
    return true;
  }

  try {
    storage.setItem(key, serialized);
    memoryAuthoritativeKeys.delete(key);
    return true;
  } catch {
    // Preserve written value in memory for this session if localStorage throws QuotaExceededError/SecurityError
    memoryAuthoritativeKeys.add(key);
    return false;
  }
}

export function safeRemoveKey(key: string): void {
  memoryStore.delete(key);
  memoryAuthoritativeKeys.delete(key);
  const storage = getStorage();
  if (!storage) return;
  try {
    storage.removeItem(key);
  } catch {
    // Ignore storage errors in restricted environments
  }
}

/**
 * LocalStorage implementation of StorageRepository<T> with safe fallback handling.
 * Can be swapped with a Firestore-backed repository implementing the same interface.
 */
export function createLocalStorageRepository<T extends { id: string }>(
  key: string
): StorageRepository<T> {
  return {
    getAll(): T[] {
      const data = safeReadJson<T[]>(key, []);
      return Array.isArray(data) ? data : [];
    },
    getById(id: string): T | undefined {
      return this.getAll().find((item) => item.id === id);
    },
    saveAll(items: T[]): void {
      safeWriteJson(key, items);
    },
    upsert(item: T): T {
      const list = this.getAll();
      const idx = list.findIndex((existing) => existing.id === item.id);
      if (idx >= 0) {
        list[idx] = item;
      } else {
        list.unshift(item);
      }
      this.saveAll(list);
      return item;
    },
    remove(id: string): void {
      const filtered = this.getAll().filter((item) => item.id !== id);
      this.saveAll(filtered);
    },
  };
}
