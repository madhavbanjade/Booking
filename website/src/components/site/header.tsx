"use client";

import { CalendarCheck, Menu, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { SiteIdentity } from "@/src/lib/website";

const links = [
  { label: "Home", href: "/" },
  { label: "Services", href: "/services" },
  { label: "About", href: "/about" },
  { label: "Our Team", href: "/about#team" },
  { label: "Reviews", href: "/reviews", wide: true },
  { label: "Contact", href: "/contact", wide: true },
];

export function SiteHeader({ identity }: { identity: Pick<SiteIdentity, "name" | "initials"> }) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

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
            <span aria-hidden="true">{identity.initials}</span>{identity.name}
          </Link>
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
          <nav
            id="site-navigation"
            className={menuOpen ? "site-nav is-open" : "site-nav"}
            aria-label="Main navigation"
            onKeyDown={(event) => {
              if (event.key === "Escape") setMenuOpen(false);
            }}
          >
            {links.map((link) => (
              <Link key={link.href} className={link.wide ? "site-wide-nav" : undefined} href={link.href} onClick={() => setMenuOpen(false)}>
                {link.label}
              </Link>
            ))}
            <Link className="site-login-link" href="/bookings?login=1" onClick={() => setMenuOpen(false)}>Log in</Link>
            <Link className="site-button site-button-accent" href="/bookings" onClick={() => setMenuOpen(false)}>Book a service</Link>
          </nav>
        </div>
      </header>
      <div className="site-mobile-booking">
        <Link href="/bookings" className="site-button site-button-accent">
          <CalendarCheck size={17} aria-hidden /> Book a service
        </Link>
      </div>
    </>
  );
}
