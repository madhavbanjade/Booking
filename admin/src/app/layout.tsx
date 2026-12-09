
import { Metadata } from "next";
import "./globals.css";
import { fontVariables } from "@/src/lib/fonts";

export const metadata: Metadata = {
  title: "BuildCo Admin",
  description: "Construction service booking administration",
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
    <html lang="en" className={`h-full antialiased font-sans ${fontVariables}`}>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
