import { createContext, useCallback, useContext, useEffect, useMemo, useState, ReactNode } from 'react';
import { api, getToken, setToken, SESSION_SUFFIX } from '../lib/api';

export type Role = 'student' | 'organizer' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  /** Organizers only: true once an admin has approved the account */
  verified?: boolean;
}

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  /** `portal` decides who may sign in: the public form refuses admins, the /admin form accepts only admins. */
  login: (email: string, password: string, portal?: 'public' | 'admin') => Promise<User>;
  signup: (data: { name: string; email: string; password: string; role: 'student' | 'organizer' }) => Promise<User>;
  logout: () => void;
  /** Event ids the logged-in student is registered for */
  registeredIds: Set<string>;
  refreshRegistrations: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);
const USER_KEY = `cems_user${SESSION_SUFFIX}`;

function decodeJwt(token: string): { id: string; role: Role; exp?: number } | null {
  try {
    const part = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    return JSON.parse(atob(part));
  } catch {
    return null;
  }
}

function loadStoredUser(): User | null {
  try {
    const token = getToken();
    const raw = localStorage.getItem(USER_KEY);
    if (!token || !raw) return null;
    const payload = decodeJwt(token);
    if (!payload || (payload.exp && payload.exp * 1000 < Date.now())) return null; // expired
    return JSON.parse(raw) as User;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => loadStoredUser());
  const [registeredIds, setRegisteredIds] = useState<Set<string>>(new Set());
  const [loading] = useState(false);

  const persist = (token: string | null, u: User | null) => {
    setToken(token);
    try {
      if (u) localStorage.setItem(USER_KEY, JSON.stringify(u));
      else localStorage.removeItem(USER_KEY);
    } catch {
      /* ignore */
    }
    setUser(u);
  };

  const refreshRegistrations = useCallback(async () => {
    if (!user || user.role !== 'student') {
      setRegisteredIds(new Set());
      return;
    }
    try {
      const regs = await api.get<any[]>('/registrations/me');
      setRegisteredIds(new Set(regs.filter((r) => r.event).map((r) => String(r.event._id))));
    } catch {
      /* non-fatal: buttons just won't show "registered" */
    }
  }, [user]);

  useEffect(() => {
    refreshRegistrations();
  }, [refreshRegistrations]);

  const login = useCallback(async (email: string, password: string, portal: 'public' | 'admin' = 'public') => {
    const res = await api.post<{ token: string; user?: User }>('/auth/login', { email, password });
    const payload = decodeJwt(res.token);
    // Newer backend returns `user`; fall back to what is inside the token.
    const u: User = res.user
      ? { ...res.user, id: String((res.user as any).id ?? payload?.id) }
      : { id: payload?.id ?? '', name: email.split('@')[0], email, role: payload?.role ?? 'student' };
    if (portal === 'public' && u.role === 'admin') {
      throw new Error('Admin accounts sign in through the admin portal.');
    }
    if (portal === 'admin' && u.role !== 'admin') {
      throw new Error('This account does not have admin access.');
    }
    persist(res.token, u);
    return u;
  }, []);

  const signup = useCallback(
    async (data: { name: string; email: string; password: string; role: 'student' | 'organizer' }) => {
      await api.post('/auth/register', data);
      return login(data.email, data.password);
    },
    [login],
  );

  const logout = useCallback(() => {
    persist(null, null);
    setRegisteredIds(new Set());
  }, []);

  const value = useMemo(
    () => ({ user, loading, login, signup, logout, registeredIds, refreshRegistrations }),
    [user, loading, login, signup, logout, registeredIds, refreshRegistrations],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
