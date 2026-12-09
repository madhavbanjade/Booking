"use client";

import { ArrowUpRight, CalendarCheck, LogIn, LogOut, Mail, Phone } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type CSSProperties } from "react";
import { Button } from "@/src/components/ui/button";
import type { SiteIdentity } from "@/src/lib/website";
import { fetchAPI } from "@/src/utils/apiService";
import { AUTH_EVENT, BookingLink } from "./auth-modal";
import { phoneHref } from "./presentation";

const links = [
  { label: "Home", href: "/" },
  { label: "Services", href: "/services" },
  { label: "About", href: "/about" },
  { label: "Inquiry", href: "/contact" },
];

export function SiteHeader({ identity }: {
  identity: Pick<SiteIdentity, "name" | "initials" | "logo_url" | "phone" | "email">;
}) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const [signedIn, setSignedIn] = useState(false);
  const isCurrent = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));
  const close = () => setMenuOpen(false);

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

  // The phone menu covers the page: keep the page behind it from scrolling, and let Escape close it.
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setMenuOpen(false);
    document.documentElement.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.documentElement.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  const headerClass = "site-header" + (scrolled ? " is-solid" : "") + (menuOpen ? " is-menu" : "");

  return (
    <>
      <header className={headerClass}>
        <div className="site-container site-header-row">
          <Link href="/" className="site-brand" onClick={close}>
            <Image src={identity.logo_url || "/brand/favicon.svg"} alt="" width={44} height={44} unoptimized />{identity.name}
          </Link>
          <nav id="site-navigation" className={menuOpen ? "site-nav is-open" : "site-nav"} aria-label="Main navigation">
            <div className="site-nav-track">
              {links.map((link, index) => (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={isCurrent(link.href) ? "page" : undefined}
                  onClick={close}
                  style={{ "--i": index } as CSSProperties}
                >
                  <span className="site-nav-index" aria-hidden>0{index + 1}</span>
                  {link.label}
                  <ArrowUpRight className="site-nav-arrow" size={22} aria-hidden />
                </Link>
              ))}
            </div>
            {/* Phone menu only: booking, account and contact sit under the links. */}
            <div className="site-nav-extra">
              <Button asChild size="lg">
                <BookingLink href="/bookings" onClick={close}><CalendarCheck aria-hidden /> Book a service</BookingLink>
              </Button>
              {signedIn ? (
                <Button variant="outline" size="lg" onClick={signOut}><LogOut aria-hidden /> Sign out</Button>
              ) : (
                <Button variant="outline" size="lg" asChild>
                  <Link href={pathname + "?auth=login"} scroll={false} onClick={close}><LogIn aria-hidden /> Log in</Link>
                </Button>
              )}
              <div className="site-nav-contact">
                {identity.phone && <a href={phoneHref(identity.phone)}><Phone size={16} aria-hidden />{identity.phone}</a>}
                {identity.email && <a href={"mailto:" + identity.email}><Mail size={16} aria-hidden />{identity.email}</a>}
              </div>
            </div>
          </nav>
          <div className="site-header-actions">
            {signedIn ? (
              <Button variant="outline" onClick={signOut} aria-label="Sign out">
                <LogOut aria-hidden /> <span className="site-header-label">Sign out</span>
              </Button>
            ) : (
              <Button variant="outline" asChild>
                <Link href={pathname + "?auth=login"} scroll={false} onClick={close} aria-label="Log in">
                  <LogIn aria-hidden /> <span className="site-header-label">Log in</span>
                </Link>
              </Button>
            )}
            <Button asChild className="site-header-book">
              <BookingLink href="/bookings" onClick={close}>
                <CalendarCheck aria-hidden /> Book a service
              </BookingLink>
            </Button>
          </div>
          <button
            className="site-menu-toggle"
            type="button"
            aria-controls="site-navigation"
            aria-expanded={menuOpen}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            onClick={() => setMenuOpen(!menuOpen)}
          >
            <span className="site-burger" aria-hidden><span /><span /><span /></span>
            <span className="site-menu-word" aria-hidden>{menuOpen ? "Close" : "Menu"}</span>
          </button>
        </div>
      </header>
      {/* Hidden at the top, where the hero has its own "Book a service"; slides up once the visitor scrolls. */}
      <div className={scrolled ? "site-mobile-booking is-visible" : "site-mobile-booking"}>
        <Button asChild size="lg" className="w-full">
          <BookingLink href="/bookings">
            <CalendarCheck aria-hidden /> Book a service
          </BookingLink>
        </Button>
      </div>
    </>
  );
}
