"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { FieldError, Label } from "@/components/ui/field";
import { PasswordInput } from "@/components/ui/password-input";
import { updatePasswordAction } from "../actions";

export function UpdatePasswordForm() {
  const [state, action, pending] = useActionState(updatePasswordAction, {});
  return (
    <form action={action} className="space-y-4 rounded-[24px] bg-surface p-7 shadow-[var(--shadow-soft)]">
      <h1 className="text-[2rem]">Set a new password</h1>
      <div>
        <Label htmlFor="password">New password (at least 8 characters)</Label>
        <PasswordInput id="password" name="password" autoComplete="new-password" minLength={8} required className="mt-1.5" />
      </div>
      {state.error ? <FieldError>{state.error}</FieldError> : null}
      <Button type="submit" size="lg" block disabled={pending}>{pending ? "Saving..." : "Save password"}</Button>
    </form>
  );
}
