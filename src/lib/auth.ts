import { getSupabaseAdmin } from "./supabase";

export const USER_ROLES = ["admin", "user"] as const;

export type UserRole = (typeof USER_ROLES)[number];

export type UserProfile = {
  readonly user_id: string;
  readonly email: string;
  readonly name: string | null;
  readonly role: UserRole;
};

type ApiError = {
  readonly ok: false;
  readonly status: number;
  readonly message: string;
};

type ApiSuccess<T> = {
  readonly ok: true;
  readonly value: T;
};

type AuthenticatedUser = {
  readonly id: string;
  readonly email: string;
  readonly name: string;
  readonly role: UserRole;
};

export type AuthResult = ApiSuccess<AuthenticatedUser> | ApiError;

export function isUserRole(value: string): value is UserRole {
  return value === "admin" || value === "user";
}

export function parseBearerToken(authorizationHeader: string | null): ApiSuccess<string> | ApiError {
  const prefix = "Bearer ";
  if (!authorizationHeader?.startsWith(prefix)) {
    return { ok: false, status: 401, message: "Unauthorized" };
  }

  const token = authorizationHeader.slice(prefix.length).trim();
  if (!token) {
    return { ok: false, status: 401, message: "Unauthorized" };
  }

  return { ok: true, value: token };
}

export async function requireAuthenticatedUser(authorizationHeader: string | null): Promise<AuthResult> {
  const token = parseBearerToken(authorizationHeader);
  if (!token.ok) {
    return token;
  }

  const supabase = getSupabaseAdmin();
  const {
    data: { user },
    error: userError
  } = await supabase.auth.getUser(token.value);

  if (userError || !user?.email) {
    return { ok: false, status: 401, message: "Unauthorized" };
  }

  const profile = await findOrCreateUserProfile(user.id, user.email);
  if (!profile.ok) {
    return profile;
  }

  return {
    ok: true,
    value: {
      id: user.id,
      email: profile.value.email,
      name: profile.value.name?.trim() || profile.value.email,
      role: profile.value.role
    }
  };
}

export async function requireAdminUser(authorizationHeader: string | null): Promise<AuthResult> {
  const auth = await requireAuthenticatedUser(authorizationHeader);
  if (!auth.ok) {
    return auth;
  }

  if (auth.value.role !== "admin") {
    return { ok: false, status: 403, message: "Forbidden" };
  }

  return auth;
}

async function findOrCreateUserProfile(userId: string, email: string): Promise<ApiSuccess<UserProfile> | ApiError> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("user_profiles")
    .select("user_id,email,name,role")
    .eq("user_id", userId)
    .maybeSingle<UserProfile>();

  if (error) {
    return { ok: false, status: 500, message: "Profile lookup failed" };
  }

  if (data) {
    if (!isUserRole(data.role)) {
      return { ok: false, status: 500, message: "Invalid profile role" };
    }
    return { ok: true, value: data };
  }

  const { data: created, error: createError } = await supabase
    .from("user_profiles")
    .insert({ user_id: userId, email, name: email, role: "user" })
    .select("user_id,email,name,role")
    .single<UserProfile>();

  if (createError || !created) {
    return { ok: false, status: 500, message: "Profile creation failed" };
  }

  return { ok: true, value: created };
}
