import type { CSSProperties } from "react";

type Props = { width: number; height: number; depth: number; cover: string; children?: React.ReactNode };

export function Book({ width, height, depth, cover, children }: Props) {
  const style = { "--w": `${width}px`, "--h": `${height}px`, "--d": `${depth}px`, "--cover": `var(${cover})` } as CSSProperties;
  return (
    <div className="book" style={style}>
      <div className="book-back" />
      <div className="book-spine" />
      <div className="book-fore" />
      <div className="book-top" />
      <div className="book-bottom" />
      <div className="book-front">{children}</div>
    </div>
  );
}
