"use client";

import { useLinkStatus } from "next/link";

export function Spinner() {
  return <span aria-hidden="true" className="spinner" />;
}

/** Shows only while the surrounding Link is navigating. */
export function LinkSpinner() {
  const { pending } = useLinkStatus();
  return pending ? <Spinner /> : null;
}
