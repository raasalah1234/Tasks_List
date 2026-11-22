import { format } from "date-fns";
import { CalendarClock } from "lucide-react";
import { cn } from "@/lib/utils";
import { asPriority, daysUntil, parseDueDate, upcomingDeadlines, type Task } from "@/lib/tasks";

const dot = { high: "bg-priority-high", medium: "bg-priority-medium", low: "bg-priority-low" } as const;

export function UpcomingList({ tasks, onSelect }: { tasks: Task[]; onSelect: (task: Task) => void }) {
  const items = upcomingDeadlines(tasks).slice(0, 6);

  return (
    <section className="rounded-2xl border bg-card p-5 shadow-card">
      <div className="mb-4 flex items-center gap-2">
        <CalendarClock className="size-5 text-primary" />
        <h2 className="font-display text-lg font-semibold">Upcoming deadlines</h2>
      </div>
      {items.length === 0 ? (
        <p className="rounded-xl bg-muted p-4 text-sm text-muted-foreground">
          Nothing due in the next 7 days. Enjoy the breathing room!
        </p>
      ) : (
        <ul className="space-y-1">
          {items.map((t) => {
            const days = daysUntil(t.due_date);
            const date = parseDueDate(t.due_date);
            return (
              <li key={t.id}>
                <button
                  type="button"
                  onClick={() => onSelect(t)}
                  className="flex w-full items-center gap-3 rounded-xl p-2 text-left transition-colors hover:bg-muted"
                >
                  <span
                    className={cn(
                      "flex size-12 shrink-0 flex-col items-center justify-center rounded-xl bg-primary-soft text-accent-foreground",
                      days < 0 && "bg-priority-high-soft text-priority-high",
                    )}
                  >
                    <span className="text-[10px] font-semibold uppercase">{format(date, "MMM")}</span>
                    <span className="font-display text-lg font-bold leading-none">{format(date, "d")}</span>
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold">{t.title}</span>
                    <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <span className={cn("size-1.5 rounded-full", dot[asPriority(t.priority)])} />
                      {t.subject}
                    </span>
                  </span>
                  <span
                    className={cn(
                      "shrink-0 text-xs font-semibold",
                      days < 0 ? "text-destructive" : days <= 2 ? "text-warning" : "text-muted-foreground",
                    )}
                  >
                    {days < 0 ? "Overdue" : days === 0 ? "Today" : days === 1 ? "Tomorrow" : `${days}d`}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
