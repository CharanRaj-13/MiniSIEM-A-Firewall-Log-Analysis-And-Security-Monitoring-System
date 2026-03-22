import sqlite3
import os
from flask import g, has_request_context

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DB_PATH = os.path.join(BASE_DIR, "database", "firewall.db")


def create_connection():
    conn = sqlite3.connect(
        DB_PATH,
        check_same_thread=False,
        timeout=30
    )

    conn.row_factory = sqlite3.Row

    # Stability boosters
    conn.execute("PRAGMA journal_mode=WAL;")
    conn.execute("PRAGMA synchronous=NORMAL;")
    conn.execute("PRAGMA busy_timeout = 5000;")

    return conn


def get_db():
    # If inside Flask request → use g
    if has_request_context():
        if "db" not in g:
            g.db = create_connection()
        return g.db

    # If outside request (collector, background jobs)
    return create_connection()

# -----Settings Initialization -----
def init_settings():
    db = get_db()

    db.execute("""
        CREATE TABLE IF NOT EXISTS settings (
            id INTEGER PRIMARY KEY DEFAULT 1,

            username TEXT,
            email TEXT,
            role TEXT,

            session_timeout INTEGER DEFAULT 30,
            jwt_expiry INTEGER DEFAULT 60,

            collector_ip TEXT,
            collector_username TEXT,
            log_path TEXT DEFAULT '/var/log/ufw.log',

            alert_high INTEGER DEFAULT 1,
            alert_medium INTEGER DEFAULT 1,
            alert_low INTEGER DEFAULT 0,

            email_enabled INTEGER DEFAULT 0,
            email_severity TEXT DEFAULT 'HIGH',
            email_cooldown INTEGER DEFAULT 30,

            sound_enabled INTEGER DEFAULT 1,
            browser_notifications INTEGER DEFAULT 1,

            auto_clear_time INTEGER DEFAULT 24
        )
    """)

    # Ensure single row exists
    existing = db.execute("SELECT * FROM settings WHERE id = 1").fetchone()

    if not existing:
        db.execute("INSERT INTO settings (id) VALUES (1)")

    db.commit()


# Close connection after request
def close_db(e=None):
    db = g.pop("db", None)

    if db is not None:
        db.close()