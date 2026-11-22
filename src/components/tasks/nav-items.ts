import { CalendarDays, LayoutDashboard, ListChecks, UserRound, type LucideIcon } from "lucide-react";

export const NAV_ITEMS: { to: "/" | "/tasks" | "/calendar" | "/profile"; label: string; icon: LucideIcon }[] = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/tasks", label: "My Tasks", icon: ListChecks },
  { to: "/calendar", label: "Calendar", icon: CalendarDays },
  { to: "/profile", label: "Profile", icon: UserRound },
];
