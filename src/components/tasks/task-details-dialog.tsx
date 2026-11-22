import { format } from "date-fns";
import { CalendarDays, CheckCircle2, Circle, Pencil, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { PRIORITY_LABEL, asPriority, dueLabel, isOverdue, parseDueDate, type Task } from "@/lib/tasks";

export function TaskDetailsDialog({
  task,
  onOpenChange,
  onToggle,
  onEdit,
  onDelete,
}: {
  task: Task | null;
  onOpenChange: (open: boolean) => void;
  onToggle: (task: Task) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
}) {
  const priority = task ? asPriority(task.priority) : "medium";
  return (
    <Dialog open={task !== null} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        {task && (
          <>
            <DialogHeader>
              <div className="flex flex-wrap gap-2 pb-1">
                {task.subject && <Badge variant="subject">{task.subject}</Badge>}
                <Badge variant={`priority-${priority}`}>{PRIORITY_LABEL[priority]} priority</Badge>
                {task.completed && <Badge variant="success">Completed</Badge>}
              </div>
              <DialogTitle className={cn("font-display text-xl", task.completed && "line-through")}>
                {task.title}
              </DialogTitle>
              <DialogDescription
                className={cn(
                  "flex items-center gap-1.5",
                  isOverdue(task) && "font-medium text-destructive",
                )}
              >
                <CalendarDays className="size-4" />
                {format(parseDueDate(task.due_date), "EEEE, MMMM d, yyyy")}
                {!task.completed && ` · ${dueLabel(task.due_date)}`}
              </DialogDescription>
            </DialogHeader>

            <div className="rounded-xl bg-muted p-4 text-sm">
              {task.description ? (
                <p className="whitespace-pre-wrap">{task.description}</p>
              ) : (
                <p className="text-muted-foreground">No description added.</p>
              )}
            </div>

            <DialogFooter className="gap-2 sm:justify-between">
              <Button variant="ghost" className="text-destructive hover:text-destructive" onClick={() => onDelete(task)}>
                <Trash2 /> Delete
              </Button>
              <div className="flex gap-2">
                <Button variant="outline" onClick={() => onEdit(task)}>
                  <Pencil /> Edit
                </Button>
                <Button variant={task.completed ? "soft" : "hero"} onClick={() => onToggle(task)}>
                  {task.completed ? <Circle /> : <CheckCircle2 />}
                  {task.completed ? "Mark pending" : "Mark complete"}
                </Button>
              </div>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
