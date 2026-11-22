import { describe, expect, it } from "vitest";
import { computeStats, dueLabel, filterTasks, sortByDueDate, upcomingDeadlines } from "@/lib/tasks";

const today = new Date(2026, 10, 22, 15, 0);
const t = (due_date: string, priority: string, completed = false) => ({ due_date, priority, completed });

const tasks = [
  t("2026-11-30", "low"),
  t("2026-11-24", "low"),
  t("2026-11-24", "high"),
  t("2026-11-20", "medium"),
  t("2026-11-18", "medium", true),
  t("2026-12-20", "high"),
];

describe("task rules", () => {
  it("filters pending and completed tasks", () => {
    expect(filterTasks(tasks, "all")).toHaveLength(6);
    expect(filterTasks(tasks, "pending")).toHaveLength(5);
    expect(filterTasks(tasks, "completed")).toHaveLength(1);
  });

  it("sorts by due date, higher priority first on the same day", () => {
    const sorted = sortByDueDate(tasks).map((x) => `${x.due_date}:${x.priority}`);
    expect(sorted.slice(0, 4)).toEqual([
      "2026-11-18:medium",
      "2026-11-20:medium",
      "2026-11-24:high",
      "2026-11-24:low",
    ]);
    expect(sortByDueDate(tasks, "desc")[0]?.due_date).toBe("2026-12-20");
  });

  it("counts totals, completed, pending and tasks due in the next 7 days", () => {
    expect(computeStats(tasks, today)).toMatchObject({
      total: 6,
      completed: 1,
      pending: 5,
      upcoming: 2,
      overdue: 1,
    });
  });

  it("lists overdue and next-7-day pending tasks as upcoming deadlines", () => {
    expect(upcomingDeadlines(tasks, today).map((x) => x.due_date)).toEqual([
      "2026-11-20",
      "2026-11-24",
      "2026-11-24",
    ]);
  });

  it("labels due dates relative to today", () => {
    expect(dueLabel("2026-11-22", today)).toBe("Due today");
    expect(dueLabel("2026-11-23", today)).toBe("Due tomorrow");
    expect(dueLabel("2026-11-20", today)).toBe("Overdue by 2 days");
  });
});
