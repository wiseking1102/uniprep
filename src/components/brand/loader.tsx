import { LogoMark } from "@/components/brand/logo";

export function Loader({ label = "Opening your books" }: { label?: string }) {
  return (
    <div role="status" className="loader flex min-h-[60dvh] flex-col items-center justify-center gap-5">
      <LogoMark className="loader-mark h-16 w-auto" />
      <span aria-hidden="true" className="flex items-end gap-1.5">
        <span className="loader-book bg-[var(--cover-blue)]" />
        <span className="loader-book bg-[var(--cover-amber)]" />
        <span className="loader-book bg-[var(--cover-teal)]" />
        <span className="loader-book bg-[var(--cover-wine)]" />
      </span>
      <p className="text-sm font-semibold text-ink-muted">{label}</p>
    </div>
  );
}
