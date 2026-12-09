"use client"

import { LogOut } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Avatar, AvatarFallback } from "../ui/avatar";
import {
    Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupContent, SidebarHeader,
    SidebarMenu, SidebarMenuBadge, SidebarMenuButton, SidebarMenuItem, SidebarRail, useSidebar,
} from "../ui/sidebar";
import { navItems } from "@/src/utils/navigation";
import { getInitials } from "@/src/utils/helpers";
import { useCurrentUser } from "@/src/hooks/current-user";
import { useNavCounts } from "@/src/hooks/booking-counts";
import { DEFAULT_ADMIN_LOGO, useAdminSettings } from "@/src/hooks/admin-settings";

/** shadcn Sidebar: full width with labels, or icons only (toggle in the header, Ctrl/Cmd+B, or the edge rail); a slide-in sheet on phones. */
export function AppSidebar() {
    const pathname = usePathname();
    const counts = useNavCounts();
    const { user, logout, displayName } = useCurrentUser();
    const { isMobile, setOpenMobile } = useSidebar();
    const { logo_url } = useAdminSettings();
    const closeOnPhone = () => { if (isMobile) setOpenMobile(false); };

    return (
        <Sidebar collapsible="icon">
            {/* h-16 + border-b: the line under the logo continues the header's bottom border exactly. */}
            <SidebarHeader className="h-16 justify-center border-b border-sidebar-border px-3 group-data-[collapsible=icon]:px-2">
                <Link href="/dashboard" onClick={closeOnPhone} className="flex items-center gap-3 rounded-md px-1 focus-visible:outline-2 focus-visible:outline-ring group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0">
                    <Image src={logo_url || DEFAULT_ADMIN_LOGO} alt="" width={32} height={32} unoptimized className="size-8 shrink-0 object-contain" />
                    <span className="font-heading text-xl font-bold text-primary group-data-[collapsible=icon]:hidden">BuildCo</span>
                </Link>
            </SidebarHeader>

            <SidebarContent>
                <SidebarGroup className="pt-4">
                    <SidebarGroupContent>
                        <SidebarMenu aria-label="Main navigation" className="gap-1">
                            {navItems.map(({ label, href, icon: Icon, countKey }) => {
                                const active = pathname === href || pathname.startsWith(`${href}/`);
                                const count = countKey ? (counts[countKey] ?? 0) : 0;
                                return (
                                    <SidebarMenuItem key={href}>
                                        <SidebarMenuButton
                                            size="lg"
                                            isActive={active}
                                            tooltip={label}
                                            className="h-11 font-medium data-active:bg-primary-soft data-active:font-semibold data-active:text-primary group-data-[collapsible=icon]:mx-auto group-data-[collapsible=icon]:size-11! group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:p-0! group-data-[collapsible=icon]:[&>span]:hidden"
                                            render={<Link href={href} onClick={closeOnPhone} aria-current={active ? "page" : undefined} />}
                                        >
                                            <Icon className="size-5!" />
                                            <span>{label}</span>
                                        </SidebarMenuButton>
                                        {count > 0 && (
                                            <SidebarMenuBadge className="top-3 rounded-full bg-secondary px-1.5 font-semibold group-data-[collapsible=icon]:flex group-data-[collapsible=icon]:top-0! group-data-[collapsible=icon]:right-2 text-secondary-foreground peer-hover/menu-button:text-secondary-foreground peer-data-active/menu-button:text-secondary-foreground">
                                                {count > 99 ? "99+" : count}
                                            </SidebarMenuBadge>
                                        )}
                                    </SidebarMenuItem>
                                );
                            })}
                        </SidebarMenu>
                    </SidebarGroupContent>
                </SidebarGroup>
            </SidebarContent>

            <SidebarFooter className="border-t border-sidebar-border">
                <SidebarMenu>
                    <SidebarMenuItem className="flex items-center gap-3 p-1 group-data-[collapsible=icon]:flex-col group-data-[collapsible=icon]:gap-2 group-data-[collapsible=icon]:p-0">
                        <Avatar className="size-9 shrink-0">
                            <AvatarFallback className="bg-primary-soft font-heading font-bold text-primary">{getInitials(displayName || user?.email)}</AvatarFallback>
                        </Avatar>
                        <div className="min-w-0 flex-1 group-data-[collapsible=icon]:hidden">
                            <p className="truncate text-sm font-medium">{displayName || "Loading…"}</p>
                            <p className="truncate text-xs text-muted-foreground">{user?.email}</p>
                        </div>
                        <SidebarMenuButton tooltip="Log out" onClick={logout} className="size-9 shrink-0 justify-center p-0 text-muted-foreground group-data-[collapsible=icon]:size-9! group-data-[collapsible=icon]:p-0!">
                            <LogOut className="size-5!" />
                            <span className="sr-only">Log out</span>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarFooter>
            <SidebarRail />
        </Sidebar>
    );
}
