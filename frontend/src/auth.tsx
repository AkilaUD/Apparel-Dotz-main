import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { api, getSession, subscribeSession } from './api';
import type { CurrentUser, RegisterInput, Session } from './types';

interface AuthState {
  session: Session | null;
  /** Null until the session has been checked, so guards do not bounce a signed-in user. */
  isAuthenticated: boolean;
  isAdmin: boolean;
  user: CurrentUser | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<Session>;
  register: (input: RegisterInput) => Promise<Session>;
  logout: () => Promise<void>;
  /** Re-read /auth/me, e.g. after updating the profile so the header shows the new name. */
  reloadUser: () => void;
  isSignedIn: () => boolean;
  isAdministrator: () => boolean;
}

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSessionState] = useState<Session | null>(getSession);
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(() => Boolean(getSession()));
  const [reloadToken, setReloadToken] = useState(0);

  const reloadUser = useCallback(() => setReloadToken(token => token + 1), []);

  // A logout triggered from a 401 handler fires outside React's knowledge, so mirror the module
  // level session into state to keep every consumer in sync.
  useEffect(() => subscribeSession(setSessionState), []);

  useEffect(() => {
    if (!session) {
      setUser(null);
      setIsLoading(false);
      return;
    }

    let live = true;

    api
      .me()
      .then(current => {
        if (!live) return;
        setUser(current);
        // Only report loading for the first load. Flipping this on every refresh would tear down
        // and rebuild consumers that gate on it, discarding their local state.
        setIsLoading(false);
      })
      .catch(() => {
        // The token is rejected even after a refresh attempt; treat the session as dead.
        if (!live) return;
        setUser(null);
        setIsLoading(false);
      });

    return () => {
      live = false;
    };
  }, [session, reloadToken]);

  const login = useCallback(async (email: string, password: string) => {
    const established = await api.login({ email, password });
    setUser(null);
    return established;
  }, []);

  const register = useCallback((input: RegisterInput) => api.register(input), []);

  const logout = useCallback(async () => {
    await api.logout();
    setUser(null);
  }, []);

  const value = useMemo<AuthState>(
    () => ({
      session,
      isAuthenticated: Boolean(session),
      isAdmin: session?.roles.includes('Admin') ?? false,
      user,
      isLoading,
      login,
      register,
      logout,
      reloadUser,
      isSignedIn: () => Boolean(session),
      isAdministrator: () => Boolean(session?.roles.includes('Admin')),
    }),
    [session, user, isLoading, login, register, logout, reloadUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside an AuthProvider.');
  return context;
}
