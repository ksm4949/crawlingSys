"use client";

import { createClient } from "@supabase/supabase-js";

type BrowserEnv = Record<string, string | undefined>;

export function resolveSupabaseBrowserConfig(env: BrowserEnv) {
  const url = env.NEXT_PUBLIC_SUPABASE_URL;
  const key = env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !key) {
    throw new Error("Supabase public environment variables are missing");
  }

  return { url, key };
}

export function createSupabaseBrowserClient() {
  const { url, key } = resolveSupabaseBrowserConfig({
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
  });

  return createClient(url, key);
}
