export type UserRole = "admin" | "member";
export type SubmissionStatus = "in_progress" | "completed";

export interface JwtPayload {
  sub: string;
  tenantId: string;
  role: UserRole;
  email: string;
}

export interface AuthUser {
  id: string;
  email: string;
  role: UserRole;
  tenantId: string;
}

export interface TenantInfo {
  id: string;
  name: string;
  slug: string;
}

export interface InterventionOption {
  id: string;
  label: string;
  value: string;
}

export interface FormSubmission {
  /** UUID — clave primaria, usado en rutas de la API */
  id: string;
  /** Código visible por tenant (ej. 00001A) */
  referenceId: string;
  nombre: string;
  apellidos: string;
  lugar: string;
  status: SubmissionStatus;
  interventionOptionId: string | null;
  interventionOption?: InterventionOption | null;
  userId: string;
  tenantId: string;
  createdAt: string;
  updatedAt: string;
}
