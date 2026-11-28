"use client"

import { cn } from "@/src/lib/utils";
import { HardHat, LogOut, Menu } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Avatar, AvatarFallback } from "../ui/avatar";
import { Button } from "../ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "../ui/sheet";
import { useState } from "react";
import { navItems } from "@/src/utils/navigation";
import { getInitials } from "@/src/utils/helpers";
import { useCurrentUser } from "@/src/hooks/current-user";
import { useNavCounts } from "@/src/hooks/booking-counts";

function Logo({ mobile = false }) {
    return (
        <Link href="/dashboard" className="flex items-center gap-3 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <HardHat className="size-5" />
            </span>
            <span className={cn("font-heading text-xl font-bold text-primary", !mobile && "hidden xl:inline")}>
                BuildCo
            </span>
        </Link>
    );
}

function Nav({ mobile = false, onNavigate }: { mobile?: boolean; onNavigate?: () => void }) {
    const pathname = usePathname();
    const counts = useNavCounts();

    return (
        <nav aria-label="Main navigation" className="space-y-1.5">
            {navItems.map(({ label, href, icon: Icon, countKey }) => {
                const active = pathname === href || pathname.startsWith(`${href}/`);
                  const count = countKey ? (counts[countKey] ?? 0) : 0;
                return (
                    <Link
                        key={href}
                        href={href}
                        title={label}
                        onClick={onNavigate}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                            "relative flex h-11 items-center gap-3 rounded-md px-3 text-sm font-medium text-sidebar-foreground",
                            "hover:bg-sidebar-muted-foreground hover:text-sidebar-accent-foreground",
                            active && "bg-sidebar-accent font-semibold text-primary",
                            !mobile && "justify-center px-0 xl:justify-start xl:px-3",
                        )}
                    >
                        {active && <span className="absolute -left-4 top-1/2 h-6 w-1 -translate-y-1/2 rounded-r-full bg-secondary" />}
                        <Icon className="size-5 shrink-0" />
                        <span className={cn("flex-1", !mobile && "hidden xl:block")}>{label}</span>
                        {count > 0 && (
                            <span
                                className={cn(
                                    "min-w-6 rounded-full bg-secondary-hover p-1 text-center text-xs text-secondary-foreground",
                                    !mobile && "absolute -right-1 -top-1 xl:static",
                                )}
                            >
                                {count > 99 ? "99+" : count}
                            </span>
                        )}
                    </Link>
                );
            })}
        </nav>
    );
}


export function AppSidebar() {
    const { user, logout, displayName } = useCurrentUser();

    return (
        <aside className="fixed inset-y-0 left-0 z-40 hidden w-20 flex-col border-r border-sidebar-border bg-sidebar md:flex xl:w-65">
            <div className="flex h-20 items-center justify-center px-5 xl:justify-start xl:px-6">
                <Logo />
            </div>

            <div className="flex-1 px-4 py-3">
                <Nav />
            </div>

            <div className="flex items-center gap-3 border-t p-4">
                <Avatar className="size-10 shrink-0">
                    <AvatarFallback className="bg-primary-soft font-heading font-bold text-primary">{getInitials(displayName || user?.email)}</AvatarFallback>
                </Avatar>
                <div className="hidden min-w-0 flex-1 xl:block">
                    <p className="truncate text-sm font-medium">{displayName || "Loading...."}</p>
                    <p className="truncate text-xs text-muted-foreground">{user?.email}</p>
                </div>
                <Button variant="ghost" size="icon" title="Log out" aria-label="Log out"
                    onClick={logout} className="shrink-0 text-muted-foreground">
                    <LogOut className="size-5" />
                </Button>
            </div>
        </aside>
    );
}

export function MobileSidebar() {
    const [open, setOpen] = useState(false);

    return (
        <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger >
                <Button variant="ghost" size="icon" className="md:hidden" aria-label="Open navigation">
                    <Menu className="size-5" />
                </Button>
            </SheetTrigger>

            <SheetContent side="left" className="w-72 p-0">
                <SheetHeader className="border-b px-5 py-5 text-left">
                    <SheetTitle className="sr-only">Main navigation</SheetTitle>
                    <SheetDescription className="sr-only">Navigate between dashboard pages.</SheetDescription>
                    <Logo mobile />
                </SheetHeader>
                <div className="p-4">
                    <Nav mobile onNavigate={() => setOpen(false)} />
                </div>
            </SheetContent>
        </Sheet>
    );
}
