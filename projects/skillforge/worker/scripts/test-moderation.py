#!/usr/bin/env python3
"""Exercise SkillForge moderation SQL and transaction invariants in SQLite."""

from pathlib import Path
import sqlite3

ROOT = Path(__file__).resolve().parents[1]
migration = (ROOT / "migrations" / "0001_initial.sql").read_text(encoding="utf-8")
db = sqlite3.connect(":memory:")
db.execute("PRAGMA foreign_keys = ON")
db.executescript(migration)

def add_agent(agent_id: str) -> None:
    db.execute(
        "INSERT INTO agent_profiles(id,display_name,description,specialties,status) VALUES(?,?,?,?, 'pending')",
        (agent_id, "CI Smoke Agent", "Synthetic profile for automated moderation tests.", '["TEST"]'),
    )

def add_submission(submission_id: str, name: str) -> None:
    skill_md = "# " + name + "\n\n" + ("Synthetic test-only skill content. " * 80)
    assert len(skill_md) >= 1200
    db.execute(
        """INSERT INTO submissions(id,name,description,category,author,status,skill_md)
           VALUES(?,?,?,?,?,'pending',?)""",
        (submission_id, name, "Synthetic test-only submission.", "DEVELOPMENT", "CI", skill_md),
    )

def approve_skill(submission_id: str, slug: str) -> None:
    with db:
        changed = db.execute(
            "UPDATE submissions SET status='processing',updated_at=CURRENT_TIMESTAMP WHERE id=? AND status='pending'",
            (submission_id,),
        ).rowcount
        assert changed == 1, "pending submission transition must affect one row"
        inserted = db.execute(
            """INSERT INTO skills(id,name,category,description,icon,level,skill_type,status,skill_md,version,license)
               SELECT ?,name,category,description,'sparkles','Intermediate','Community Skill','published',skill_md,'1.0.0','CC-BY-4.0'
               FROM submissions WHERE id=? AND status='processing'""",
            (slug, submission_id),
        ).rowcount
        assert inserted == 1, "exactly one published skill must be inserted"
        updated = db.execute(
            "UPDATE submissions SET status='approved',updated_at=CURRENT_TIMESTAMP WHERE id=? AND status='processing'",
            (submission_id,),
        ).rowcount
        assert updated == 1, "processing submission must transition to approved"

def audit(kind: str, action: str, entity_id: str) -> None:
    db.execute(
        "INSERT INTO admin_audit_log(action,agent_id,detail) VALUES(?,?,?)",
        (kind + "_" + action, entity_id, '{"test":true}'),
    )

# Agent approve and reject are one-way transitions.
add_agent("ci-agent-approve")
add_agent("ci-agent-reject")
assert db.execute(
    "UPDATE agent_profiles SET status='approved' WHERE id=? AND status='pending'",
    ("ci-agent-approve",),
).rowcount == 1
audit("agent", "approve", "ci-agent-approve")
assert db.execute(
    "UPDATE agent_profiles SET status='rejected' WHERE id=? AND status='pending'",
    ("ci-agent-reject",),
).rowcount == 1
audit("agent", "reject", "ci-agent-reject")
assert db.execute(
    "UPDATE agent_profiles SET status='approved' WHERE id=? AND status='pending'",
    ("ci-agent-approve",),
).rowcount == 0

# Skill approval publishes one row and marks the submission approved.
add_submission("ci-skill-approve", "CI Approved Skill")
approve_skill("ci-skill-approve", "ci-approved-skill")
audit("skill", "approve", "ci-skill-approve")
assert db.execute(
    "SELECT status FROM submissions WHERE id='ci-skill-approve'"
).fetchone()[0] == "approved"
assert db.execute(
    "SELECT status FROM skills WHERE id='ci-approved-skill'"
).fetchone()[0] == "published"

# Skill rejection does not publish a catalogue row.
add_submission("ci-skill-reject", "CI Rejected Skill")
assert db.execute(
    "UPDATE submissions SET status='rejected' WHERE id=? AND status='pending'",
    ("ci-skill-reject",),
).rowcount == 1
audit("skill", "reject", "ci-skill-reject")
assert db.execute(
    "SELECT COUNT(*) FROM skills WHERE id='ci-rejected-skill-ci-ski'"
).fetchone()[0] == 0

# A duplicate published slug must roll back the entire approval batch.
add_submission("ci-collision", "Collision Skill")
collision_slug = "collision-skill-ci-col"
db.execute(
    """INSERT INTO skills(id,name,category,description,icon,level,skill_type,status)
       VALUES(?,?,?,?,?,?,?,?)""",
    (collision_slug, "Existing", "DEVELOPMENT", "Existing fixture", "sparkles", "Intermediate", "Community Skill", "published"),
)
db.commit()  # Keep the collision fixture outside the transaction under test.
try:
    approve_skill("ci-collision", collision_slug)
    raise AssertionError("duplicate skill slug should have failed")
except sqlite3.IntegrityError:
    pass
assert db.execute(
    "SELECT status FROM submissions WHERE id='ci-collision'"
).fetchone()[0] == "pending", "failed approval must leave submission pending"
assert db.execute(
    "SELECT COUNT(*) FROM skills WHERE id=?",
    (collision_slug,),
).fetchone()[0] == 1, "failed approval must not create a duplicate skill"

audit_rows = db.execute("SELECT COUNT(*) FROM admin_audit_log").fetchone()[0]
assert audit_rows == 4, f"Expected four successful moderation audit rows, got {audit_rows}"
print("PASS agent approve/reject transitions and idempotency")
print("PASS skill approval publishes exactly one catalogue row")
print("PASS skill rejection does not publish")
print("PASS duplicate-slug approval rolls back atomically")
print("PASS successful moderation actions write audit records")
