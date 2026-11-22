import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { ArrowDownWideNarrow, ArrowUpNarrowWide, Plus, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AppShell } from "@/components/tasks/app-shell";
import { TaskList } from "@/components/tasks/task-list";
import { useTaskDialogs } from "@/components/tasks/use-task-dialogs";
import { filterTasks, searchTasks, sortByDueDate, type SortDirection, type TaskFilter } from "@/lib/tasks";
import { tasksQueryOptions } from "@/lib/tasks-api";

export const Route = createFileRoute("/tasks")({
  head: () => ({
    meta: [
      { title: "My Tasks — StudyFlow" },
      { name: "description", content: "Search, filter and manage all your assignments in one list." },
      { property: "og:title", content: "My Tasks — StudyFlow" },
      { property: "og:description", content: "Search, filter and manage all your assignments in one list." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: TasksPage,
});

function TasksPage() {
  const { data: tasks = [], isLoading, isError, refetch } = useQuery(tasksQueryOptions);
  const [filter, setFilter] = useState<TaskFilter>("all");
  const [sort, setSort] = useState<SortDirection>("asc");
  const [query, setQuery] = useState("");
  const { openNew, openEdit, askDelete, toggleTask, dialogs } = useTaskDialogs();

  const visible = useMemo(
    () => sortByDueDate(searchTasks(filterTasks(tasks, filter), query), sort),
    [tasks, filter, query, sort],
  );

  return (
    <AppShell
      action={
        <Button size="sm" variant="hero" onClick={openNew}>
          <Plus /> New
        </Button>
      }
    >
      <main className="mx-auto max-w-4xl space-y-6 p-4 sm:p-6 lg:p-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="font-display text-3xl font-bold">My Tasks</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {tasks.length} {tasks.length === 1 ? "task" : "tasks"} in total
            </p>
          </div>
          <Button variant="hero" onClick={openNew} className="hidden sm:inline-flex">
            <Plus /> New task
          </Button>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by title, subject or description…"
              aria-label="Search tasks"
              className="h-10 bg-card pl-9"
            />
          </div>
          <div className="flex items-center gap-2">
            <Tabs value={filter} onValueChange={(v) => setFilter(v as TaskFilter)}>
              <TabsList>
                <TabsTrigger value="all">All</TabsTrigger>
                <TabsTrigger value="pending">Pending</TabsTrigger>
                <TabsTrigger value="completed">Completed</TabsTrigger>
              </TabsList>
            </Tabs>
            <Button
              variant="outline"
              size="sm"
              className="h-9"
              onClick={() => setSort((s) => (s === "asc" ? "desc" : "asc"))}
              aria-label={sort === "asc" ? "Sorted by soonest due date" : "Sorted by latest due date"}
            >
              {sort === "asc" ? <ArrowUpNarrowWide /> : <ArrowDownWideNarrow />}
              <span className="hidden sm:inline">{sort === "asc" ? "Soonest" : "Latest"}</span>
            </Button>
          </div>
        </div>

        <TaskList
          tasks={visible}
          filter={filter}
          query={query}
          isLoading={isLoading}
          isError={isError}
          onRetry={() => refetch()}
          onNew={openNew}
          onToggle={(t, completed) => toggleTask(t, completed)}
          onEdit={openEdit}
          onDelete={askDelete}
        />
      </main>
      {dialogs}
    </AppShell>
  );
}
