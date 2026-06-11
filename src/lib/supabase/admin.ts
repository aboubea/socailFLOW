import { createClient, type SupabaseClient } from '@supabase/supabase-js';

/**
 * Client Supabase service-role : réservé aux workers et aux routes API
 * serveur. Contourne le RLS — ne jamais exposer côté client.
 */
export function getSupabaseAdmin(): SupabaseClient {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false } },
  );
}
