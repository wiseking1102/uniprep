"use server";

import { redirect } from "next/navigation";
import { createServerSupabase } from "@/lib/supabase/server";
import { credentialsSchema, emailSchema } from "@/lib/validation/schemas";
import { isSupabaseConfigured } from "@/lib/env";

export type AuthState = { error?: string; message?: string };

function notConfigured(): AuthState {
  return {
    error:
      "The database is not configured for this environment. Ask an administrator to set the Supabase keys.",
  };
}

function safeNext(value: FormDataEntryValue | null, fallback = "/dashboard") {
  return typeof value === "string" && value.startsWith("/") && !value.startsWith("//")
    ? value
    : fallback;
}

function authErrorMessage(error: { code?: string; message?: string }) {
  switch (error.code) {
    case "invalid_credentials":
      return "That email or password is incorrect. Check your details and try again.";
    case "email_not_confirmed":
      return "Please confirm your email address from the link we sent before signing in.";
    case "user_banned":
      return "This account is temporarily unavailable. Contact StudyFlect support.";
    case "over_request_rate_limit":
    case "over_email_send_rate_limit":
      return "Too many attempts. Wait a few minutes, then try again.";
    case "signup_disabled":
      return "New account registration is temporarily unavailable.";
    default:
      return "Sign-in could not be completed. Please try again. If this continues, contact StudyFlect support.";
  }
}

export async function signInAction(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  if (!isSupabaseConfigured) return notConfigured();

  const parsed = credentialsSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return { error: "Enter a valid email address and a password of at least 8 characters." };
  }

  try {
    const supabase = await createServerSupabase();
    const { error } = await supabase.auth.signInWithPassword(parsed.data);
    if (error) return { error: authErrorMessage(error) };
  } catch (error) {
    console.error("[auth:sign-in]", error);
    return { error: "StudyFlect couldn't reach the sign-in service. Check your connection and try again." };
  }

  redirect(safeNext(formData.get("next")));
}

export async function googleSignInAction(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  if (!isSupabaseConfigured) return notConfigured();

  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
  const next = safeNext(formData.get("next"));
  try {
    const supabase = await createServerSupabase();
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${siteUrl}/auth/callback?next=${encodeURIComponent(next)}`,
      },
    });
    if (error || !data.url) {
      console.error("[auth:google-start]", error);
      return { error: "Google sign-in couldn't start. Check that Google is enabled in Supabase Auth and try again." };
    }
    redirect(data.url);
  } catch (error) {
    if (error && typeof error === "object" && "digest" in error) throw error;
    console.error("[auth:google-start]", error);
    return { error: "Google sign-in couldn't start. Please try again." };
  }
}

export async function signUpAction(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  if (!isSupabaseConfigured) return notConfigured();

  const parsed = credentialsSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return { error: "Enter a valid email address and a password of at least 8 characters." };
  }

  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
  try {
    const supabase = await createServerSupabase();
    const { data, error } = await supabase.auth.signUp({
      email: parsed.data.email,
      password: parsed.data.password,
      options: { emailRedirectTo: `${siteUrl}/auth/callback?next=%2Fonboarding` },
    });

    if (error) {
      if (error.message.toLowerCase().includes("already")) {
        return { error: "An account already exists for this email. Sign in instead." };
      }
      return { error: authErrorMessage(error) };
    }

    if (!data.session) {
      return {
        message:
          "Check your inbox for a confirmation link. After you confirm, sign in and choose your subjects.",
      };
    }

    redirect("/onboarding");
  } catch (error) {
    if (error && typeof error === "object" && "digest" in error) throw error;
    console.error("[auth:sign-up]", error);
    return { error: "We couldn't create the account. Check your connection and try again." };
  }
}

export async function recoverAction(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  if (!isSupabaseConfigured) return notConfigured();

  const parsed = emailSchema.safeParse({ email: formData.get("email") });
  if (!parsed.success) return { error: "Enter a valid email address." };

  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
  try {
    const supabase = await createServerSupabase();
    const { error } = await supabase.auth.resetPasswordForEmail(parsed.data.email, {
      redirectTo: `${siteUrl}/auth/callback?next=%2Fupdate-password`,
    });
    if (error) return { error: authErrorMessage(error) };
  } catch (error) {
    console.error("[auth:recover]", error);
    return { error: "We couldn't send the recovery link. Please try again." };
  }

  return {
    message:
      "If an account exists for that email, a recovery link is on its way. The link expires in one hour.",
  };
}

export async function updatePasswordAction(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const password = String(formData.get("password") ?? "");
  if (password.length < 8 || password.length > 128) {
    return { error: "Use a password of at least 8 characters." };
  }
  const supabase = await createServerSupabase();
  const { error } = await supabase.auth.updateUser({ password });
  if (error) {
    return { error: "We could not change the password. Request a new recovery link and try again." };
  }
  redirect("/dashboard");
}

export async function signOutAction() {
  const supabase = await createServerSupabase();
  await supabase.auth.signOut();
  redirect("/");
}
