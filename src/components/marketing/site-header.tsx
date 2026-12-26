import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { PRODUCT_NAME } from "@/config/brand";
import { ButtonLink } from "@/components/ui/button";

const links = [
  { href: "/subjects", label: "Subjects" },
  { href: "/how-it-works", label: "How it works" },
  { href: "/pricing", label: "Pricing" },
  { href: "/help", label: "Help" },
];

export function SiteHeader() {
  return (
    <header className="frosted sticky top-0 z-30 border-b border-border">
      <div className="mx-auto flex h-12 w-full max-w-6xl items-center justify-between gap-6 px-5 sm:h-13">
        <Link
          href="/"
          className="text-[1.0625rem] font-semibold tracking-[-0.02em] text-ink"
          aria-label={`${PRODUCT_NAME} home`}
        ><Logo /></Link>
        <nav aria-label="Main" className="hidden flex-1 justify-center md:flex">
          <ul className="flex items-center gap-1">
            {links.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="flex min-h-9 items-center rounded-full px-3.5 text-[0.8125rem] text-ink/80 transition-colors duration-200 hover:text-ink"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center gap-2">
          <ButtonLink href="/sign-up" size="sm" className="text-[0.8125rem]">
            Start free
          </ButtonLink>
          <details className="group relative md:hidden">
            <summary
              className="flex size-9 cursor-pointer list-none items-center justify-center rounded-full text-ink/70 transition-colors hover:text-ink [&::-webkit-details-marker]:hidden"
              aria-label="Open menu"
            >
              <span aria-hidden="true" className="grid gap-[5px]">
                <span className="h-[1.5px] w-[18px] rounded-full bg-current" />
                <span className="h-[1.5px] w-[18px] rounded-full bg-current" />
              </span>
            </summary>
            <div className="absolute right-0 top-11 w-52 overflow-hidden rounded-[16px] border border-black/[0.06] bg-surface p-1.5 shadow-[var(--shadow-overlay)]">
              <ul>
                {links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="flex min-h-10 items-center rounded-[10px] px-3 text-[0.9375rem] text-ink hover:bg-surface-muted"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
                <li>
                  <Link
                    href="/sample"
                    className="flex min-h-10 items-center rounded-[10px] px-3 text-[0.9375rem] text-ink hover:bg-surface-muted"
                  >
                    Free sample
                  </Link>
                </li>
              </ul>
            </div>
          </details>
        </div>
      </div>
    </header>
  );
}
