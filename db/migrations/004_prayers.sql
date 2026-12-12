CREATE TABLE IF NOT EXISTS prayers (
  id text PRIMARY KEY,
  room text NOT NULL CHECK (room IN ('phat-giao','cong-giao','tinh-lang')),
  name text NOT NULL DEFAULT '' CHECK (char_length(name)<=40),
  message text NOT NULL CHECK (char_length(message) BETWEEN 2 AND 300),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected')),
  sender_key text NOT NULL,
  created_at bigint NOT NULL,
  reviewed_at bigint
);
CREATE INDEX IF NOT EXISTS idx_prayers_room_status_created ON prayers(room,status,created_at DESC,id DESC);
CREATE INDEX IF NOT EXISTS idx_prayers_status_created ON prayers(status,created_at DESC,id DESC);
CREATE TABLE IF NOT EXISTS prayer_offerings (
  room text NOT NULL,
  day integer NOT NULL,
  lit integer NOT NULL DEFAULT 0,
  PRIMARY KEY(room,day)
);
CREATE TABLE IF NOT EXISTS prayer_limits (
  sender_key text NOT NULL,
  kind text NOT NULL,
  bucket bigint NOT NULL,
  attempts integer NOT NULL,
  PRIMARY KEY(sender_key,kind,bucket)
);
CREATE INDEX IF NOT EXISTS idx_prayer_limits_bucket ON prayer_limits(bucket)
