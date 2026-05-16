import { type DefaultSession } from "next-auth"
import type { BackendTenant } from "./auth.types"

declare module "next-auth" {
  /**
   * Extiende la sesión con los campos customizados de ColTrade.
   */
  interface Session {
    accessToken: string
    tenant: BackendTenant
    user: {
      id: string
      role: string
      tenantId: string
    } & DefaultSession["user"]
  }

  /**
   * Extiende User para incluir campos extra que se guardan en el JWT.
   */
  interface User {
    accessToken?: string
    role?: string
    tenantId?: string
    tenant?: BackendTenant
    phoneNumber?: string | null
    phoneVerified?: boolean
    emailVerified?: boolean
  }
}

declare module "next-auth/jwt" {
  /**
   * Extiende el JWT token con los campos de ColTrade.
   */
  interface JWT {
    accessToken?: string
    role?: string
    tenantId?: string
    tenant?: BackendTenant
  }
}
