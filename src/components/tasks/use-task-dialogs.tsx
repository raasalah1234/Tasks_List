import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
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
import { TaskDetailsDialog } from "@/components/tasks/task-details-dialog";
import { TaskFormDialog } from "@/components/tasks/task-form-dialog";
import type { Task } from "@/lib/tasks";
import { tasksQueryOptions, useDeleteTask, useToggleTask } from "@/lib/tasks-api";

/** Shared add / edit / details / delete dialogs so every page manages tasks the same way. */
export function useTaskDialogs() {
  const { data: tasks = [] } = useQuery(tasksQueryOptions);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Task | null>(null);
  const [deleting, setDeleting] = useState<Task | null>(null);
  const [detailsId, setDetailsId] = useState<string | null>(null);
  const toggle = useToggleTask();
  const remove = useDeleteTask();

  const details = detailsId ? (tasks.find((t) => t.id === detailsId) ?? null) : null;

  const openNew = () => {
    setEditing(null);
    setFormOpen(true);
  };
  const openEdit = (task: Task) => {
    setDetailsId(null);
    setEditing(task);
    setFormOpen(true);
  };
  const askDelete = (task: Task) => {
    setDetailsId(null);
    setDeleting(task);
  };
  const toggleTask = (task: Task, completed = !task.completed) =>
    toggle.mutate({ id: task.id, completed });
  const openDetails = (task: Task) => setDetailsId(task.id);

  const dialogs = (
    <>
      <TaskFormDialog open={formOpen} onOpenChange={setFormOpen} task={editing} />

      <TaskDetailsDialog
        task={details}
        onOpenChange={(o) => !o && setDetailsId(null)}
        onToggle={(t) => toggleTask(t)}
        onEdit={openEdit}
        onDelete={askDelete}
      />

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
    </>
  );

  return { openNew, openEdit, askDelete, toggleTask, openDetails, dialogs };
}
