import type { Metadata } from "next";
import { Archivo } from "next/font/google";
import "./globals.css";

// Archivo: sturdy industrial grotesque used for the whole website.
const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
});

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
    <html
      lang="en"
      className={`${archivo.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
