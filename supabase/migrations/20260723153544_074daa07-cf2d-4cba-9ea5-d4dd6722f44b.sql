CREATE TABLE public.theses (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  paper_id UUID NOT NULL REFERENCES public.papers(id) ON DELETE CASCADE,
  doc_type TEXT NOT NULL,
  label TEXT,
  markdown TEXT NOT NULL,
  length TEXT,
  style TEXT,
  citation TEXT,
  language TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, paper_id, doc_type)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.theses TO authenticated;
GRANT ALL ON public.theses TO service_role;
ALTER TABLE public.theses ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own theses select" ON public.theses FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users manage own theses insert" ON public.theses FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users manage own theses update" ON public.theses FOR UPDATE USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users manage own theses delete" ON public.theses FOR DELETE USING (auth.uid() = user_id);
CREATE INDEX theses_paper_idx ON public.theses(paper_id);