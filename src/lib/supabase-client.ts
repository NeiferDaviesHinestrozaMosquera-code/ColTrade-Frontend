// src/lib/supabase-client.ts
import { createClient } from '@supabase/supabase-js';

// Singleton instance para evitar inicializaciones múltiples en modo dev
// y el warning "Multiple GoTrueClient instances detected".
export const supabaseClient = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || 'http://localhost:54321',
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'ey...'
);
