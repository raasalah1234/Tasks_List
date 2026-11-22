CREATE TABLE public.tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL CHECK (char_length(title) BETWEEN 1 AND 200),
  subject TEXT NOT NULL DEFAULT '' CHECK (char_length(subject) <= 100),
  description TEXT NOT NULL DEFAULT '' CHECK (char_length(description) <= 2000),
  due_date DATE NOT NULL,
  priority TEXT NOT NULL DEFAULT 'medium' CHECK (priority IN ('low','medium','high')),
  completed BOOLEAN NOT NULL DEFAULT false,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.tasks TO anon, authenticated;
GRANT ALL ON public.tasks TO service_role;

ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view tasks" ON public.tasks FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Anyone can add tasks" ON public.tasks FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "Anyone can update tasks" ON public.tasks FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Anyone can delete tasks" ON public.tasks FOR DELETE TO anon, authenticated USING (true);

CREATE OR REPLACE FUNCTION public.tasks_set_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  NEW.updated_at = now();
  IF NEW.completed AND NOT COALESCE(OLD.completed, false) THEN
    NEW.completed_at = now();
  ELSIF NOT NEW.completed THEN
    NEW.completed_at = NULL;
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER tasks_updated_at BEFORE UPDATE ON public.tasks
FOR EACH ROW EXECUTE FUNCTION public.tasks_set_updated_at();

CREATE INDEX tasks_due_date_idx ON public.tasks (due_date);

INSERT INTO public.tasks (title, subject, description, due_date, priority, completed, completed_at) VALUES
('Linear algebra problem set 4', 'Mathematics', 'Exercises 3.1–3.8 on eigenvalues and diagonalization.', CURRENT_DATE + 2, 'high', false, NULL),
('Lab report: enzyme kinetics', 'Biology', 'Write up results and discussion, include Michaelis–Menten plots.', CURRENT_DATE + 4, 'high', false, NULL),
('Read chapters 5–6', 'History', 'Industrial revolution reading for Thursday seminar.', CURRENT_DATE + 6, 'medium', false, NULL),
('Group project outline', 'Software Engineering', 'Draft the system architecture and split tasks with the team.', CURRENT_DATE + 9, 'medium', false, NULL),
('Vocabulary quiz prep', 'Spanish', 'Review unit 7 flashcards.', CURRENT_DATE + 12, 'low', false, NULL),
('Essay draft submitted', 'Philosophy', 'First draft on Kant''s categorical imperative.', CURRENT_DATE - 2, 'medium', true, now());