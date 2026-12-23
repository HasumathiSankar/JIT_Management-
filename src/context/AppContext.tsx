import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  AppNotification,
  Complaint,
  ComplaintPriority,
  ComplaintStatus,
  Hostel,
  HostelModuleType,
  PortalType,
  User,
} from '../types';
import { ACADEMIC_DEPARTMENTS } from '../constants/categories';
import { ensureSeeded, resetDemoData } from '../services/seedData';
import {
  CreateUserInput,
  createUserAccount,
  fetchAllUsers,
  fetchAuthStatus,
  fetchDepartments,
  fetchSessionUser,
  loginWithCredentials,
  loginWithDemoAccount,
  logoutSession,
  resetUserPassword,
  toggleUserActive,
  updateMyProfile,
  updateUserAccount,
} from '../services/authService';
import {
  CreateComplaintInput,
  addComplaintRemark,
  createComplaint,
  getComplaintsForUser,
  overrideComplaintPriority,
  updateComplaintStatus,
} from '../services/complaintService';
import {
  getNotificationsForUser,
  markAllNotificationsRead,
  markNotificationRead,
} from '../services/notificationService';
import {
  addHostelBlock,
  addHostelRoom,
  assignStudentToRoom,
  getAllHostels,
  unassignStudentFromRoom,
  updateHostelName,
  updateRoomCapacity,
} from '../services/hostelService';

const SELECTED_MODULE_STORAGE_KEY = 'jit_selected_hostel_module';

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  message: string;
}

interface AppContextValue {
  user: User | null;
  authReady: boolean;
  hasConfiguredAccounts: boolean;
  departments: string[];
  selectedModule: HostelModuleType | null;
  setSelectedModule: (module: HostelModuleType | null) => void;
  users: User[];
  complaints: Complaint[];
  notifications: AppNotification[];
  unreadCount: number;
  hostels: Hostel[];
  toasts: ToastMessage[];
  dismissToast: (id: string) => void;
  pushToast: (type: ToastMessage['type'], message: string) => void;
  refreshAll: () => Promise<void>;
  login: (
    username: string,
    password: string,
    portal?: PortalType
  ) => Promise<{ ok: true; user: User } | { ok: false; error: string }>;
  demoLogin: (
    username: string,
    portal: PortalType
  ) => Promise<{ ok: true; user: User } | { ok: false; error: string }>;
  logout: () => Promise<void>;
  updateProfile: (updates: {
    departmentName: string;
    floor?: string;
    roomNumber?: string;
  }) => Promise<{ ok: true; user: User } | { ok: false; error: string }>;
  submitComplaint: (
    input: CreateComplaintInput
  ) => { ok: true; complaint: Complaint } | { ok: false; error: string };
  changeComplaintStatus: (
    complaintId: string,
    status: ComplaintStatus,
    note: string,
    rejectionReason?: string
  ) => { ok: true; complaint: Complaint } | { ok: false; error: string };
  addRemark: (
    complaintId: string,
    text: string
  ) => { ok: true; complaint: Complaint } | { ok: false; error: string };
  changePriority: (
    complaintId: string,
    priority: ComplaintPriority,
    reason: string
  ) => { ok: true; complaint: Complaint } | { ok: false; error: string };
  markRead: (id: string) => void;
  markAllRead: () => void;
  createUser: (
    input: CreateUserInput
  ) => Promise<{ ok: true; user: User } | { ok: false; error: string }>;
  updateUser: (
    userId: string,
    updates: Partial<Omit<User, 'id' | 'createdAt'>> & { newPassword?: string }
  ) => Promise<{ ok: true; user: User } | { ok: false; error: string }>;
  toggleUserStatus: (
    userId: string
  ) => Promise<{ ok: true; user: User } | { ok: false; error: string }>;
  resetPassword: (
    userId: string,
    newPassword: string
  ) => Promise<{ ok: true; user: User } | { ok: false; error: string }>;
  renameHostel: (
    type: 'boys' | 'girls',
    name: string
  ) => { ok: true; hostel: Hostel } | { ok: false; error: string };
  createBlock: (
    type: 'boys' | 'girls',
    name: string,
    floors: string[]
  ) => { ok: true; hostel: Hostel } | { ok: false; error: string };
  createRoom: (
    type: 'boys' | 'girls',
    blockId: string,
    roomNumber: string,
    floor: string,
    capacity: number
  ) => { ok: true; hostel: Hostel } | { ok: false; error: string };
  setRoomCapacity: (
    type: 'boys' | 'girls',
    blockId: string,
    roomId: string,
    capacity: number
  ) => { ok: true; hostel: Hostel } | { ok: false; error: string };
  assignRoom: (
    type: 'boys' | 'girls',
    blockId: string,
    roomId: string,
    studentId: string
  ) => Promise<{ ok: true; hostel: Hostel } | { ok: false; error: string }>;
  unassignRoom: (
    type: 'boys' | 'girls',
    blockId: string,
    roomId: string,
    studentId: string
  ) => Promise<{ ok: true; hostel: Hostel } | { ok: false; error: string }>;
  restoreSampleData: () => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

function readSavedModule(): HostelModuleType | null {
  try {
    const val = window.sessionStorage.getItem(SELECTED_MODULE_STORAGE_KEY);
    return val === 'mess' || val === 'rooms' ? val : null;
  } catch {
    return null;
  }
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [hasConfiguredAccounts, setHasConfiguredAccounts] = useState(true);
  const [departments, setDepartments] = useState<string[]>(ACADEMIC_DEPARTMENTS);
  const [selectedModule, setSelectedModuleState] = useState<HostelModuleType | null>(() =>
    typeof window !== 'undefined' ? readSavedModule() : null
  );
  const [users, setUsers] = useState<User[]>([]);
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [hostels, setHostels] = useState<Hostel[]>([]);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const setSelectedModule = useCallback((mod: HostelModuleType | null) => {
    setSelectedModuleState(mod);
    try {
      if (mod) {
        window.sessionStorage.setItem(SELECTED_MODULE_STORAGE_KEY, mod);
      } else {
        window.sessionStorage.removeItem(SELECTED_MODULE_STORAGE_KEY);
      }
    } catch {
      // Ignore storage errors inside restricted frames
    }
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback((type: ToastMessage['type'], message: string) => {
    const id = `toast-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    setToasts((prev) => [...prev, { id, type, message }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  const syncLocalOperationalData = useCallback((activeUser: User | null) => {
    setHostels(getAllHostels());
    setComplaints(getComplaintsForUser(activeUser));
    setNotifications(getNotificationsForUser(activeUser));
  }, []);

  const syncUsersFromServer = useCallback(async (activeUser: User | null) => {
    if (!activeUser) {
      setUsers([]);
      return [];
    }
    const list = await fetchAllUsers();
    setUsers(list);
    return list;
  }, []);

  const refreshAll = useCallback(async () => {
    ensureSeeded();
    const [configured, current, depts] = await Promise.all([
      fetchAuthStatus(),
      fetchSessionUser(),
      fetchDepartments(),
    ]);
    setHasConfiguredAccounts(configured);
    setDepartments(depts);
    setUser(current);
    syncLocalOperationalData(current);
    await syncUsersFromServer(current);
  }, [syncLocalOperationalData, syncUsersFromServer]);

  useEffect(() => {
    let active = true;
    (async () => {
      ensureSeeded();
      setHostels(getAllHostels());
      const [configured, current, depts] = await Promise.all([
        fetchAuthStatus(),
        fetchSessionUser(),
        fetchDepartments(),
      ]);
      if (!active) return;
      setHasConfiguredAccounts(configured);
      setDepartments(depts);
      setUser(current);
      syncLocalOperationalData(current);
      if (current) {
        const list = await fetchAllUsers();
        if (active) setUsers(list);
      } else {
        setUsers([]);
      }
      if (active) setAuthReady(true);
    })();
    return () => {
      active = false;
    };
  }, [syncLocalOperationalData]);

  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (
        e.key &&
        (e.key.includes('complaints') ||
          e.key.includes('notifications') ||
          e.key.includes('hostels'))
      ) {
        syncLocalOperationalData(user);
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [syncLocalOperationalData, user]);

  const finishLogin = useCallback(
    async (loggedInUser: User) => {
      setHasConfiguredAccounts(true);
      setSelectedModule(null);
      setUser(loggedInUser);
      syncLocalOperationalData(loggedInUser);
      const [, depts] = await Promise.all([
        syncUsersFromServer(loggedInUser),
        fetchDepartments(),
      ]);
      setDepartments(depts);
      pushToast('success', `Signed in as ${loggedInUser.name}.`);
    },
    [setSelectedModule, syncLocalOperationalData, syncUsersFromServer, pushToast]
  );

  const login = useCallback(
    async (username: string, password: string, portal?: PortalType) => {
      const res = await loginWithCredentials(username, password, portal);
      if (res.ok) {
        await finishLogin(res.user);
      } else {
        const configured = await fetchAuthStatus();
        setHasConfiguredAccounts(configured);
      }
      return res;
    },
    [finishLogin]
  );

  const demoLogin = useCallback(
    async (username: string, portal: PortalType) => {
      const res = await loginWithDemoAccount(username, portal);
      if (res.ok) {
        await finishLogin(res.user);
      }
      return res;
    },
    [finishLogin]
  );

  const logout = useCallback(async () => {
    await logoutSession();
    setSelectedModule(null);
    setUser(null);
    setUsers([]);
    setComplaints([]);
    setNotifications([]);
    pushToast('info', 'You have been signed out.');
  }, [setSelectedModule, pushToast]);

  const updateProfile = useCallback(
    async (updates: { departmentName: string; floor?: string; roomNumber?: string }) => {
      const res = await updateMyProfile(updates);
      if (res.ok) {
        setUser(res.user);
        syncLocalOperationalData(res.user);
        const depts = await fetchDepartments();
        setDepartments(depts);
        pushToast('success', 'Your profile details have been saved.');
      } else {
        pushToast('error', res.error);
      }
      return res;
    },
    [syncLocalOperationalData, pushToast]
  );

  const submitComplaint = useCallback(
    (input: CreateComplaintInput) => {
      if (!user) return { ok: false as const, error: 'Please sign in first.' };
      const res = createComplaint(user, input, users);
      if (res.ok) {
        syncLocalOperationalData(user);
        pushToast('success', `Complaint ${res.complaint.id} submitted successfully.`);
      } else {
        pushToast('error', res.error);
      }
      return res;
    },
    [user, users, syncLocalOperationalData, pushToast]
  );

  const changeComplaintStatus = useCallback(
    (complaintId: string, status: ComplaintStatus, note: string, rejectionReason?: string) => {
      if (!user) return { ok: false as const, error: 'Please sign in first.' };
      const res = updateComplaintStatus(user, complaintId, status, note, rejectionReason);
      if (res.ok) {
        syncLocalOperationalData(user);
        pushToast('success', `${complaintId} marked as ${status}.`);
      } else {
        pushToast('error', res.error);
      }
      return res;
    },
    [user, syncLocalOperationalData, pushToast]
  );

  const addRemark = useCallback(
    (complaintId: string, text: string) => {
      if (!user) return { ok: false as const, error: 'Please sign in first.' };
      const res = addComplaintRemark(user, complaintId, text);
      if (res.ok) {
        syncLocalOperationalData(user);
        pushToast('success', `Remark added to ${complaintId}.`);
      } else {
        pushToast('error', res.error);
      }
      return res;
    },
    [user, syncLocalOperationalData, pushToast]
  );

  const changePriority = useCallback(
    (complaintId: string, priority: ComplaintPriority, reason: string) => {
      if (!user) return { ok: false as const, error: 'Please sign in first.' };
      const res = overrideComplaintPriority(user, complaintId, priority, reason);
      if (res.ok) {
        syncLocalOperationalData(user);
        pushToast('success', `${complaintId} priority updated to ${priority}.`);
      } else {
        pushToast('error', res.error);
      }
      return res;
    },
    [user, syncLocalOperationalData, pushToast]
  );

  const markRead = useCallback(
    (id: string) => {
      markNotificationRead(id);
      if (user) setNotifications(getNotificationsForUser(user));
    },
    [user]
  );

  const markAllRead = useCallback(() => {
    if (!user) return;
    markAllNotificationsRead(user);
    setNotifications(getNotificationsForUser(user));
    pushToast('info', 'All notifications marked as read.');
  }, [user, pushToast]);

  const createUser = useCallback(
    async (input: CreateUserInput) => {
      const res = await createUserAccount(input);
      if (res.ok) {
        setHasConfiguredAccounts(true);
        await syncUsersFromServer(user);
        pushToast('success', `Account created for ${res.user.name}.`);
      } else {
        pushToast('error', res.error);
      }
      return res;
    },
    [user, syncUsersFromServer, pushToast]
  );

  const updateUser = useCallback(
    async (
      userId: string,
      updates: Partial<Omit<User, 'id' | 'createdAt'>> & { newPassword?: string }
    ) => {
      const res = await updateUserAccount(userId, updates);
      if (res.ok) {
        const refreshedActive = user?.id === res.user.id ? res.user : user;
        setUser(refreshedActive);
        syncLocalOperationalData(refreshedActive);
        await syncUsersFromServer(refreshedActive);
        pushToast('success', `Updated account for ${res.user.name}.`);
      } else {
        pushToast('error', res.error);
      }
      return res;
    },
    [user, syncLocalOperationalData, syncUsersFromServer, pushToast]
  );

  const toggleUserStatus = useCallback(
    async (userId: string) => {
      const res = await toggleUserActive(userId);
      if (res.ok) {
        await syncUsersFromServer(user);
        pushToast(
          'info',
          `${res.user.name} is now ${res.user.isActive ? 'active' : 'deactivated'}.`
        );
      } else {
        pushToast('error', res.error);
      }
      return res;
    },
    [user, syncUsersFromServer, pushToast]
  );

  const resetPassword = useCallback(
    async (userId: string, newPassword: string) => {
      const res = await resetUserPassword(userId, newPassword);
      if (res.ok) {
        await syncUsersFromServer(user);
        pushToast('success', `Password reset for ${res.user.name}.`);
      } else {
        pushToast('error', res.error);
      }
      return res;
    },
    [user, syncUsersFromServer, pushToast]
  );

  const renameHostel = useCallback(
    (type: 'boys' | 'girls', name: string) => {
      const res = updateHostelName(type, name);
      if (res.ok) {
        syncLocalOperationalData(user);
        pushToast('success', 'Hostel name updated.');
      } else {
        pushToast('error', res.error);
      }
      return res;
    },
    [user, syncLocalOperationalData, pushToast]
  );

  const createBlock = useCallback(
    (type: 'boys' | 'girls', name: string, floors: string[]) => {
      const res = addHostelBlock(type, name, floors);
      if (res.ok) {
        syncLocalOperationalData(user);
        pushToast('success', `Block "${name}" added.`);
      } else {
        pushToast('error', res.error);
      }
      return res;
    },
    [user, syncLocalOperationalData, pushToast]
  );

  const createRoom = useCallback(
    (type: 'boys' | 'girls', blockId: string, roomNumber: string, floor: string, capacity: number) => {
      const res = addHostelRoom(type, blockId, roomNumber, floor, capacity);
      if (res.ok) {
        syncLocalOperationalData(user);
        pushToast('success', `Room ${roomNumber.toUpperCase()} added.`);
      } else {
        pushToast('error', res.error);
      }
      return res;
    },
    [user, syncLocalOperationalData, pushToast]
  );

  const setRoomCapacity = useCallback(
    (type: 'boys' | 'girls', blockId: string, roomId: string, capacity: number) => {
      const res = updateRoomCapacity(type, blockId, roomId, capacity);
      if (res.ok) {
        syncLocalOperationalData(user);
        pushToast('success', 'Room capacity updated.');
      } else {
        pushToast('error', res.error);
      }
      return res;
    },
    [user, syncLocalOperationalData, pushToast]
  );

  const assignRoom = useCallback(
    async (type: 'boys' | 'girls', blockId: string, roomId: string, studentId: string) => {
      const res = assignStudentToRoom(type, blockId, roomId, studentId, users);
      if (res.ok) {
        await updateUserAccount(studentId, res.placement);
        syncLocalOperationalData(user);
        await syncUsersFromServer(user);
        pushToast('success', 'Student assigned to room.');
      } else {
        pushToast('error', res.error);
      }
      return res;
    },
    [user, users, syncLocalOperationalData, syncUsersFromServer, pushToast]
  );

  const unassignRoom = useCallback(
    async (type: 'boys' | 'girls', blockId: string, roomId: string, studentId: string) => {
      const res = unassignStudentFromRoom(type, blockId, roomId, studentId);
      if (res.ok) {
        await updateUserAccount(studentId, {
          hostelBlock: '',
          floor: '',
          roomNumber: '',
        });
        syncLocalOperationalData(user);
        await syncUsersFromServer(user);
        pushToast('info', 'Student removed from room.');
      } else {
        pushToast('error', res.error);
      }
      return res;
    },
    [user, syncLocalOperationalData, syncUsersFromServer, pushToast]
  );

  const restoreSampleData = useCallback(() => {
    resetDemoData();
    syncLocalOperationalData(user);
    pushToast('info', 'Sample demonstration data restored.');
  }, [user, syncLocalOperationalData, pushToast]);

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.isRead).length,
    [notifications]
  );

  const value = useMemo<AppContextValue>(
    () => ({
      user,
      authReady,
      hasConfiguredAccounts,
      departments,
      selectedModule,
      setSelectedModule,
      users,
      complaints,
      notifications,
      unreadCount,
      hostels,
      toasts,
      dismissToast,
      pushToast,
      refreshAll,
      login,
      demoLogin,
      logout,
      updateProfile,
      submitComplaint,
      changeComplaintStatus,
      addRemark,
      changePriority,
      markRead,
      markAllRead,
      createUser,
      updateUser,
      toggleUserStatus,
      resetPassword,
      renameHostel,
      createBlock,
      createRoom,
      setRoomCapacity,
      assignRoom,
      unassignRoom,
      restoreSampleData,
    }),
    [
      user,
      authReady,
      hasConfiguredAccounts,
      departments,
      selectedModule,
      setSelectedModule,
      users,
      complaints,
      notifications,
      unreadCount,
      hostels,
      toasts,
      dismissToast,
      pushToast,
      refreshAll,
      login,
      demoLogin,
      logout,
      updateProfile,
      submitComplaint,
      changeComplaintStatus,
      addRemark,
      changePriority,
      markRead,
      markAllRead,
      createUser,
      updateUser,
      toggleUserStatus,
      resetPassword,
      renameHostel,
      createBlock,
      createRoom,
      setRoomCapacity,
      assignRoom,
      unassignRoom,
      restoreSampleData,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider.');
  return ctx;
}
