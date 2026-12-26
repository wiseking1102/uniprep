import Link from "next/link";
import { LinkSpinner, Spinner } from "./spinner";
import type { ComponentProps } from "react";

type Variant = "accent" | "primary" | "secondary" | "quiet" | "danger" | "inverse";
type Size = "sm" | "md" | "lg";

const base =
  "inline-flex items-center justify-center gap-2 press rounded-[16px] font-bold tracking-[-0.01em] disabled:cursor-not-allowed disabled:opacity-50 select-none";

const variants: Record<Variant, string> = {
  accent: "lip-accent bg-[var(--cover-amber)] text-brand-deep hover:brightness-105",
  primary: "lip-primary bg-primary text-white hover:bg-primary-hover",
  secondary:
    "lip-soft bg-surface text-ink hover:bg-surface-muted",
  quiet: "bg-transparent text-primary hover:bg-primary-tint",
  danger: "bg-error text-white hover:opacity-90",
  inverse: "bg-surface text-ink hover:bg-surface-muted",
};

const sizes: Record<Size, string> = {
  sm: "min-h-10 px-4 text-sm",
  md: "min-h-11 px-5 text-[0.9375rem]",
  lg: "min-h-13 px-7 text-[1.0625rem]",
};

export type ButtonProps = ComponentProps<"button"> & {
  variant?: Variant;
  size?: Size;
  block?: boolean;
  loading?: boolean;
};

export function buttonClass(
  variant: Variant = "primary",
  size: Size = "md",
  block = false,
) {
  return [base, variants[variant], sizes[size], block ? "w-full" : ""]
    .filter(Boolean)
    .join(" ");
}

export function Button({
  variant = "primary",
  size = "md",
  block = false,
  className = "",
  type = "button",
  loading = false,
  children,
  disabled,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={[buttonClass(variant, size, block), className].join(" ")}
      {...props}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
    >
      {loading ? <Spinner /> : null}
      {children}
    </button>
  );
}

export function ButtonLink({
  variant = "primary",
  size = "md",
  block = false,
  className = "",
  children,
  ...props
}: ComponentProps<typeof Link> & {
  variant?: Variant;
  size?: Size;
  block?: boolean;
}) {
  return (
    <Link
      className={[buttonClass(variant, size, block), className].join(" ")}
      {...props}
    >
      {children}
      <LinkSpinner />
    </Link>
  );
}
