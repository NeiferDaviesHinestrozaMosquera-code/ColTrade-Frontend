// src/types/auth.types.ts

export interface BackendUser {
  id: string;
  email: string;
  fullName: string;
  role: 'ADMIN' | 'OPERATOR' | 'VIEWER';
  tenantId?: string;
  plan?: string;
  phoneNumber?: string | null;
  phoneVerified?: boolean;
  emailVerified?: boolean;
}

export interface BackendTenant {
  id: string;
  name: string;
  slug: string;
  planTier: string;
  nit?: string;
}

/**
 * Respuesta real del backend POST /auth/login
 * El tenant viene anidado dentro de user.tenant
 */
export interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  user: BackendUser & {
    tenant: BackendTenant;
  };
  // Alias legacy por si algún flujo alternativo los usa
  token?: string;
  access_token?: string;
  tenant?: BackendTenant;
}

export interface ColTradeSession {
  accessToken: string;
  user: BackendUser;
  tenant: BackendTenant;
}
