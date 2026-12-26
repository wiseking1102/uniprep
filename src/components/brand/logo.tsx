import { PRODUCT_NAME } from "@/config/brand";
import { MARK_PATH, MARK_VIEWBOX, WORD_PATH, WORD_VIEWBOX } from "./logo-paths";

/** The traced mark. The pencil inside it is coloured through design tokens. */
export function LogoMark({ className = "", tone = "brand" }: { className?: string; tone?: "brand" | "light" }) {
  return (
    <svg viewBox={MARK_VIEWBOX} className={className} aria-hidden="true" focusable="false">
      <g transform="scale(3.235)">
        <path fill="var(--cover-amber)" d="M167 0H444V88L430 110Q395 105 370 137Q350 100 310 100Q270 100 249 137Q220 95 180 108L167 82Z" />
        <path fill="var(--paper)" d="M180 108Q220 95 249 137Q270 100 310 100Q350 100 370 137Q395 105 430 110L296 346Z" />
        <path fill={tone === "light" ? "var(--cover-amber)" : "var(--brand-deep)"} d="M264 276H335L296 346Z" />
      </g>
      <path fill={tone === "light" ? "var(--surface)" : "var(--cover-blue)"} fillRule="evenodd" d={MARK_PATH} />
    </svg>
  );
}

export function Logo({ tone = "brand", className = "" }: { tone?: "brand" | "light"; className?: string }) {
  return (
    <span className={"inline-flex items-center gap-2.5 " + className}>
      <LogoMark tone={tone} className="h-7 w-auto" />
      <svg viewBox={WORD_VIEWBOX} className="h-3.5 w-auto" role="img" aria-label={PRODUCT_NAME}>
        <path fill={tone === "light" ? "var(--surface)" : "var(--brand-deep)"} fillRule="evenodd" d={WORD_PATH} />
      </svg>
    </span>
  );
}
