CREATE TABLE IF NOT EXISTS website_feedback (
  id text PRIMARY KEY,
  sender_key text NOT NULL,
  kind text NOT NULL CHECK (kind IN ('noi-dung','bao-loi','tai-lieu','giao-dien','khac')),
  message text NOT NULL CHECK (char_length(message) BETWEEN 20 AND 3000),
  name text NOT NULL DEFAULT '' CHECK (char_length(name)<=60),
  email text NOT NULL DEFAULT '' CHECK (char_length(email)<=254),
  source text NOT NULL DEFAULT '' CHECK (char_length(source)<=500),
  status text NOT NULL DEFAULT 'new' CHECK (status IN ('new','in_progress','done')),
  created_at bigint NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_feedback_status_created ON website_feedback(status,created_at DESC,id DESC);
CREATE INDEX IF NOT EXISTS idx_feedback_created ON website_feedback(created_at DESC,id DESC);
CREATE TABLE IF NOT EXISTS feedback_limits (
  sender_key text NOT NULL,
  bucket bigint NOT NULL,
  attempts integer NOT NULL,
  PRIMARY KEY(sender_key,bucket)
);
CREATE INDEX IF NOT EXISTS idx_feedback_limits_bucket ON feedback_limits(bucket);
