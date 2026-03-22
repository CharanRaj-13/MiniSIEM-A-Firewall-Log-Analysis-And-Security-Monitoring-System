CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL
);

-- FIREWALL EVENTS TABLE
CREATE TABLE IF NOT EXISTS firewall_events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,

    src_ip TEXT,
    dst_ip TEXT,
    protocol TEXT,
    src_port TEXT,
    dst_port TEXT,

    action TEXT,        -- ALLOW / BLOCK
    severity TEXT,      -- INFO / WARNING / CRITICAL
    attack_type TEXT,   -- Port Scan / Brute Force / Recon
    session_id TEXT
);