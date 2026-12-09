"use client";

import { CalendarCheck, LogIn, LogOut, Menu, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "@/src/components/ui/button";
import type { SiteIdentity } from "@/src/lib/website";
import { fetchAPI } from "@/src/utils/apiService";
import { AUTH_EVENT, BookingLink } from "./auth-modal";

const links = [
  { label: "Home", href: "/" },
  { label: "Services", href: "/services" },
  { label: "About", href: "/about" },
  { label: "Inquiry", href: "/contact" },
];

export function SiteHeader({ identity }: { identity: Pick<SiteIdentity, "name" | "initials" | "logo_url"> }) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const [signedIn, setSignedIn] = useState(false);
  const isCurrent = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  // Header shows "Sign out" instead of "Log in" while a session exists.
  useEffect(() => {
    const load = () => fetchAPI("auth/me").then((res) => setSignedIn(res.success));
    void load();
    window.addEventListener(AUTH_EVENT, load);
    return () => window.removeEventListener(AUTH_EVENT, load);
  }, []);

  async function signOut() {
    setMenuOpen(false);
    await fetchAPI("auth/logout", { method: "POST" });
    window.dispatchEvent(new Event(AUTH_EVENT)); // header, /bookings and the verify pop-up all re-check
    router.refresh();
  }

  useEffect(() => {
    const checkScroll = () => setScrolled(window.scrollY > 32);
    checkScroll();
    window.addEventListener("scroll", checkScroll, { passive: true });
    return () => window.removeEventListener("scroll", checkScroll);
  }, []);

  return (
    <>
      <header className={scrolled || menuOpen ? "site-header is-solid" : "site-header"}>
        <div className="site-container site-header-row">
          <Link href="/" className="site-brand" onClick={() => setMenuOpen(false)}>
            <Image src={identity.logo_url || "/brand/favicon.svg"} alt="" width={44} height={44} unoptimized />{identity.name}
          </Link>
          <nav
            id="site-navigation"
            className={menuOpen ? "site-nav is-open" : "site-nav"}
            aria-label="Main navigation"
            onKeyDown={(event) => {
              if (event.key === "Escape") setMenuOpen(false);
            }}
          >
            <div className="site-nav-track">
              {links.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={isCurrent(link.href) ? "page" : undefined}
                  onClick={() => setMenuOpen(false)}
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </nav>
          <div className="site-header-actions">
            {signedIn ? (
              <Button variant="outline" onClick={signOut} aria-label="Sign out">
                <LogOut aria-hidden /> <span className="site-header-label">Sign out</span>
              </Button>
            ) : (
              <Button variant="outline" asChild>
                <Link href={pathname + "?auth=login"} scroll={false} onClick={() => setMenuOpen(false)} aria-label="Log in">
                  <LogIn aria-hidden /> <span className="site-header-label">Log in</span>
                </Link>
              </Button>
            )}
            <Button asChild className="site-header-book">
              <BookingLink href="/bookings" onClick={() => setMenuOpen(false)}>
                <CalendarCheck aria-hidden /> Book a service
              </BookingLink>
            </Button>
          </div>
          <button
            className="site-menu-toggle"
            type="button"
            aria-controls="site-navigation"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? <X aria-hidden size={21} /> : <Menu aria-hidden size={21} />}
            {menuOpen ? "Close" : "Menu"}
          </button>
        </div>
      </header>
      <div className="site-mobile-booking">
        <Button asChild size="lg" className="w-full">
          <BookingLink href="/bookings">
            <CalendarCheck aria-hidden /> Book a service
          </BookingLink>
        </Button>
      </div>
    </>
  );
}
