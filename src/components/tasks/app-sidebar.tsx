import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { GraduationCap } from "lucide-react";
import { computeStats } from "@/lib/tasks";
import { tasksQueryOptions } from "@/lib/tasks-api";
import { NAV_ITEMS } from "@/components/tasks/nav-items";

export function AppSidebar() {
  const { data: tasks = [] } = useQuery(tasksQueryOptions);
  const { completionRate } = computeStats(tasks);
  const subjects = Object.entries(
    tasks.reduce<Record<string, number>>((acc, t) => {
      if (!t.completed && t.subject) acc[t.subject] = (acc[t.subject] ?? 0) + 1;
      return acc;
    }, {}),
  ).sort((a, b) => b[1] - a[1]);

  const r = 34;
  const c = 2 * Math.PI * r;

  return (
    <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col bg-gradient-sidebar p-5 text-sidebar-foreground lg:flex">
      <Link to="/" className="flex items-center gap-2.5 px-2">
        <span className="grid size-9 place-items-center rounded-xl bg-sidebar-primary text-sidebar-primary-foreground">
          <GraduationCap className="size-5" />
        </span>
        <span className="font-display text-xl font-bold">StudyFlow</span>
      </Link>

      <nav className="mt-8 space-y-1" aria-label="Main">
        {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
          <Link
            key={to}
            to={to}
            activeOptions={{ exact: true }}
            className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-sidebar-foreground/75 transition-colors hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground data-[status=active]:bg-sidebar-accent data-[status=active]:font-semibold data-[status=active]:text-sidebar-accent-foreground"
          >
            <Icon className="size-4" /> {label}
          </Link>
        ))}
      </nav>

      <div className="mt-8 px-2">
        <p className="text-xs font-semibold uppercase tracking-wider text-sidebar-foreground/60">
          Pending by subject
        </p>
        <ul className="mt-3 space-y-1.5">
          {subjects.length === 0 && <li className="text-sm text-sidebar-foreground/60">All caught up</li>}
          {subjects.slice(0, 8).map(([name, count]) => (
            <li key={name} className="flex items-center justify-between text-sm">
              <span className="truncate text-sidebar-foreground/85">{name}</span>
              <span className="rounded-md bg-sidebar-accent px-1.5 text-xs tabular-nums">{count}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-auto rounded-2xl border border-sidebar-border bg-sidebar-accent/60 p-4">
        <div className="flex items-center gap-4">
          <svg viewBox="0 0 80 80" className="size-16 -rotate-90" aria-hidden="true">
            <circle cx="40" cy="40" r={r} fill="none" strokeWidth="8" className="stroke-sidebar-border" />
            <circle
              cx="40"
              cy="40"
              r={r}
              fill="none"
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={c}
              strokeDashoffset={c - (completionRate / 100) * c}
              className="stroke-sidebar-ring transition-all duration-700"
            />
          </svg>
          <div>
            <p className="font-display text-2xl font-bold">{completionRate}%</p>
            <p className="text-xs text-sidebar-foreground/70">of tasks completed</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
