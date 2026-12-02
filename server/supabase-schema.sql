CREATE TABLE IF NOT EXISTS public.reviews (
  id TEXT PRIMARY KEY,
  item_id TEXT NOT NULL,
  name TEXT NOT NULL DEFAULT 'Anonymous',
  rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  text TEXT NOT NULL DEFAULT '',
  service_text TEXT NOT NULL DEFAULT '',
  created_at BIGINT NOT NULL,
  sentiment TEXT NOT NULL,
  score NUMERIC NOT NULL,
  tags JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE INDEX IF NOT EXISTS reviews_created_at_idx
  ON public.reviews (created_at DESC);

ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.reviews FROM anon, authenticated;
GRANT ALL ON TABLE public.reviews TO service_role;
