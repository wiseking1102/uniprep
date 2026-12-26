import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { INDEPENDENCE_NOTICE } from "@/config/brand";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-dvh flex-col bg-primary-tint">
      <header className="frosted sticky top-0 z-30 border-b-4 border-[var(--cover-amber)]">
        <div className="mx-auto flex h-12 w-full max-w-6xl items-center justify-center px-5 sm:h-13">
          <Link
            href="/"
            className="text-[1.0625rem] font-semibold tracking-[-0.02em] text-ink"
          ><Logo /></Link>
        </div>
      </header>
      <main
        id="main"
        className="flex flex-1 items-start justify-center px-5 py-12 sm:py-20"
      >
        <div className="w-full max-w-[26rem]">{children}</div>
      </main>
      <footer className="border-t border-black/[0.06]">
        <p className="mx-auto w-full max-w-3xl px-5 py-6 text-center text-[0.8125rem] text-ink-muted">
          {INDEPENDENCE_NOTICE}
        </p>
      </footer>
    </div>
  );
}
