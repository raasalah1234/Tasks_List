import { LayoutDashboard, ListChecks, type LucideIcon } from "lucide-react";

export const NAV_ITEMS: { to: "/" | "/tasks"; label: string; icon: LucideIcon }[] = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/tasks", label: "My Tasks", icon: ListChecks },
];
