import datetime
from flask import jsonify
from database.database import get_db
from auth.rbac import role_required
from . import dashboard_bp

# -----Summary-----
@dashboard_bp.route("/api/dashboard/summary", methods=["GET"])
@role_required(["admin", "analyst", "viewer"])
def summary():

    db = get_db()

    total_events = db.execute(
        "SELECT COUNT(*) as count FROM firewall_events"
    ).fetchone()["count"]

    total_alerts = db.execute(
        "SELECT COUNT(*) as count FROM alerts"
    ).fetchone()["count"]

    high_events = db.execute(
        "SELECT COUNT(*) as count FROM firewall_events WHERE severity='HIGH'"
    ).fetchone()["count"]

    medium_events = db.execute(
        "SELECT COUNT(*) as count FROM firewall_events WHERE severity='MEDIUM'"
    ).fetchone()["count"]

    low_events = db.execute(
        "SELECT COUNT(*) as count FROM firewall_events WHERE severity='LOW'"
    ).fetchone()["count"]

    unique_attackers = db.execute(
        "SELECT COUNT(DISTINCT src_ip) as count FROM firewall_events"
    ).fetchone()["count"]

    events_last_5 = db.execute(
        "SELECT COUNT(*) as count FROM firewall_events WHERE timestamp >= datetime('now','-5 minutes')"
    ).fetchone()["count"]

    open_alerts = db.execute(
        "SELECT COUNT(*) as count FROM alerts WHERE status='ACTIVE'"
    ).fetchone()["count"]

    return jsonify({
        "total_events": total_events,
        "total_alerts": total_alerts,
        "high_severity_events": high_events,
        "medium_severity_events": medium_events,
        "low_severity_events": low_events,
        "unique_attackers": unique_attackers,
        "events_last_5": events_last_5,
        "open_alerts": open_alerts
    })

# -----Top Attackers-----
@dashboard_bp.route("/api/dashboard/top-attackers", methods=["GET"])
@role_required(["admin", "analyst"])
def top_attackers():

    db = get_db()

    rows = db.execute("""
        SELECT src_ip AS ip, COUNT(*) AS count
        FROM firewall_events
        WHERE timestamp >= datetime('now','-10 minutes')
        AND src_ip NOT LIKE 'fe80:%'
        AND src_ip NOT LIKE '0000:%'
        AND src_ip != '0000:0000:0000:0000:0000:0000:0000:0001'
        GROUP BY src_ip
        ORDER BY count DESC
        LIMIT 10
    """).fetchall()

    return jsonify([dict(row) for row in rows])

# -----Recent Alerts-----
@dashboard_bp.route("/api/dashboard/recent-alerts", methods=["GET"])
@role_required(["admin", "analyst", "viewer"])
def recent_alerts():

    db = get_db()

    rows = db.execute("""
        SELECT id,event_id,src_ip,attack_type,severity,status,acknowledged_by,acknowledged_at,resolved_by,resolved_at,created_at
        FROM alerts
        ORDER BY created_at DESC
        LIMIT 10
    """).fetchall()

    return jsonify([dict(row) for row in rows])

# -----Severity Distribution-----
@dashboard_bp.route("/api/dashboard/severity-distribution", methods=["GET"])
@role_required(["admin", "analyst", "viewer"])
def severity_distribution():

    db = get_db()

    rows = db.execute("""
        SELECT severity, COUNT(*) as count
        FROM firewall_events
        GROUP BY severity
        ORDER BY count DESC
    """).fetchall()

    return jsonify([
        {
            "severity": row["severity"],
            "count": row["count"]
        }
        for row in rows
    ])

# -----Attack Type Distribution-----
@dashboard_bp.route("/api/dashboard/attack-type-distribution", methods=["GET"])
@role_required(["admin", "analyst", "viewer"])
def attack_type_distribution():

    db = get_db()

    rows = db.execute("""
        SELECT attack_type, COUNT(*) as count
        FROM firewall_events
        WHERE attack_type IS NOT NULL
        GROUP BY attack_type
        ORDER BY count DESC
    """).fetchall()

    return jsonify([
        {
            "attack_type": row["attack_type"],
            "count": row["count"]
        }
        for row in rows
    ])

# -----Timeline-----
@dashboard_bp.route("/api/dashboard/timeline", methods=["GET"])
@role_required(["admin", "analyst", "viewer"])
def timeline():

    db = get_db()

    rows = db.execute("""
        SELECT strftime('%H:%M:%S', timestamp) AS time,
           COUNT(*) AS count
        FROM firewall_events
        WHERE timestamp >= datetime('now', '-30 seconds')
        GROUP BY (strftime('%s', timestamp) / 5)
        ORDER BY time
    """).fetchall()

    return jsonify([
        {
            "time": row["time"],   
            "count": row["count"]
        }
        for row in rows
    ])

# -----Attack Map Data-----
@dashboard_bp.route("/api/dashboard/attack-map", methods=["GET"])
@role_required(["admin", "analyst", "viewer"])
def attack_map():

    db = get_db()

    rows = db.execute("""
        SELECT src_ip, COUNT(*) as count
        FROM firewall_events
        WHERE src_ip NOT LIKE 'fe80:%'
        AND src_ip NOT LIKE '0000:%'
        AND src_ip NOT LIKE '0000:0000:0000:0000:0000:0000:0000:0001'
        GROUP BY src_ip
        ORDER BY count DESC
        LIMIT 20
    """).fetchall()

    return jsonify([dict(row) for row in rows])

# -----Live Event Feed-----
@dashboard_bp.route("/api/dashboard/live-events", methods=["GET"])
@role_required(["admin", "analyst", "viewer"])
def live_events():

    db = get_db()

    rows = db.execute("""
        SELECT
            timestamp,
            src_ip,
            dst_port,
            protocol,
            attack_type,
            severity
        FROM firewall_events
        ORDER BY timestamp DESC
        LIMIT 20
    """).fetchall()

    return jsonify([dict(row) for row in rows])

# -----SystemHealth-----
@dashboard_bp.route("/api/system/health", methods=["GET"])
def system_health():

    db = get_db()

    # ---------- DATABASE CHECK ----------
    try:
        db.execute("SELECT 1")
        db_status = "Connected"
    except:
        db_status = "Disconnected"

    # ---------- LAST EVENT ----------
    event = db.execute("""
        SELECT timestamp
        FROM firewall_events
        ORDER BY timestamp DESC
        LIMIT 1
    """).fetchone()

    if event:

        last_event = event["timestamp"]

        last_event_time = datetime.datetime.strptime(
            last_event, "%Y-%m-%d %H:%M:%S"
        )

        diff = (datetime.datetime.utcnow() - last_event_time).total_seconds()

        collector_status = "Online" if diff < 60 else "Inactive"

    else:

        last_event = None
        collector_status = "Offline"

    # ---------- EVENTS LAST 5 MIN ----------
    events_last_5 = db.execute("""
        SELECT COUNT(*) as count
        FROM firewall_events
        WHERE timestamp >= datetime('now','-5 minutes')
    """).fetchone()["count"]

    # ---------- EVENTS PER MINUTE ----------
    events_per_min = db.execute("""
        SELECT COUNT(*) as count
        FROM firewall_events
        WHERE timestamp >= datetime('now','-1 minute')
    """).fetchone()["count"]

    # ---------- ACTIVE ATTACKERS ----------
    active_attackers = db.execute("""
        SELECT COUNT(DISTINCT src_ip) as count
        FROM firewall_events
        WHERE timestamp >= datetime('now','-5 minutes')
    """).fetchone()["count"]

    # ---------- CURRENT THREAT LEVEL ----------
    threat = db.execute("""
        SELECT severity
        FROM alerts
        ORDER BY created_at DESC
        LIMIT 1
    """).fetchone()

    threat_level = threat["severity"] if threat else "NONE"

    # ---------- TOTAL EVENTS ----------
    total_events = db.execute("""
        SELECT COUNT(*) as count
        FROM firewall_events
    """).fetchone()["count"]

    return jsonify({
        "collector": collector_status,
        "database": db_status,
        "last_event": last_event,
        "events_last_5": events_last_5,
        "events_per_min": events_per_min,
        "active_attackers": active_attackers,
        "threat_level": threat_level,
        "total_events": total_events
    })

# -----Events List-----
@dashboard_bp.route("/api/events", methods=["GET"])
def get_events():

    db = get_db()

    events = db.execute("""
        SELECT
            id,
            timestamp,
            src_ip,
            dst_ip,
            src_port,
            dst_port,
            protocol,
            action,
            severity,
            attack_type,
            session_id,
            interface,
            category
        FROM firewall_events
        ORDER BY timestamp DESC
        LIMIT 500
    """).fetchall()

    return jsonify([dict(row) for row in events])

# -----Notification API-----
@dashboard_bp.route("/api/notifications", methods=["GET"])
def get_notifications():
    db = get_db()

    notifications = db.execute("""
        SELECT * FROM notifications
        ORDER BY created_at DESC
        LIMIT 50
    """).fetchall()

    return jsonify([dict(row) for row in notifications])

# ----- Unread Notification ------
@dashboard_bp.route("/api/notifications/unread-count", methods=["GET"])
def get_unread_count():
    db = get_db()

    count = db.execute("""
        SELECT COUNT(*) as count FROM notifications
        WHERE is_read = 0
    """).fetchone()

    return jsonify({"unread": count["count"]})

# ----- MarkAsRead Notification -----
@dashboard_bp.route("/api/notifications/mark-read/<int:id>", methods=["PUT"])
def mark_notification_read(id):
    db = get_db()

    db.execute("""
        UPDATE notifications
        SET is_read = 1
        WHERE id = ?
    """, (id,))

    db.commit()

    return jsonify({"message": "Marked as read"})

# ----- MarkAllAsRead Notification -----
@dashboard_bp.route("/api/notifications/mark-all-read", methods=["PUT"])
def mark_all_notifications_read():
    db = get_db()

    db.execute("""
        UPDATE notifications
        SET is_read = 1
        WHERE is_read = 0
    """)

    db.commit()

    return jsonify({"message": "All marked as read"})

