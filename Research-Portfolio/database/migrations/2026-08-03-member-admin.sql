-- 成员分类与案例授权 + 新用户申请
-- category: 'team' 研究团队成员（全站编辑） / 'collab' 共创合作者（仅授权案例）

ALTER TABLE members
  ADD COLUMN IF NOT EXISTS category TEXT NOT NULL DEFAULT 'team';
ALTER TABLE members
  ADD COLUMN IF NOT EXISTS case_slugs_json TEXT NOT NULL DEFAULT '[]';
ALTER TABLE members
  ADD COLUMN IF NOT EXISTS org TEXT NOT NULL DEFAULT '';
ALTER TABLE members
  ADD COLUMN IF NOT EXISTS avatar_key TEXT;

CREATE TABLE IF NOT EXISTS access_requests (
  id BIGSERIAL PRIMARY KEY,
  email TEXT NOT NULL,
  name TEXT,
  note TEXT,
  source TEXT NOT NULL DEFAULT 'login',
  status TEXT NOT NULL DEFAULT 'pending',
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_access_requests_status
  ON access_requests (status, created_at);
