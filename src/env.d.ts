declare namespace App {
  interface Locals {
    /** Cliente de Supabase de esta petición; null si faltan SUPABASE_URL / SUPABASE_KEY. */
    supabase: import('@supabase/supabase-js').SupabaseClient | null;
    /** Usuaria con sesión iniciada y verificada, o null. */
    user: import('@supabase/supabase-js').User | null;
  }
}
