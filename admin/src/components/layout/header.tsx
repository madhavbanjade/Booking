"use client";

import { usePathname } from "next/navigation";

import {
  Avatar,
  AvatarFallback,
} from "../ui/avatar";
import { MobileSidebar } from "./sidebar";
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
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b bg-card/95 px-4 backdrop-blur-sm sm:px-6 md:h-18">
      <MobileSidebar />

      <div className="min-w-0 flex-1">
        <p className="hidden text-xs text-muted-foreground sm:block">
          BuildCo / {page.breadcrumb}
        </p>

        <h1 className="truncate font-heading text-base font-semibold">
          {page.title}
        </h1>
      </div>

      <Avatar className="size-9">
        <AvatarFallback className="bg-primary-soft font-heading text-xs font-bold text-primary">
          {getInitials(displayName || user?.email)}
        </AvatarFallback>
      </Avatar>
    </header>
  );
}
