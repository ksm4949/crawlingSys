"use client";

import { Alert, Box, Button, CircularProgress, Paper, Stack, TextField, Typography } from "@mui/material";
import type { Session, SupabaseClient } from "@supabase/supabase-js";
import { createContext, type FormEvent, type ReactNode, useContext, useEffect, useMemo, useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabaseBrowser";
import type { UserRole } from "@/lib/auth";

type AccountUser = {
  readonly id: string;
  readonly email: string;
  readonly name: string;
  readonly role: UserRole;
};

type AuthContextValue = {
  readonly session: Session;
  readonly account: AccountUser;
  readonly signOut: () => Promise<void>;
};

type AuthGateProps = {
  readonly children: ReactNode;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function useAuthAccount() {
  const value = useContext(AuthContext);
  if (!value) {
    throw new Error("AuthGate is required");
  }

  return value;
}

export function AuthGate({ children }: AuthGateProps) {
  const supabase = useMemo(() => createSupabaseBrowserClient(), []);
  const [session, setSession] = useState<Session | null>(null);
  const [account, setAccount] = useState<AccountUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function loadProfile(nextSession: Session | null) {
      setSession(nextSession);

      if (!nextSession) {
        setAccount(null);
        setLoading(false);
        return;
      }

      const response = await fetch("/api/auth/profile", {
        headers: { authorization: `Bearer ${nextSession.access_token}` }
      });

      if (!response.ok) {
        throw new Error("계정 정보를 불러오지 못했습니다.");
      }

      const profile = parseProfileResponse(await response.json());
      if (!profile) {
        throw new Error("계정 정보 응답이 올바르지 않습니다.");
      }

      if (active) {
        setAccount(profile);
        setLoading(false);
      }
    }

    supabase.auth
      .getSession()
      .then(({ data, error: sessionError }) => {
        if (sessionError) {
          throw sessionError;
        }
        return loadProfile(data.session);
      })
      .catch((loadError: unknown) => {
        if (active) {
          setError(loadError instanceof Error ? loadError.message : "로그인 상태를 확인하지 못했습니다.");
          setLoading(false);
        }
      });

    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      loadProfile(nextSession).catch((profileError: unknown) => {
        if (active) {
          setError(profileError instanceof Error ? profileError.message : "계정 정보를 불러오지 못했습니다.");
          setLoading(false);
        }
      });
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [supabase]);

  async function signOut() {
    const { error: signOutError } = await supabase.auth.signOut();
    if (signOutError) {
      setError(signOutError.message);
    }
  }

  if (loading) {
    return (
      <Box sx={{ minHeight: "100vh", display: "grid", placeItems: "center", bgcolor: "#f4f7fb" }}>
        <CircularProgress />
      </Box>
    );
  }

  if (!session || !account) {
    return <LoginScreen error={error} onError={setError} supabase={supabase} />;
  }

  return <AuthContext.Provider value={{ session, account, signOut }}>{children}</AuthContext.Provider>;
}

function LoginScreen({
  error,
  onError,
  supabase
}: {
  readonly error: string | null;
  readonly onError: (message: string | null) => void;
  readonly supabase: SupabaseClient;
}) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function submitLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    onError(null);

    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password
    });

    if (signInError) {
      onError(signInError.message);
      setSubmitting(false);
    }
  }

  return (
    <Box sx={{ minHeight: "100vh", display: "grid", placeItems: "center", bgcolor: "#f4f7fb", p: 2 }}>
      <Paper component="form" onSubmit={submitLogin} sx={{ width: "100%", maxWidth: 420, p: 3, border: "1px solid #e7ebf3" }}>
        <Stack spacing={2}>
          <Box>
            <Typography sx={{ color: "#0f172a", fontSize: 24, fontWeight: 900 }}>GovBiz Finder 로그인</Typography>
            <Typography sx={{ mt: 0.5, color: "#64748b", fontSize: 13 }}>
              Supabase 계정으로 접속하면 역할에 따라 메뉴와 작업 권한이 적용됩니다.
            </Typography>
          </Box>
          {error ? <Alert severity="warning">{error}</Alert> : null}
          <TextField
            label="이메일"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
            fullWidth
          />
          <TextField
            label="비밀번호"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
            fullWidth
          />
          <Button type="submit" variant="contained" disabled={submitting} sx={{ py: 1.2, fontWeight: 900 }}>
            {submitting ? "로그인 중" : "로그인"}
          </Button>
        </Stack>
      </Paper>
    </Box>
  );
}

function parseProfileResponse(value: unknown): AccountUser | null {
  if (!value || typeof value !== "object") {
    return null;
  }

  const user = Reflect.get(value, "user");
  if (!user || typeof user !== "object") {
    return null;
  }

  const id = Reflect.get(user, "id");
  const email = Reflect.get(user, "email");
  const name = Reflect.get(user, "name");
  const role = Reflect.get(user, "role");
  if (typeof id !== "string" || typeof email !== "string" || typeof name !== "string" || (role !== "admin" && role !== "user")) {
    return null;
  }

  return { id, email, name, role };
}
