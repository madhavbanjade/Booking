import { CalendarCheck, HardHat, LayoutDashboard, LucideIcon } from "lucide-react";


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
};

