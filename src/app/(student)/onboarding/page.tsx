import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { listSubjects } from "@/features/auth/profile";
import { saveSubjectsAction } from "./actions";
import { OnboardingForm } from "./onboarding-form";

export const metadata: Metadata = { title: "Choose your subjects" };

export default async function OnboardingPage() {
  const subjects = await listSubjects();
  if (subjects.length === 0) {
    redirect("/dashboard");
  }
  return (
    <div className="max-w-2xl">
      <header className="page-band" style={{ "--band": "var(--cover-blue)" } as React.CSSProperties}>
      <p className="text-[0.9375rem] font-semibold text-primary">
        Set up
      </p>
      <h1 className="mt-1.5 text-[2rem] leading-[1.08] tracking-[-0.03em] sm:text-[2.5rem]">
        Choose four subjects
      </h1>
      <p className="measure mt-3 text-ink-muted">
        Pick the four subjects you plan to sit. You can change them later in your
        profile. English is part of every UTME paper, so we add it for you.
      </p>
      </header>
      <OnboardingForm
        subjects={subjects.map((subject) => ({
          id: subject.id,
          name: subject.name,
          code: subject.code,
        }))}
        action={saveSubjectsAction}
      />
    </div>
  );
}
