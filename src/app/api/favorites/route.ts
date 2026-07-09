import { NextRequest, NextResponse } from "next/server";
import { parseFavoriteInput } from "@/lib/api";
import { requireAuthenticatedUser } from "@/lib/auth";
import { getSupabaseAdmin } from "@/lib/supabase";

export async function GET(request: NextRequest) {
  const auth = await requireAuthenticatedUser(request.headers.get("authorization"));
  if (!auth.ok) {
    return NextResponse.json({ message: auth.message }, { status: auth.status });
  }

  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("user_favorite_announcements")
    .select("announcement_id,memo")
    .eq("user_id", auth.value.id)
    .order("created_at", { ascending: false });

  if (error) {
    if (isMissingFavoritesTable(error.code)) {
      return NextResponse.json({ announcement_ids: [], favorites: [] });
    }
    return NextResponse.json({ message: "Favorites lookup failed" }, { status: 500 });
  }

  const favorites = (data ?? []).map((item) => ({
    announcement_id: item.announcement_id,
    memo: item.memo ?? ""
  }));

  return NextResponse.json({ announcement_ids: favorites.map((item) => item.announcement_id), favorites });
}

export async function POST(request: NextRequest) {
  const auth = await requireAuthenticatedUser(request.headers.get("authorization"));
  if (!auth.ok) {
    return NextResponse.json({ message: auth.message }, { status: auth.status });
  }

  const body = parseFavoriteInput(await request.json().catch(() => ({})));
  if (!body.ok) {
    return NextResponse.json({ message: body.message }, { status: body.status });
  }

  const supabase = getSupabaseAdmin();
  const { error } = await supabase.from("user_favorite_announcements").upsert({
    user_id: auth.value.id,
    announcement_id: body.value.announcement_id,
    memo: body.value.memo
  });

  if (error) {
    return NextResponse.json({ message: "Favorite save failed" }, { status: 500 });
  }

  return NextResponse.json(body.value);
}

function isMissingFavoritesTable(code: string | undefined) {
  return code === "42P01" || code === "PGRST205";
}

export async function DELETE(request: NextRequest) {
  const auth = await requireAuthenticatedUser(request.headers.get("authorization"));
  if (!auth.ok) {
    return NextResponse.json({ message: auth.message }, { status: auth.status });
  }

  const body = parseFavoriteInput(await request.json().catch(() => ({})));
  if (!body.ok) {
    return NextResponse.json({ message: body.message }, { status: body.status });
  }

  const supabase = getSupabaseAdmin();
  const { error } = await supabase
    .from("user_favorite_announcements")
    .delete()
    .eq("user_id", auth.value.id)
    .eq("announcement_id", body.value.announcement_id);

  if (error) {
    return NextResponse.json({ message: "Favorite delete failed" }, { status: 500 });
  }

  return NextResponse.json({ announcement_id: body.value.announcement_id });
}
