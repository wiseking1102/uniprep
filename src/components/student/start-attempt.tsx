"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/field";

type Props = {
  mode: "practice" | "mock" | "diagnostic";
  subjectId?: string;
  topicId?: string;
  templateId?: string;
  count?: number;
  label: string;
  size?: "md" | "lg";
  variant?: "primary" | "secondary";
};

export function StartAttempt({
  mode,
  subjectId,
  topicId,
  templateId,
  count,
  label,
  size = "md",
  variant = "primary",
}: Props) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function start() {
    setPending(true);
    setError(null);
    try {
      const response = await fetch("/api/attempts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode, subjectId, topicId, templateId, count }),
      });
      const data = (await response.json()) as { url?: string; error?: string };
      if (!response.ok || !data.url) {
        setError(data.error ?? "We could not start the attempt. Try again.");
        setPending(false);
        return;
      }
      router.push(data.url);
    } catch {
      setError(
        "The request did not reach the server. Check your connection, then try again.",
      );
      setPending(false);
    }
  }

  return (
    <div>
      <Button onClick={start} loading={pending} size={size} variant={variant}>
        {pending ? "Starting" : label}
      </Button>
      {error ? <FieldError>{error}</FieldError> : null}
    </div>
  );
}
