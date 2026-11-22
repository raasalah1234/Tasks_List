import { queryOptions, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import type { Task } from "@/lib/tasks";
import type { TablesInsert, TablesUpdate } from "@/integrations/supabase/types";

export type TaskInput = Pick<
  TablesInsert<"tasks">,
  "title" | "subject" | "description" | "due_date" | "priority"
>;

export const tasksQueryOptions = queryOptions({
  queryKey: ["tasks"],
  queryFn: async (): Promise<Task[]> => {
    const { data, error } = await supabase
      .from("tasks")
      .select("*")
      .order("due_date", { ascending: true });
    if (error) throw error;
    return data;
  },
});

function useInvalidateTasks() {
  const qc = useQueryClient();
  return () => qc.invalidateQueries({ queryKey: tasksQueryOptions.queryKey });
}

export function useCreateTask() {
  const invalidate = useInvalidateTasks();
  return useMutation({
    mutationFn: async (input: TaskInput) => {
      const { error } = await supabase.from("tasks").insert(input);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Task added");
      return invalidate();
    },
    onError: () => toast.error("Couldn't add the task. Please try again."),
  });
}

export function useUpdateTask() {
  const invalidate = useInvalidateTasks();
  return useMutation({
    mutationFn: async ({ id, ...patch }: TablesUpdate<"tasks"> & { id: string }) => {
      const { error } = await supabase.from("tasks").update(patch).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Task updated");
      return invalidate();
    },
    onError: () => toast.error("Couldn't save your changes. Please try again."),
  });
}

export function useToggleTask() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, completed }: { id: string; completed: boolean }) => {
      const { error } = await supabase.from("tasks").update({ completed }).eq("id", id);
      if (error) throw error;
    },
    onMutate: async ({ id, completed }) => {
      await qc.cancelQueries({ queryKey: tasksQueryOptions.queryKey });
      const previous = qc.getQueryData(tasksQueryOptions.queryKey);
      qc.setQueryData(tasksQueryOptions.queryKey, (old) =>
        old?.map((t) => (t.id === id ? { ...t, completed } : t)),
      );
      return { previous };
    },
    onError: (_e, _v, ctx) => {
      if (ctx?.previous) qc.setQueryData(tasksQueryOptions.queryKey, ctx.previous);
      toast.error("Couldn't update the task.");
    },
    onSuccess: (_d, { completed }) => {
      if (completed) toast.success("Nice work — task completed!");
    },
    onSettled: () => qc.invalidateQueries({ queryKey: tasksQueryOptions.queryKey }),
  });
}

export function useDeleteTask() {
  const invalidate = useInvalidateTasks();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("tasks").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Task deleted");
      return invalidate();
    },
    onError: () => toast.error("Couldn't delete the task."),
  });
}
