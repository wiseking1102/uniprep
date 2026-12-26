"use client";

import { useEffect, useRef } from "react";

type Props = {
  children: React.ReactNode;
  className?: string;
  /** "pin" measures a tall section with a sticky child; "leave" measures it scrolling away. */
  mode?: "pin" | "leave";
  tilt?: boolean;
};

/** Writes scroll progress (--p) and pointer position (--tx, --ty) as CSS variables. */
export function ScrollScene({ children, className, mode = "leave", tilt = false }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const rect = node.getBoundingClientRect();
      const span = mode === "pin" ? rect.height - window.innerHeight : rect.height;
      const progress = Math.min(1, Math.max(0, -rect.top / Math.max(1, span)));
      node.style.setProperty("--p", progress.toFixed(4));
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const move = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      node.style.setProperty("--tx", (event.clientX / window.innerWidth - 0.5).toFixed(3));
      node.style.setProperty("--ty", (event.clientY / window.innerHeight - 0.5).toFixed(3));
    };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    if (tilt) node.addEventListener("pointermove", move);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      node.removeEventListener("pointermove", move);
    };
  }, [mode, tilt]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
