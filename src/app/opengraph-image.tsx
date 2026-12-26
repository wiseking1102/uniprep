import { ImageResponse } from "next/og";
import { MARK_PATH, MARK_VIEWBOX } from "@/components/brand/logo-paths";
import { PRODUCT_NAME, TAGLINE } from "@/config/brand";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = PRODUCT_NAME;

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: "#111318", color: "#ffffff" }}>
        <svg width="180" height="240" viewBox={MARK_VIEWBOX}>
          <path fill="#ffffff" fillRule="evenodd" d={MARK_PATH} />
        </svg>
        <div style={{ fontSize: 76, marginTop: 30 }}>{PRODUCT_NAME}</div>
        <div style={{ fontSize: 30, marginTop: 12, color: "#8fb4ff" }}>{TAGLINE}</div>
      </div>
    ),
    size,
  );
}
