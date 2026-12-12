ALTER TABLE contributions ADD COLUMN IF NOT EXISTS content_type text;
UPDATE contributions SET content_type=CASE WHEN image_key IS NOT NULL THEN 'image' ELSE 'article' END WHERE content_type IS NULL;
ALTER TABLE contributions ALTER COLUMN content_type SET DEFAULT 'article';
ALTER TABLE contributions ALTER COLUMN content_type SET NOT NULL;
CREATE INDEX IF NOT EXISTS idx_contributions_type_status ON contributions(content_type,status,created_at DESC,id DESC);
