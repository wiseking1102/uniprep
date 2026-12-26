import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import {
  INDEPENDENCE_NOTICE,
  LEGAL_ENTITY,
  TAGLINE,
} from "@/config/brand";

const groups = [
  {
    title: "Product",
    links: [
      { href: "/subjects", label: "UTME subjects" },
      { href: "/how-it-works", label: "How it works" },
      { href: "/pricing", label: "Pricing" },
      { href: "/help", label: "Help" },
    ],
  },
  {
    title: "Company",
    links: [
      { href: "/about", label: "About" },
      { href: "/privacy", label: "Privacy" },
      { href: "/terms", label: "Terms" },
      { href: "/refunds", label: "Refunds" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-black/[0.06] bg-page">
      <div className="mx-auto w-full max-w-6xl px-5 py-14">
        <div className="grid gap-10 sm:grid-cols-3">
          <div>
            <Logo />
            <p className="measure mt-2 text-[0.8125rem] leading-relaxed text-ink-muted">
              {TAGLINE}
            </p>
          </div>
          {groups.map((group) => (
            <nav key={group.title} aria-label={group.title}>
              <h2 className="text-[0.8125rem] font-semibold text-ink">
                {group.title}
              </h2>
              <ul className="mt-3 space-y-0.5">
                {group.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="flex min-h-9 items-center text-[0.8125rem] text-ink-muted transition-colors hover:text-ink"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <div className="mt-12 border-t border-black/[0.06] pt-6">
          <p className="measure text-[0.8125rem] leading-relaxed text-ink-muted">
            {INDEPENDENCE_NOTICE}
          </p>
          <p className="mt-1.5 text-[0.8125rem] text-ink-muted">
            {LEGAL_ENTITY}. Sample questions are original and fictional.
          </p>
        </div>
      </div>
    </footer>
  );
}
