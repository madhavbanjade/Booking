import type { Metadata } from "next";
import { fontVariables } from "@/src/lib/fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "BuildCo | Construction & Renovations", template: "%s | BuildCo" },
  description: "Quality construction, reliable timelines and transparent pricing—from first conversation to final handover.",
  icons: {
    icon: [
      { url: "/brand/favicon.svg", type: "image/svg+xml" },
      { url: "/brand/favicon-32.png", sizes: "32x32", type: "image/png" },
    ],
    apple: "/brand/apple-icon.png",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${fontVariables} h-full antialiased`}>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
