import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { PRODUCT_NAME, SITE_DESCRIPTION } from "@/config/brand";

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://studyflect.vercel.app";
import "./globals.css";

const inter = localFont({
  src: [
    { path: "./fonts/inter-latin-wght-normal.woff2" },
    { path: "./fonts/inter-latin-ext-wght-normal.woff2" },
  ],
  variable: "--font-inter",
  display: "swap",
});

const display = localFont({
  src: "./fonts/bricolage-grotesque-latin-wght-normal.woff2",
  variable: "--font-display",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: `${PRODUCT_NAME}: UTME practice that shows you what to study next`,
    template: `%s | ${PRODUCT_NAME}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: PRODUCT_NAME,
  robots: { index: true, follow: true },
  metadataBase: new URL(SITE_URL),
  openGraph: {
    type: "website",
    siteName: PRODUCT_NAME,
    title: `${PRODUCT_NAME}: UTME practice that shows you what to study next`,
    description: SITE_DESCRIPTION,
    url: "/",
    locale: "en_NG",
  },
  twitter: {
    card: "summary_large_image",
    title: PRODUCT_NAME,
    description: SITE_DESCRIPTION,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#f2f1ed",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-NG" className={`${inter.variable} ${display.variable}`}>
      <body>
        <a href="#main" className="skip-link">
          Skip to main content
        </a>
        {children}
      </body>
    </html>
  );
}
