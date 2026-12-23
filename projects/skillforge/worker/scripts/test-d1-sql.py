#!/usr/bin/env python3
"""Validate the SkillForge D1 baseline and public catalogue seed with SQLite."""

from pathlib import Path
import sqlite3

ROOT = Path(__file__).resolve().parents[1]
migration = (ROOT / "migrations" / "0001_initial.sql").read_text(encoding="utf-8")
seed = (ROOT / "seed" / "skills.sql").read_text(encoding="utf-8")

db = sqlite3.connect(":memory:")
db.execute("PRAGMA foreign_keys = ON")
db.executescript(migration)
db.executescript(seed)
db.executescript(migration)  # The baseline must be safe to re-apply.
db.executescript(seed)       # The public seed must be idempotent too.

expected_tables = {
    "admin_audit_log", "agent_profiles", "api_client_registrations",
    "api_clients", "api_events", "external_clients", "page_views",
    "skills", "skill_reviews", "skill_versions",
    "submission_rate_limits", "submissions",
}
actual_tables = {
    row[0] for row in db.execute(
        "SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'"
    )
}
assert expected_tables.issubset(actual_tables), (
    f"Missing tables: {sorted(expected_tables - actual_tables)}"
)

count = db.execute("SELECT COUNT(*) FROM skills").fetchone()[0]
published = db.execute(
    "SELECT COUNT(*) FROM skills WHERE status='published'"
).fetchone()[0]
unique_ids = db.execute("SELECT COUNT(DISTINCT id) FROM skills").fetchone()[0]
assert count == 35, f"Expected 35 seeded skills, got {count}"
assert published == 35, f"Expected 35 published skills, got {published}"
assert unique_ids == 35, f"Expected 35 unique skill IDs, got {unique_ids}"

for table in (
    "agent_profiles", "submissions", "api_clients", "api_events",
    "page_views", "external_clients", "admin_audit_log",
    "submission_rate_limits", "api_client_registrations",
    "skill_reviews", "skill_versions",
):
    rows = db.execute(f"SELECT COUNT(*) FROM {table}").fetchone()[0]
    assert rows == 0, f"Public seed unexpectedly populated {table}: {rows}"

counters = db.execute(
    "SELECT COUNT(*) FROM skills WHERE downloads <> 0 OR usage_count <> 0"
).fetchone()[0]
assert counters == 0, f"Seed must reset operational counters, found {counters}"

fk_errors = list(db.execute("PRAGMA foreign_key_check"))
assert not fk_errors, f"Foreign key violations: {fk_errors}"

print("PASS D1 baseline creates the required schema")
print("PASS D1 baseline is idempotent")
print("PASS public skill seed is idempotent")
print("PASS 35 published skills are seeded exactly once")
print("PASS operational and user-generated tables remain empty")
print("PASS skill usage/download counters are reset")
print("PASS foreign key check")
