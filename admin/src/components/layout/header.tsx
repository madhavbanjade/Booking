"use client";

import { usePathname } from "next/navigation";

import {
  Avatar,
  AvatarFallback,
} from "../ui/avatar";
import { SidebarTrigger } from "../ui/sidebar";
import { LiveClock, MailBox, NotificationBell } from "./header-tools";
import { pageInformation } from "@/src/utils/navigation";
import { getInitials } from "@/src/utils/helpers";
import { useCurrentUser } from "@/src/hooks/current-user";


function getPageInformation(pathname: string) {
  const matchingPath = Object.keys(pageInformation).find(
    (path) =>
      pathname === path ||
      pathname.startsWith(`${path}/`),
  );

  if (!matchingPath) {
    return {
      title: "BuildCo",
      breadcrumb: "Admin",
    };
  }

  return pageInformation[
    matchingPath as keyof typeof pageInformation
  ];
}

export function AppHeader() {
  const pathname = usePathname();
  const page = getPageInformation(pathname);
      const { user, displayName } = useCurrentUser();
  

  return (
    <header className="sticky top-0 z-30 h-16 border-b bg-card">
      <div className="flex h-full w-full items-center gap-3 px-4 sm:px-6 lg:px-8">
      <SidebarTrigger className="-ml-1 size-10" aria-label="Show or hide the menu" />

      <div className="min-w-0 flex-1">
        <p className="hidden text-xs text-muted-foreground sm:block">
          BuildCo / {page.breadcrumb}
        </p>

        <h1 className="truncate font-heading text-base font-semibold">
          {page.title}
        </h1>
      </div>

      <LiveClock />
      <div className="mx-1 hidden h-8 w-px bg-border sm:block" aria-hidden />
      <div className="flex items-center gap-1">
        <MailBox />
        <NotificationBell />
      </div>

      <Avatar className="ml-1 size-9">
        <AvatarFallback className="bg-primary-soft font-heading text-xs font-bold text-primary">
          {getInitials(displayName || user?.email)}
        </AvatarFallback>
      </Avatar>
      </div>
    </header>
  );
}
