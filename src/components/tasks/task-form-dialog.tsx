import type * as React from "react";
import { useEffect, useState, type FormEvent } from "react";
import { z } from "zod";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { PRIORITIES, PRIORITY_LABEL, asPriority, toDateInputValue, type Priority, type Task } from "@/lib/tasks";
import { useCreateTask, useUpdateTask } from "@/lib/tasks-api";

const schema = z.object({
  title: z.string().trim().min(1, "Give your task a title").max(200, "Keep the title under 200 characters"),
  subject: z.string().trim().min(1, "Add a subject or course").max(100, "Keep the subject under 100 characters"),
  description: z.string().trim().max(2000, "Keep the description under 2000 characters"),
  due_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Pick a due date"),
  priority: z.enum(["low", "medium", "high"]),
});

type FormState = z.infer<typeof schema>;
type Errors = Partial<Record<keyof FormState, string>>;

const priorityStyles: Record<Priority, string> = {
  high: "data-[active=true]:border-priority-high data-[active=true]:bg-priority-high-soft data-[active=true]:text-priority-high",
  medium:
    "data-[active=true]:border-priority-medium data-[active=true]:bg-priority-medium-soft data-[active=true]:text-priority-medium",
  low: "data-[active=true]:border-priority-low data-[active=true]:bg-priority-low-soft data-[active=true]:text-priority-low",
};
const dotStyles: Record<Priority, string> = {
  high: "bg-priority-high",
  medium: "bg-priority-medium",
  low: "bg-priority-low",
};

function initialState(task?: Task | null): FormState {
  return {
    title: task?.title ?? "",
    subject: task?.subject ?? "",
    description: task?.description ?? "",
    due_date: task?.due_date ?? toDateInputValue(new Date(Date.now() + 3 * 86400000)),
    priority: task ? asPriority(task.priority) : "medium",
  };
}

export function TaskFormDialog({
  open,
  onOpenChange,
  task,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  task?: Task | null;
}) {
  const [form, setForm] = useState<FormState>(() => initialState(task));
  const [errors, setErrors] = useState<Errors>({});
  const create = useCreateTask();
  const update = useUpdateTask();
  const saving = create.isPending || update.isPending;
  const isEdit = Boolean(task);

  useEffect(() => {
    if (open) {
      setForm(initialState(task));
      setErrors({});
    }
  }, [open, task]);

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  };

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const parsed = schema.safeParse(form);
    if (!parsed.success) {
      const next: Errors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as keyof FormState;
        if (!next[key]) next[key] = issue.message;
      }
      setErrors(next);
      return;
    }
    if (task) {
      await update.mutateAsync({ id: task.id, ...parsed.data });
    } else {
      await create.mutateAsync(parsed.data);
    }
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-display text-xl">{isEdit ? "Edit task" : "New task"}</DialogTitle>
          <DialogDescription>
            {isEdit ? "Update the details of this assignment." : "Add an assignment, exam or study goal."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={onSubmit} className="space-y-4" noValidate>
          <Field label="Title" htmlFor="title" error={errors.title}>
            <Input
              id="title"
              value={form.title}
              onChange={(e) => set("title", e.target.value)}
              placeholder="e.g. Chemistry lab report"
              autoFocus
            />
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Subject" htmlFor="subject" error={errors.subject}>
              <Input
                id="subject"
                value={form.subject}
                onChange={(e) => set("subject", e.target.value)}
                placeholder="e.g. Chemistry"
              />
            </Field>
            <Field label="Due date" htmlFor="due_date" error={errors.due_date}>
              <Input
                id="due_date"
                type="date"
                value={form.due_date}
                onChange={(e) => set("due_date", e.target.value)}
              />
            </Field>
          </div>

          <Field label="Description" htmlFor="description" error={errors.description}>
            <Textarea
              id="description"
              rows={3}
              value={form.description}
              onChange={(e) => set("description", e.target.value)}
              placeholder="Notes, requirements, chapters to cover…"
            />
          </Field>

          <div className="space-y-2">
            <Label>Priority</Label>
            <div role="radiogroup" aria-label="Priority" className="grid grid-cols-3 gap-2">
              {PRIORITIES.map((p) => (
                <button
                  key={p}
                  type="button"
                  role="radio"
                  aria-checked={form.priority === p}
                  data-active={form.priority === p}
                  onClick={() => set("priority", p)}
                  className={cn(
                    "flex items-center justify-center gap-2 rounded-lg border border-input bg-card px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted",
                    priorityStyles[p],
                  )}
                >
                  <span className={cn("size-2 rounded-full", dotStyles[p])} />
                  {PRIORITY_LABEL[p]}
                </button>
              ))}
            </div>
          </div>

          <DialogFooter className="gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="hero" disabled={saving}>
              {saving ? "Saving…" : isEdit ? "Save changes" : "Add task"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function Field({
  label,
  htmlFor,
  error,
  children,
}: {
  label: string;
  htmlFor: string;
  error?: string | undefined;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={htmlFor}>{label}</Label>
      {children}
      {error && <p className="text-xs font-medium text-destructive">{error}</p>}
    </div>
  );
}
