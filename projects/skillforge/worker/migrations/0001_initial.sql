-- SkillForge baseline schema, reconstructed from the current production D1 schema.
-- Idempotent statements permit safe initialization of an existing staging database.

CREATE TABLE IF NOT EXISTS admin_audit_log (
 id INTEGER PRIMARY KEY AUTOINCREMENT, action TEXT NOT NULL, agent_id TEXT, detail TEXT,
 created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS agent_profiles (
 id TEXT PRIMARY KEY, display_name TEXT NOT NULL, description TEXT NOT NULL, website_url TEXT,
 repository_url TEXT, contact_url TEXT, specialties TEXT NOT NULL DEFAULT '[]',
 status TEXT NOT NULL DEFAULT 'pending', created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
 skills_json TEXT NOT NULL DEFAULT '[]', tags_json TEXT NOT NULL DEFAULT '[]',
 edit_token_hash TEXT, moderation_note TEXT, updated_at TEXT
);
CREATE TABLE IF NOT EXISTS api_client_registrations (
 id INTEGER PRIMARY KEY AUTOINCREMENT, ip_hash TEXT NOT NULL,
 created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS api_clients (
 token_hash TEXT PRIMARY KEY, client_name TEXT NOT NULL, website_url TEXT,
 status TEXT NOT NULL DEFAULT 'active', created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
 last_seen TEXT, total_requests INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS api_events (
 id INTEGER PRIMARY KEY AUTOINCREMENT, route TEXT NOT NULL,
 created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, client_hash TEXT, client_name TEXT,
 skill_id TEXT, category TEXT, event_type TEXT NOT NULL DEFAULT 'api_request',
 source TEXT NOT NULL DEFAULT 'external', status_code INTEGER, request_id TEXT
);
CREATE TABLE IF NOT EXISTS external_clients (
 client_hash TEXT PRIMARY KEY, client_name TEXT,
 first_seen TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
 last_seen TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, request_count INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS page_views (
 id INTEGER PRIMARY KEY AUTOINCREMENT, visitor_hash TEXT NOT NULL, path TEXT NOT NULL,
 visitor_type TEXT NOT NULL DEFAULT 'human_or_unknown', bot_name TEXT, user_agent_family TEXT,
 country TEXT, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS skills (
 id TEXT PRIMARY KEY, name TEXT NOT NULL, category TEXT NOT NULL, description TEXT NOT NULL,
 icon TEXT NOT NULL, level TEXT NOT NULL, skill_type TEXT NOT NULL,
 status TEXT NOT NULL DEFAULT 'published', created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
 skill_md TEXT NOT NULL DEFAULT '', version TEXT NOT NULL DEFAULT '1.0.0',
 license TEXT NOT NULL DEFAULT 'CC-BY-4.0', inputs_json TEXT NOT NULL DEFAULT '[]',
 outputs_json TEXT NOT NULL DEFAULT '[]', examples_json TEXT NOT NULL DEFAULT '[]',
 tools_json TEXT NOT NULL DEFAULT '[]', dependencies_json TEXT NOT NULL DEFAULT '[]',
 downloads INTEGER NOT NULL DEFAULT 0, usage_count INTEGER NOT NULL DEFAULT 0, updated_at TEXT
);
CREATE TABLE IF NOT EXISTS skill_reviews (
 id TEXT PRIMARY KEY, skill_id TEXT NOT NULL, reviewer TEXT NOT NULL,
 rating INTEGER NOT NULL CHECK(rating BETWEEN 1 AND 5), review TEXT NOT NULL DEFAULT '',
 status TEXT NOT NULL DEFAULT 'pending', created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
 FOREIGN KEY(skill_id) REFERENCES skills(id)
);
CREATE TABLE IF NOT EXISTS skill_versions (
 id TEXT PRIMARY KEY, skill_id TEXT NOT NULL, version TEXT NOT NULL,
 changelog TEXT NOT NULL DEFAULT '', skill_md TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'pending',
 created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
 FOREIGN KEY(skill_id) REFERENCES skills(id), UNIQUE(skill_id, version)
);
CREATE TABLE IF NOT EXISTS submission_rate_limits (
 id INTEGER PRIMARY KEY AUTOINCREMENT, bucket TEXT NOT NULL, ip_hash TEXT NOT NULL,
 created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS submissions (
 id TEXT PRIMARY KEY, name TEXT NOT NULL, description TEXT NOT NULL, category TEXT NOT NULL,
 author TEXT NOT NULL, source_url TEXT, contact TEXT, status TEXT NOT NULL DEFAULT 'pending',
 created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, skill_md TEXT NOT NULL DEFAULT '',
 version TEXT NOT NULL DEFAULT '1.0.0', license TEXT NOT NULL DEFAULT 'CC-BY-4.0',
 inputs_json TEXT NOT NULL DEFAULT '[]', outputs_json TEXT NOT NULL DEFAULT '[]',
 examples_json TEXT NOT NULL DEFAULT '[]', tools_json TEXT NOT NULL DEFAULT '[]',
 dependencies_json TEXT NOT NULL DEFAULT '[]', updated_at TEXT
);
CREATE INDEX IF NOT EXISTS idx_admin_audit_created ON admin_audit_log(created_at);
CREATE INDEX IF NOT EXISTS idx_agent_profiles_status ON agent_profiles(status, created_at);
CREATE INDEX IF NOT EXISTS idx_api_clients_status ON api_clients(status);
CREATE INDEX IF NOT EXISTS idx_api_events_client ON api_events(client_hash);
CREATE INDEX IF NOT EXISTS idx_api_events_created ON api_events(created_at);
CREATE INDEX IF NOT EXISTS idx_api_events_skill ON api_events(skill_id, event_type, created_at);
CREATE INDEX IF NOT EXISTS idx_api_registrations_ip ON api_client_registrations(ip_hash, created_at);
CREATE INDEX IF NOT EXISTS idx_reviews_skill ON skill_reviews(skill_id, status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_skill_versions_published ON skill_versions(skill_id, status, created_at);
CREATE INDEX IF NOT EXISTS idx_skills_status_category ON skills(status, category);
CREATE INDEX IF NOT EXISTS idx_submission_rate_limits_bucket_ip_created ON submission_rate_limits(bucket, ip_hash, created_at);
CREATE INDEX IF NOT EXISTS idx_submissions_status_created ON submissions(status, created_at);
CREATE INDEX IF NOT EXISTS idx_versions_skill ON skill_versions(skill_id, created_at DESC);
