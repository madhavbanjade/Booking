import { CalendarCheck, Globe, HardHat, Inbox, LayoutDashboard, LucideIcon, Settings } from "lucide-react";


export type NavItem = {
  label: string;
  href: string;
  icon: LucideIcon;
  countKey?: "bookings";
};


export const navItems: NavItem[] = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Bookings", href: "/bookings", icon: CalendarCheck, countKey: "bookings" },
  { label: "Services", href: "/services", icon: HardHat },
  { label: "Website", href: "/website", icon: Globe },
  { label: "Inquiries", href: "/inquiries", icon: Inbox },
  { label: "Settings", href: "/settings", icon: Settings },
];



export const pageInformation = {
  "/dashboard": {
    title: "Dashboard",
    breadcrumb: "Dashboard",
  },
  "/bookings": {
    title: "Bookings",
    breadcrumb: "Bookings",
  },
  "/services": {
    title: "Services",
    breadcrumb: "Services",
  },
  "/website": {
    title: "Website",
    breadcrumb: "Website",
  },
  "/inquiries": {
    title: "Inquiries",
    breadcrumb: "Inquiries",
  },
  "/settings": {
    title: "Settings",
    breadcrumb: "Settings",
  },
};

