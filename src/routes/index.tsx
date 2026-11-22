import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { format } from "date-fns";
import {
  ArrowDownWideNarrow,
  ArrowUpNarrowWide,
  CalendarClock,
  CheckCircle2,
  Clock3,
  GraduationCap,
  ListTodo,
  Plus,
} from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AppSidebar } from "@/components/tasks/app-sidebar";
import { StatCard } from "@/components/tasks/stat-card";
import { TaskCard } from "@/components/tasks/task-card";
import { TaskFormDialog } from "@/components/tasks/task-form-dialog";
import { UpcomingList } from "@/components/tasks/upcoming-list";
import {
  computeStats,
  filterTasks,
  sortByDueDate,
  type SortDirection,
  type Task,
  type TaskFilter,
} from "@/lib/tasks";
import { tasksQueryOptions, useDeleteTask, useToggleTask } from "@/lib/tasks-api";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "StudyFlow — Student Task Manager" },
      {
        name: "description",
        content: "Organize assignments, track deadlines and see your study progress in one clean dashboard.",
      },
      { property: "og:title", content: "StudyFlow — Student Task Manager" },
      {
        property: "og:description",
        content: "Organize assignments, track deadlines and see your study progress in one clean dashboard.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Dashboard,
});

function greeting(date: Date) {
  const h = date.getHours();
  if (h < 12) return "Good morning";
  if (h < 18) return "Good afternoon";
  return "Good evening";
}

function Dashboard() {
  const { data: tasks = [], isLoading, isError, refetch } = useQuery(tasksQueryOptions);
  const [filter, setFilter] = useState<TaskFilter>("all");
  const [sort, setSort] = useState<SortDirection>("asc");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Task | null>(null);
  const [deleting, setDeleting] = useState<Task | null>(null);
  const toggle = useToggleTask();
  const remove = useDeleteTask();

  const stats = useMemo(() => computeStats(tasks), [tasks]);
  const visible = useMemo(() => sortByDueDate(filterTasks(tasks, filter), sort), [tasks, filter, sort]);
  const now = new Date();

  const openNew = () => {
    setEditing(null);
    setFormOpen(true);
  };
  const openEdit = (task: Task) => {
    setEditing(task);
    setFormOpen(true);
  };

  return (
    <div className="flex min-h-screen">
      <AppSidebar tasks={tasks} completionRate={stats.completionRate} />

      <div className="min-w-0 flex-1">
        {/* Mobile top bar */}
        <header className="sticky top-0 z-20 flex items-center justify-between border-b bg-card/90 px-4 py-3 backdrop-blur lg:hidden">
          <div className="flex items-center gap-2">
            <span className="grid size-8 place-items-center rounded-lg bg-gradient-primary text-primary-foreground">
              <GraduationCap className="size-4" />
            </span>
            <span className="font-display text-lg font-bold">StudyFlow</span>
          </div>
          <Button size="sm" variant="hero" onClick={openNew}>
            <Plus /> New
          </Button>
        </header>

        <main className="mx-auto max-w-6xl space-y-6 p-4 sm:p-6 lg:p-8">
          {/* Hero banner */}
          <section className="relative overflow-hidden rounded-3xl bg-gradient-hero p-6 text-primary-foreground shadow-elegant sm:p-8">
            <div className="absolute -right-16 -top-16 size-64 rounded-full bg-primary-foreground/10" aria-hidden />
            <div className="absolute -bottom-24 right-24 size-48 rounded-full bg-primary-foreground/10" aria-hidden />
            <div className="relative flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-sm font-medium text-primary-foreground/80">{format(now, "EEEE, MMMM d")}</p>
                <h1 className="mt-1 font-display text-3xl font-bold sm:text-4xl">{greeting(now)} 👋</h1>
                <p className="mt-2 max-w-md text-primary-foreground/85">
                  {stats.pending === 0
                    ? "You're all caught up. Add your next assignment to stay ahead."
                    : `You have ${stats.pending} pending ${stats.pending === 1 ? "task" : "tasks"}${
                        stats.upcoming ? `, ${stats.upcoming} due this week` : ""
                      }.`}
                </p>
              </div>
              <Button variant="on-hero" size="lg" onClick={openNew} className="hidden px-6 sm:inline-flex">
                <Plus /> New task
              </Button>
            </div>
          </section>

          {/* Stats */}
          <section className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            <StatCard label="Total tasks" value={stats.total} hint="All assignments" icon={ListTodo} />
            <StatCard
              label="Completed"
              value={stats.completed}
              hint={`${stats.completionRate}% done`}
              icon={CheckCircle2}
              tone="success"
            />
            <StatCard
              label="Pending"
              value={stats.pending}
              hint={stats.overdue ? `${stats.overdue} overdue` : "On track"}
              icon={Clock3}
              tone={stats.overdue ? "danger" : "warning"}
            />
            <StatCard label="Due this week" value={stats.upcoming} hint="Next 7 days" icon={CalendarClock} />
          </section>

          <div className="grid gap-6 lg:grid-cols-3">
            {/* Task list */}
            <section className="space-y-4 lg:col-span-2">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <h2 className="font-display text-xl font-semibold">My tasks</h2>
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

              {isLoading ? (
                <div className="space-y-3">
                  {[0, 1, 2].map((i) => (
                    <Skeleton key={i} className="h-28 rounded-xl" />
                  ))}
                </div>
              ) : isError ? (
                <div className="rounded-xl border bg-card p-6 text-center">
                  <p className="text-sm text-muted-foreground">We couldn't load your tasks.</p>
                  <Button variant="outline" className="mt-3" onClick={() => refetch()}>
                    Try again
                  </Button>
                </div>
              ) : visible.length === 0 ? (
                <div className="rounded-2xl border border-dashed bg-card p-10 text-center">
                  <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-primary-soft text-primary">
                    <ListTodo className="size-6" />
                  </span>
                  <p className="mt-4 font-display font-semibold">
                    {filter === "completed" ? "No completed tasks yet" : filter === "pending" ? "No pending tasks" : "No tasks yet"}
                  </p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {filter === "completed" ? "Tick off a task and it will show up here." : "Add your first assignment to get started."}
                  </p>
                  {filter !== "completed" && (
                    <Button variant="hero" className="mt-4" onClick={openNew}>
                      <Plus /> Add task
                    </Button>
                  )}
                </div>
              ) : (
                <div className="space-y-3">
                  {visible.map((task) => (
                    <TaskCard
                      key={task.id}
                      task={task}
                      onToggle={(completed) => toggle.mutate({ id: task.id, completed })}
                      onEdit={() => openEdit(task)}
                      onDelete={() => setDeleting(task)}
                    />
                  ))}
                </div>
              )}
            </section>

            <div className="space-y-6">
              <UpcomingList tasks={tasks} onSelect={openEdit} />
            </div>
          </div>
        </main>
      </div>

      <TaskFormDialog open={formOpen} onOpenChange={setFormOpen} task={editing} />

      <AlertDialog open={deleting !== null} onOpenChange={(o) => !o && setDeleting(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this task?</AlertDialogTitle>
            <AlertDialogDescription>
              "{deleting?.title}" will be permanently removed. This can't be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => {
                if (deleting) remove.mutate(deleting.id);
                setDeleting(null);
              }}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
