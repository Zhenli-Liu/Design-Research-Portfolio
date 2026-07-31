CREATE TABLE IF NOT EXISTS cases (
  slug TEXT PRIMARY KEY,
  category TEXT NOT NULL,
  title TEXT NOT NULL,
  home_summary TEXT NOT NULL,
  outcome TEXT NOT NULL,
  findings_json TEXT NOT NULL,
  roles_json TEXT NOT NULL,
  partners TEXT NOT NULL,
  methods_json TEXT NOT NULL,
  cover_key TEXT,
  visual TEXT NOT NULL,
  sort_order INTEGER NOT NULL,
  updated_at TEXT NOT NULL,
  updated_by TEXT
);

CREATE INDEX IF NOT EXISTS cases_sort_order_idx ON cases (sort_order);

CREATE TABLE IF NOT EXISTS skills (
  slug TEXT PRIMARY KEY,
  code TEXT NOT NULL,
  name TEXT NOT NULL,
  summary TEXT NOT NULL,
  markdown TEXT NOT NULL,
  file_key TEXT,
  file_name TEXT,
  file_type TEXT NOT NULL,
  is_public BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INTEGER NOT NULL,
  updated_at TEXT NOT NULL,
  updated_by TEXT
);

CREATE INDEX IF NOT EXISTS skills_sort_order_idx ON skills (sort_order);

CREATE TABLE IF NOT EXISTS members (
  email TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  role TEXT NOT NULL,
  permissions_json TEXT NOT NULL,
  status TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_members_status ON members (status);

CREATE TABLE IF NOT EXISTS member_sessions (
  token_hash TEXT PRIMARY KEY,
  member_email TEXT NOT NULL,
  created_at TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  last_seen_at TEXT NOT NULL,
  user_agent TEXT
);

CREATE INDEX IF NOT EXISTS idx_member_sessions_email
  ON member_sessions (member_email);
CREATE INDEX IF NOT EXISTS idx_member_sessions_expires
  ON member_sessions (expires_at);

CREATE TABLE IF NOT EXISTS login_attempts (
  id BIGSERIAL PRIMARY KEY,
  identifier TEXT NOT NULL,
  succeeded BOOLEAN NOT NULL,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_login_attempts_identifier_created
  ON login_attempts (identifier, created_at);

CREATE TABLE IF NOT EXISTS audit_logs (
  id BIGSERIAL PRIMARY KEY,
  actor_email TEXT,
  action TEXT NOT NULL,
  target TEXT,
  detail_json TEXT,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at
  ON audit_logs (created_at);
