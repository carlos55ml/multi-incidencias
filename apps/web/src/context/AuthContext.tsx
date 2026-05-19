import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import type { AuthUser, TenantInfo } from "@app/shared";
import * as authApi from "../api/auth";
import { clearToken, getToken, setToken } from "../api/client";

interface AuthState {
  user: AuthUser | null;
  tenant: TenantInfo | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (
    email: string,
    password: string,
    tenantName: string
  ) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [tenant, setTenant] = useState<TenantInfo | null>(null);
  const [loading, setLoading] = useState(true);

  const applyAuth = useCallback((data: authApi.AuthResponse) => {
    setToken(data.token);
    setUser(data.user);
    setTenant(data.tenant);
  }, []);

  useEffect(() => {
    const token = getToken();
    if (!token) {
      setLoading(false);
      return;
    }

    authApi
      .getMe()
      .then((data) => {
        setUser(data.user);
        setTenant(data.tenant);
      })
      .catch(() => {
        clearToken();
      })
      .finally(() => setLoading(false));
  }, []);

  const login = useCallback(
    async (email: string, password: string) => {
      const data = await authApi.login({ email, password });
      applyAuth(data);
    },
    [applyAuth]
  );

  const register = useCallback(
    async (email: string, password: string, tenantName: string) => {
      const data = await authApi.register({ email, password, tenantName });
      applyAuth(data);
    },
    [applyAuth]
  );

  const logout = useCallback(() => {
    clearToken();
    setUser(null);
    setTenant(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{ user, tenant, loading, login, register, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return ctx;
}
