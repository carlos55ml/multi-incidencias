import type { AuthUser, TenantInfo } from "@app/shared";
import { apiRequest } from "./client";

export interface AuthResponse {
  token: string;
  user: AuthUser;
  tenant: TenantInfo;
}

export interface MeResponse {
  user: AuthUser;
  tenant: TenantInfo;
}

export function register(data: {
  email: string;
  password: string;
  tenantName: string;
}) {
  return apiRequest<AuthResponse>("/api/auth/register", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export function login(data: { email: string; password: string }) {
  return apiRequest<AuthResponse>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export function getMe() {
  return apiRequest<MeResponse>("/api/auth/me");
}
