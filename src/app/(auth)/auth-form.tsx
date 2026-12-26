"use client";

import { useState, useActionState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { FieldError, Input, Label } from "@/components/ui/field";
import { Notice } from "@/components/ui/notice";
import { PasswordInput } from "@/components/ui/password-input";
import { PhoneAuth } from "./phone-auth";
import { googleSignInAction } from "./actions";
import type { AuthState } from "./actions";

type Props = {
  mode: "sign-in" | "sign-up" | "recover";
  action: (state: AuthState, formData: FormData) => Promise<AuthState>;
  next?: string;
  oauthError?: boolean;
};

const copy = {
  "sign-in": { title: "Sign in", submit: "Sign in", password: "Password", footer: <>New here? <Link href="/sign-up" className="text-primary hover:underline">Create an account</Link></> },
  "sign-up": { title: "Create your account", submit: "Create account", password: "Password (at least 8 characters)", footer: <>Already have an account? <Link href="/sign-in" className="text-primary hover:underline">Sign in</Link></> },
  recover: { title: "Recover your account", submit: "Send recovery link", password: "", footer: <Link href="/sign-in" className="text-primary hover:underline">Back to sign in</Link> },
} as const;

export function AuthForm({ mode, action, next, oauthError = false }: Props) {
  const [state, formAction, pending] = useActionState(action, {});
  const [googleState, googleAction, googlePending] = useActionState(googleSignInAction, {});
  const [method, setMethod] = useState<"email" | "phone">("email");
  const text = copy[mode];
  return (
    <div className="rounded-[24px] bg-surface p-7 shadow-[var(--shadow-soft)] sm:p-9">
      <h1 className="text-[2rem] leading-[1.08] tracking-[-0.03em]">{text.title}</h1>
      <p className="mt-2 text-[0.9375rem] leading-relaxed text-ink-muted">{mode === "sign-up" ? "Create your account with Google, email address or mobile number." : mode === "recover" ? "Enter the email on your account. We send a link, never the password." : "Sign in with Google, your email address or verified mobile number."}</p>
      {oauthError ? <div className="mt-5"><FieldError>Google sign-in could not be completed. Please try again or use another sign-in method.</FieldError></div> : null}
      {mode !== "recover" ? (
        <>
          <form action={googleAction} className="mt-6 space-y-2">
            {next ? <input type="hidden" name="next" value={next} /> : null}
            <Button type="submit" size="lg" block variant="secondary" loading={googlePending}>
              {googlePending ? "Connecting to Google..." : "Continue with Google"}
            </Button>
            {googleState.error ? <FieldError>{googleState.error}</FieldError> : null}
          </form>
          <div className="my-5 flex items-center gap-3 text-xs text-ink-muted">
            <span className="h-px flex-1 bg-black/10" />
            <span>OR USE EMAIL OR PHONE</span>
            <span className="h-px flex-1 bg-black/10" />
          </div>
          <div className="grid grid-cols-2 rounded-xl bg-page p-1" role="tablist" aria-label="Sign-in method">
            <button type="button" role="tab" aria-selected={method === "email"} onClick={() => setMethod("email")} className={"min-h-12 rounded-lg text-sm font-medium transition-colors " + (method === "email" ? "bg-surface text-ink shadow-sm" : "text-ink-muted hover:text-ink")}>Email</button>
            <button type="button" role="tab" aria-selected={method === "phone"} onClick={() => setMethod("phone")} className={"min-h-12 rounded-lg text-sm font-medium transition-colors " + (method === "phone" ? "bg-surface text-ink shadow-sm" : "text-ink-muted hover:text-ink")}>Phone number</button>
          </div>
        </>
      ) : null}
      {method === "phone" && mode !== "recover" ? <div className="mt-6"><PhoneAuth mode={mode} next={next} /></div> : (
        <form action={formAction} className="mt-6 space-y-4" noValidate>
          {next ? <input type="hidden" name="next" value={next} /> : null}
          <div>
            <Label htmlFor="email" className="text-[0.9375rem]">Email</Label>
            <Input id="email" name="email" type="email" autoComplete="email" inputMode="email" required className="mt-1.5" />
          </div>
          {mode !== "recover" ? <div><Label htmlFor="password" className="text-[0.9375rem]">{text.password}</Label><PasswordInput id="password" name="password" autoComplete={mode === "sign-up" ? "new-password" : "current-password"} minLength={8} required className="mt-1.5" /></div> : null}
          {state.error ? <FieldError>{state.error}</FieldError> : null}
          {state.message ? <Notice tone="success">{state.message}</Notice> : null}
          <Button type="submit" size="lg" block loading={pending} className="mt-2">{pending ? "Working..." : text.submit}</Button>
        </form>
      )}
      <div className="mt-6 space-y-2.5 text-center text-[0.8125rem] text-ink-muted">
        <p>{text.footer}</p>
        {mode === "sign-in" ? <p><Link href="/recover" className="text-primary hover:underline">Forgot your password?</Link></p> : null}
        {mode === "sign-up" ? <p className="leading-relaxed">By creating an account you accept the <Link href="/terms" className="text-primary hover:underline">terms</Link> and the <Link href="/privacy" className="text-primary hover:underline">privacy notice</Link>. These are drafts until legal review finishes.</p> : null}
      </div>
    </div>
  );
}
