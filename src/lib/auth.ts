// src/lib/auth.ts
import NextAuth from 'next-auth';
import Credentials from 'next-auth/providers/credentials';
import type { LoginResponse } from '@/types/auth.types';
import type { BackendTenant } from '@/types/auth.types';

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [
    Credentials({
      name: 'credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials, req) {
        if (!credentials?.email || !credentials?.password) return null;

        let ipAddress = '';
        let userAgent = '';
        try {
          if (req && typeof req.headers?.get === 'function') {
            ipAddress = req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip') || '';
            userAgent = req.headers.get('user-agent') || '';
          }
        } catch (e) {}

        try {
          const res = await fetch(
            `${process.env.NEXT_PUBLIC_API_URL}/auth/login`,
            {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                email: credentials.email,
                password: credentials.password,
                ipAddress,
                userAgent,
              }),
            },
          );

          if (!res.ok) return null;

          const data: LoginResponse = await res.json();

          // El backend devuelve accessToken directamente (con fallbacks legacy)
          const token =
            data.accessToken || data.token || data.access_token || '';

          if (!token) return null;

          // El tenant viene anidado dentro de user.tenant en la respuesta del backend
          // Extraemos correctamente ambos: tenant y tenantId
          const tenant: BackendTenant | undefined =
            data.user?.tenant || data.tenant;

          const tenantId: string =
            data.user?.tenantId || tenant?.id || '';

          return {
            id: data.user.id,
            email: data.user.email,
            name: data.user.fullName,
            // Extra fields stored in NextAuth JWT
            accessToken: token,
            role: data.user.role,
            tenantId,
            tenant,
          };
        } catch {
          return null;
        }
      },
    }),
  ],

  callbacks: {
    async jwt({ token, user, trigger, session }) {
      if (user) {
        token.accessToken = user.accessToken;
        token.role = user.role;
        token.tenantId = user.tenantId;
        token.tenant = user.tenant;
      }
      if (trigger === 'update' && session) {
        if (session.name !== undefined) {
          token.name = session.name;
        }
      }
      return token;
    },
    async session({ session, token }) {
      session.accessToken = token.accessToken as string;
      session.user.role = token.role as string;
      session.user.tenantId = token.tenantId as string;
      session.tenant = token.tenant as BackendTenant;
      session.user.name = token.name as string;
      return session;
    },
  },

  pages: {
    signIn: '/login',
    error: '/login',
  },

  session: {
    strategy: 'jwt',
    maxAge: 8 * 60 * 60, // 8 hours — matches DIAN session
  },
});
