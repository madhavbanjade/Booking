
import { Metadata } from "next";
import "./globals.css";
import { Plus_Jakarta_Sans, Geist } from "next/font/google"
import { cn } from "@/src/lib/utils";

const geist = Geist({subsets:['latin'],variable:'--font-geist'});

const plusJakartaSana = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ["400", "500"],
  variable: "--font-plus-jakarta",
  display: "swap"
})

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
    <html
      lang="en"
      className={cn("h-full", "antialiased", plusJakartaSana.variable, "font-sans", geist.variable)}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
