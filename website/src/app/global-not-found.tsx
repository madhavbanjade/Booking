/* eslint-disable @next/next/no-html-link-for-pages -- global 404 is outside the app router; <Link> cannot navigate from it */
import type { Metadata } from "next";
import { Archivo } from "next/font/google";
import Image from "next/image";
import { NotFoundSign } from "@/src/components/site/not-found-sign";
import "./globals.css";
import "./(public)/site.css";

// Unmatched URLs skip the app's layouts, so this page brings its own font, styles and brand bar.
const archivo = Archivo({ variable: "--font-archivo", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Page not found | BuildCo",
  icons: { icon: [{ url: "/brand/favicon.svg", type: "image/svg+xml" }], apple: "/brand/apple-icon.png" },
};

export default function GlobalNotFound() {
  return (
    <html lang="en" className={`${archivo.variable} h-full antialiased`}>
      <body className="min-h-full">
        <div className="buildco-site">
          <header className="site-header">
            <div className="site-container site-header-row">
              <a href="/" className="site-brand">
                <Image src="/brand/favicon.svg" alt="" width={44} height={44} unoptimized />BuildCo
              </a>
            </div>
          </header>
          <main id="site-main"><NotFoundSign /></main>
        </div>
      </body>
    </html>
  );
}
