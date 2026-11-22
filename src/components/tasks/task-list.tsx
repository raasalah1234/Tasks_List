import { ListTodo, Plus, SearchX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { TaskCard } from "@/components/tasks/task-card";
import type { Task, TaskFilter } from "@/lib/tasks";

export function TaskList({
  tasks,
  filter,
  query = "",
  isLoading,
  isError,
  onRetry,
  onNew,
  onToggle,
  onEdit,
  onDelete,
}: {
  tasks: Task[];
  filter: TaskFilter;
  query?: string;
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
  onNew: () => void;
  onToggle: (task: Task, completed: boolean) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
}) {
  if (isLoading) {
    return (
      <div className="space-y-3">
        {[0, 1, 2].map((i) => (
          <Skeleton key={i} className="h-28 rounded-xl" />
        ))}
      </div>
    );
  }
  if (isError) {
    return (
      <div className="rounded-xl border bg-card p-6 text-center">
        <p className="text-sm text-muted-foreground">We couldn't load your tasks.</p>
        <Button variant="outline" className="mt-3" onClick={onRetry}>
          Try again
        </Button>
      </div>
    );
  }
  if (tasks.length === 0) {
    const searching = query.trim().length > 0;
    return (
      <div className="rounded-2xl border border-dashed bg-card p-10 text-center">
        <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-primary-soft text-primary">
          {searching ? <SearchX className="size-6" /> : <ListTodo className="size-6" />}
        </span>
        <p className="mt-4 font-display font-semibold">
          {searching
            ? `No tasks match "${query.trim()}"`
            : filter === "completed"
              ? "No completed tasks yet"
              : filter === "pending"
                ? "No pending tasks"
                : "No tasks yet"}
        </p>
        <p className="mt-1 text-sm text-muted-foreground">
          {searching
            ? "Try a different word, or check another filter."
            : filter === "completed"
              ? "Tick off a task and it will show up here."
              : "Add your first assignment to get started."}
        </p>
        {!searching && filter !== "completed" && (
          <Button variant="hero" className="mt-4" onClick={onNew}>
            <Plus /> Add task
          </Button>
        )}
      </div>
    );
  }
  return (
    <div className="space-y-3">
      {tasks.map((task) => (
        <TaskCard
          key={task.id}
          task={task}
          onToggle={(completed) => onToggle(task, completed)}
          onEdit={() => onEdit(task)}
          onDelete={() => onDelete(task)}
        />
      ))}
    </div>
  );
}
