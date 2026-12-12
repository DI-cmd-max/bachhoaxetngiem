CREATE TABLE IF NOT EXISTS contributions (
  id text PRIMARY KEY,
  author_id text NOT NULL,
  author_name text NOT NULL CHECK (char_length(author_name) BETWEEN 2 AND 60),
  title text NOT NULL CHECK (char_length(title) BETWEEN 3 AND 140),
  body text NOT NULL CHECK (char_length(body) <= 10000),
  category text NOT NULL,
  instrument_id text,
  image_key text,
  image_type text,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected')),
  review_note text NOT NULL DEFAULT '' CHECK (char_length(review_note) <= 500),
  created_at bigint NOT NULL,
  reviewed_at bigint,
  reviewed_by text
);
CREATE INDEX IF NOT EXISTS idx_contributions_status_created ON contributions(status, created_at DESC, id DESC);
CREATE INDEX IF NOT EXISTS idx_contributions_author_created ON contributions(author_id, created_at DESC, id DESC);
CREATE INDEX IF NOT EXISTS idx_contributions_instrument_status ON contributions(instrument_id, status);
