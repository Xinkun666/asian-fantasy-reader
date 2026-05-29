"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link, useRouter } from "@/i18n/navigation";
import { createClient } from "@/lib/supabase/client";
import { hasSupabaseConfig } from "@/lib/supabase/config";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

interface AuthFormProps {
  mode: "login" | "signup";
}

export function AuthForm({ mode }: AuthFormProps) {
  const t = useTranslations("auth");
  const common = useTranslations("common");
  const locale = useLocale();
  const router = useRouter();
  const isSupabaseConfigured = hasSupabaseConfig();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!isSupabaseConfigured) {
      setError(t("supabaseNotConfigured"));
      return;
    }

    if (!email.trim()) {
      setError(t("emailRequired"));
      return;
    }
    if (!password) {
      setError(t("passwordRequired"));
      return;
    }
    if (mode === "signup" && password !== confirmPassword) {
      setError(t("passwordMismatch"));
      return;
    }

    setLoading(true);

    try {
      const supabase = createClient();

      if (mode === "signup") {
        const { error: signUpError } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/api/auth/callback?next=/${locale}`,
            data: {
              display_name: displayName || email.split("@")[0],
            },
          },
        });
        if (signUpError) {
          setError(signUpError.message);
          return;
        }
        router.push("/");
        router.refresh();
      } else {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (signInError) {
          setError(signInError.message);
          return;
        }
        router.push("/");
        router.refresh();
      }
    } catch {
      setError(common("error"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-sm space-y-4">
      <h1 className="text-2xl font-bold text-center text-neutral-900 dark:text-white">
        {mode === "login" ? t("loginTitle") : t("signupTitle")}
      </h1>

      {!isSupabaseConfigured && (
        <div className="rounded-md bg-amber-50 p-3 text-sm text-amber-800 dark:bg-amber-950/50 dark:text-amber-200">
          {t("supabaseNotConfigured")}
        </div>
      )}

      {mode === "signup" && (
        <Input
          label={t("displayName")}
          type="text"
          value={displayName}
          onChange={(e) => setDisplayName(e.target.value)}
          placeholder={t("displayNamePlaceholder")}
        />
      )}

      <Input
        label={t("email")}
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder={t("emailPlaceholder")}
        required
      />

      <Input
        label={t("password")}
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder={t("passwordPlaceholder")}
        required
      />

      {mode === "signup" && (
        <Input
          label={t("confirmPassword")}
          type="password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          placeholder={t("confirmPasswordPlaceholder")}
          required
        />
      )}

      {error && (
        <div className="rounded-md bg-red-50 p-3 text-sm text-red-600 dark:bg-red-950/50 dark:text-red-400">
          {error}
        </div>
      )}

      <Button
        type="submit"
        className="w-full"
        disabled={loading || !isSupabaseConfigured}
      >
        {loading
          ? common("loading")
          : mode === "login"
            ? t("loginButton")
            : t("signupButton")}
      </Button>

      <p className="text-center text-sm text-neutral-500 dark:text-neutral-400">
        {mode === "login" ? (
          <>
            {t("noAccount")}{" "}
            <Link
              href="/signup"
              className="font-medium text-neutral-900 underline dark:text-white"
            >
              {t("signupLink")}
            </Link>
          </>
        ) : (
          <>
            {t("hasAccount")}{" "}
            <Link
              href="/login"
              className="font-medium text-neutral-900 underline dark:text-white"
            >
              {t("loginLink")}
            </Link>
          </>
        )}
      </p>
    </form>
  );
}
