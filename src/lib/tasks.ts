import { differenceInCalendarDays, startOfDay } from "date-fns";
import type { Tables } from "@/integrations/supabase/types";

export type Task = Tables<"tasks">;
export type Priority = "low" | "medium" | "high";
export type TaskFilter = "all" | "pending" | "completed";
export type SortDirection = "asc" | "desc";

export const PRIORITIES: Priority[] = ["high", "medium", "low"];
export const PRIORITY_LABEL: Record<Priority, string> = {
  high: "High",
  medium: "Medium",
  low: "Low",
};
const PRIORITY_RANK: Record<Priority, number> = { high: 3, medium: 2, low: 1 };

export const UPCOMING_WINDOW_DAYS = 7;

export function asPriority(value: string): Priority {
  return value === "high" || value === "low" ? value : "medium";
}

/** Parse a "YYYY-MM-DD" date as a local calendar day (not UTC). */
export function parseDueDate(due: string): Date {
  const [y, m, d] = due.split("-").map(Number);
  return new Date(y ?? 1970, (m ?? 1) - 1, d ?? 1);
}

export function toDateInputValue(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function daysUntil(due: string, today: Date = new Date()): number {
  return differenceInCalendarDays(parseDueDate(due), startOfDay(today));
}

export function dueLabel(due: string, today: Date = new Date()): string {
  const days = daysUntil(due, today);
  if (days < -1) return `Overdue by ${Math.abs(days)} days`;
  if (days === -1) return "Overdue by 1 day";
  if (days === 0) return "Due today";
  if (days === 1) return "Due tomorrow";
  return `Due in ${days} days`;
}

export function isOverdue(task: Pick<Task, "due_date" | "completed">, today: Date = new Date()) {
  return !task.completed && daysUntil(task.due_date, today) < 0;
}

export function filterTasks<T extends Pick<Task, "completed">>(tasks: T[], filter: TaskFilter): T[] {
  if (filter === "pending") return tasks.filter((t) => !t.completed);
  if (filter === "completed") return tasks.filter((t) => t.completed);
  return tasks;
}

/** Sort by due date; tasks due the same day put higher priority first. */
export function sortByDueDate<T extends Pick<Task, "due_date" | "priority">>(
  tasks: T[],
  direction: SortDirection = "asc",
): T[] {
  const sign = direction === "asc" ? 1 : -1;
  return [...tasks].sort((a, b) => {
    if (a.due_date !== b.due_date) return a.due_date < b.due_date ? -sign : sign;
    return PRIORITY_RANK[asPriority(b.priority)] - PRIORITY_RANK[asPriority(a.priority)];
  });
}

/** Pending tasks that are overdue or due within the next `windowDays` days, soonest first. */
export function upcomingDeadlines<T extends Pick<Task, "due_date" | "priority" | "completed">>(
  tasks: T[],
  today: Date = new Date(),
  windowDays: number = UPCOMING_WINDOW_DAYS,
): T[] {
  return sortByDueDate(
    tasks.filter((t) => !t.completed && daysUntil(t.due_date, today) <= windowDays),
  );
}

export function computeStats<T extends Pick<Task, "due_date" | "priority" | "completed">>(
  tasks: T[],
  today: Date = new Date(),
) {
  const total = tasks.length;
  const completed = tasks.filter((t) => t.completed).length;
  const pending = total - completed;
  const upcoming = tasks.filter((t) => {
    if (t.completed) return false;
    const d = daysUntil(t.due_date, today);
    return d >= 0 && d <= UPCOMING_WINDOW_DAYS;
  }).length;
  const overdue = tasks.filter((t) => isOverdue(t, today)).length;
  const completionRate = total === 0 ? 0 : Math.round((completed / total) * 100);
  return { total, completed, pending, upcoming, overdue, completionRate };
}

/** Case-insensitive match on title, subject or description. Empty query returns all tasks. */
export function searchTasks<T extends Pick<Task, "title" | "subject" | "description">>(
  tasks: T[],
  query: string,
): T[] {
  const q = query.trim().toLowerCase();
  if (!q) return tasks;
  return tasks.filter((t) =>
    [t.title, t.subject, t.description].some((field) => field.toLowerCase().includes(q)),
  );
}

/** Group tasks by their "YYYY-MM-DD" due date; each day lists higher priority first. */
export function groupTasksByDate<T extends Pick<Task, "due_date" | "priority">>(
  tasks: T[],
): Map<string, T[]> {
  const map = new Map<string, T[]>();
  for (const task of sortByDueDate(tasks)) {
    const list = map.get(task.due_date);
    if (list) list.push(task);
    else map.set(task.due_date, [task]);
  }
  return map;
}

/** Every day shown in a month grid: full weeks from the week containing the 1st to the week containing the last day. */
export function monthGridDays(month: Date, weekStartsOn: 0 | 1 = 0): Date[] {
  const first = new Date(month.getFullYear(), month.getMonth(), 1);
  const last = new Date(month.getFullYear(), month.getMonth() + 1, 0);
  const start = new Date(first);
  start.setDate(first.getDate() - ((first.getDay() - weekStartsOn + 7) % 7));
  const end = new Date(last);
  end.setDate(last.getDate() + ((weekStartsOn + 6 - last.getDay() + 7) % 7));
  const days: Date[] = [];
  for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) days.push(new Date(d));
  return days;
}
