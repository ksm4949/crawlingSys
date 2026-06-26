import { describe, expect, it } from "vitest";
import { resolveSupabaseConfig } from "./supabase";

describe("resolveSupabaseConfig", () => {
  it("uses publishable key when service role key is not configured", () => {
    const config = resolveSupabaseConfig({
      NEXT_PUBLIC_SUPABASE_URL: "https://example.supabase.co",
      NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_test"
    });

    expect(config).toEqual({
      url: "https://example.supabase.co",
      key: "sb_publishable_test"
    });
  });
});
