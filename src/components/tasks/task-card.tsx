import { format } from "date-fns";
import { CalendarDays, MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { PRIORITY_LABEL, asPriority, daysUntil, dueLabel, isOverdue, parseDueDate, type Task } from "@/lib/tasks";

const stripe = {
  high: "before:bg-priority-high",
  medium: "before:bg-priority-medium",
  low: "before:bg-priority-low",
} as const;

export function TaskCard({
  task,
  onToggle,
  onEdit,
  onDelete,
}: {
  task: Task;
  onToggle: (completed: boolean) => void;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const priority = asPriority(task.priority);
  const overdue = isOverdue(task);
  const soon = !task.completed && !overdue && daysUntil(task.due_date) <= 2;

  return (
    <article
      className={cn(
        "group relative flex gap-4 overflow-hidden rounded-xl border bg-card p-4 pl-5 shadow-card transition-all hover:-translate-y-0.5 hover:border-primary/30",
        "before:absolute before:inset-y-0 before:left-0 before:w-1.5",
        stripe[priority],
        task.completed && "opacity-70",
      )}
    >
      <Checkbox
        checked={task.completed}
        onCheckedChange={(v) => onToggle(v === true)}
        aria-label={task.completed ? `Mark "${task.title}" as pending` : `Mark "${task.title}" as completed`}
        className="mt-1 size-5 rounded-full"
      />

      <div className="min-w-0 flex-1 space-y-2">
        <div className="flex items-start justify-between gap-2">
          <h3
            className={cn(
              "font-display text-base font-semibold leading-snug",
              task.completed && "text-muted-foreground line-through",
            )}
          >
            {task.title}
          </h3>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="-mr-2 -mt-1 size-8 shrink-0" aria-label="Task actions">
                <MoreHorizontal />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onSelect={onEdit}>
                <Pencil /> Edit
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={onDelete} className="text-destructive focus:text-destructive">
                <Trash2 /> Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {task.description && (
          <p className="line-clamp-2 text-sm text-muted-foreground">{task.description}</p>
        )}

        <div className="flex flex-wrap items-center gap-2 pt-1">
          {task.subject && <Badge variant="subject">{task.subject}</Badge>}
          <Badge variant={`priority-${priority}`}>{PRIORITY_LABEL[priority]} priority</Badge>
          {task.completed ? (
            <Badge variant="success">Completed</Badge>
          ) : (
            <span
              className={cn(
                "inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground",
                overdue && "text-destructive",
                soon && "text-warning",
              )}
            >
              <CalendarDays className="size-3.5" />
              {format(parseDueDate(task.due_date), "EEE, MMM d")} · {dueLabel(task.due_date)}
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
