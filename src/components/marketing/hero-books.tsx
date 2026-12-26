import type { CSSProperties } from "react";
import { LogoMark } from "@/components/brand/logo";
import { Book } from "./book";

const place = (x: number, y: number, z: number, ry: number, rz: number, spin: number) =>
  ({ "--x": `${x}px`, "--y": `${y}px`, "--z": `${z}px`, "--ry": `${ry}deg`, "--rz": `${rz}deg`, "--spin": `${spin}deg` }) as CSSProperties;

function Title({ name, dark = false }: { name: string; dark?: boolean }) {
  return (
    <div className={"flex h-full flex-col justify-between p-3 pl-5 " + (dark ? "text-brand-deep" : "text-white")}>
      <span className="text-[1rem] font-bold leading-tight">{name}</span>
      <span className="text-[0.625rem] font-semibold tracking-[0.18em]">UTME PRACTICE</span>
    </div>
  );
}

/** Decorative only, so it is hidden from screen readers. */
export function HeroBooks() {
  return (
    <div className="scene" aria-hidden="true">
      <div className="stage">
        <div className="float" style={place(0, 0, 40, -24, -3, 70)}>
          <div className="bob">
            <Book width={190} height={262} depth={40} cover="--cover-blue">
              <div className="flex h-full flex-col items-center justify-center gap-4">
                <LogoMark tone="light" className="h-28 w-auto" />
                <span className="text-[0.75rem] font-bold tracking-[0.22em] text-white">STUDYFLECT</span>
              </div>
            </Book>
          </div>
        </div>
        <div className="float" style={place(-132, -112, -90, 34, -14, -110)}>
          <div className="bob" style={{ "--delay": "-2s" } as CSSProperties}>
            <Book width={96} height={132} depth={22} cover="--cover-amber"><Title name="Maths" dark /></Book>
          </div>
        </div>
        <div className="float" style={place(130, -104, -60, -38, 13, 130)}>
          <div className="bob" style={{ "--delay": "-4s" } as CSSProperties}>
            <Book width={100} height={140} depth={26} cover="--cover-teal"><Title name="Physics" /></Book>
          </div>
        </div>
        <div className="float" style={place(-126, 118, 10, 30, 11, 90)}>
          <div className="bob" style={{ "--delay": "-1s" } as CSSProperties}>
            <Book width={104} height={146} depth={24} cover="--cover-wine"><Title name="English" /></Book>
          </div>
        </div>
        <div className="float" style={place(128, 112, 80, -30, -10, -80)}>
          <div className="bob" style={{ "--delay": "-3s" } as CSSProperties}>
            <div className="w-28 space-y-2 rounded-xl bg-paper p-3 shadow-[var(--shadow-overlay)]">
              {[1, 2, 3, 0].map((filled, row) => (
                <div key={row} className="flex justify-between">
                  {[0, 1, 2, 3].map((dot) => (
                    <span key={dot} className={"size-4 rounded-full border border-primary " + (dot === filled ? "bg-primary" : "")} />
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
