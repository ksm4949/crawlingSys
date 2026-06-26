import { createClient } from "@supabase/supabase-js";

type SupabaseEnv = Record<string, string | undefined>;

export function resolveSupabaseConfig(env: SupabaseEnv) {
  const url = env.NEXT_PUBLIC_SUPABASE_URL;
  const key = env.SUPABASE_SERVICE_ROLE_KEY || env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !key) {
    throw new Error("Supabase environment variables are missing");
  }

  return { url, key };
}

export function getSupabaseAdmin() {
  const { url, key } = resolveSupabaseConfig(process.env);

  return createClient(url, key, {
    auth: {
      persistSession: false
    }
  });
}
