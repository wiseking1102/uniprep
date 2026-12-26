import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/supabase/server";
import { UpdatePasswordForm } from "./form";

export const metadata: Metadata = { title: "Set a new password" };

export default async function UpdatePasswordPage() {
  if (!(await getCurrentUser())) redirect("/recover");
  return <UpdatePasswordForm />;
}
