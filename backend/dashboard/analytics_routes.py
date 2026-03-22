from flask import Blueprint, jsonify, request
from datetime import datetime, timedelta
from database.database import get_db
from auth.rbac import role_required

analytics_bp = Blueprint("analytics_bp", __name__)


# =========================
# ATTACK TREND (HOURLY)
# =========================
@analytics_bp.route("/api/analytics/trend", methods=["GET"])
def attack_trend():

    db = get_db()

    trend = db.execute("""
        SELECT 
            strftime('%H:00', timestamp) AS hour,
            COUNT(*) AS count
        FROM firewall_events
        GROUP BY hour
        ORDER BY hour
    """).fetchall()

    result = []

    for row in trend:
        result.append({
            "time": row["hour"],
            "count": row["count"]
        })

    return jsonify(result)


# =========================
# Top Attackers
# =========================
@analytics_bp.route("/api/analytics/top-attackers", methods=["GET"])
def top_attackers():

    db = get_db()

    attackers = db.execute("""
        SELECT src_ip, COUNT(*) AS count
        FROM firewall_events
        WHERE src_ip IS NOT NULL
        GROUP BY src_ip
        ORDER BY count DESC
        LIMIT 10
    """).fetchall()

    result = []

    for row in attackers:
        result.append({
            "ip": row["src_ip"],
            "count": row["count"]
        })

    return jsonify(result)


# =========================
# Ports
# =========================
@analytics_bp.route("/api/analytics/ports", methods=["GET"])
def targeted_ports():

    db = get_db()

    ports = db.execute("""
        SELECT TRIM(dst_port) AS port, COUNT(*) AS count
        FROM firewall_events
        WHERE dst_port IS NOT NULL
        GROUP BY port
        ORDER BY count DESC
        LIMIT 10
    """).fetchall()

    result = []

    for row in ports:
        result.append({
            "port": row["port"],
            "count": row["count"]
        })

    return jsonify(result)

# =========================
# Protocols
# =========================
@analytics_bp.route("/api/analytics/protocols", methods=["GET"])
def protocol_distribution():

    db = get_db()

    protocols = db.execute("""
        SELECT protocol, COUNT(*) AS count
        FROM firewall_events
        WHERE protocol IS NOT NULL
        GROUP BY protocol
        ORDER BY count DESC
    """).fetchall()

    result = []

    for row in protocols:
        result.append({
            "protocol": row["protocol"],
            "count": row["count"]
        })

    return jsonify(result)

# =========================
# Attack Types
# =========================
@analytics_bp.route("/api/analytics/attack-types", methods=["GET"])
def attack_types():

    db = get_db()

    attacks = db.execute("""
        SELECT attack_type, COUNT(*) AS count
        FROM firewall_events
        WHERE attack_type IS NOT NULL
        GROUP BY attack_type
        ORDER BY count DESC
    """).fetchall()

    result = []

    for row in attacks:
        result.append({
            "type": row["attack_type"],
            "count": row["count"]
        })

    return jsonify(result)


# =========================
# Heatmap
# =========================
@analytics_bp.route("/api/analytics/heatmap", methods=["GET"])
def attack_heatmap():

    db = get_db()

    rows = db.execute("""
        SELECT 
            strftime('%w', timestamp) AS day,
            strftime('%H', timestamp) AS hour,
            COUNT(*) AS count
        FROM firewall_events
        GROUP BY day, hour
        ORDER BY day, hour
    """).fetchall()

    result = []

    for row in rows:
        result.append({
            "day": int(row["day"]),
            "hour": int(row["hour"]),
            "count": row["count"]
        })

    return jsonify(result)

# =========================
# Attack Growth
# =========================
@analytics_bp.route("/api/analytics/growth", methods=["GET"])
def attack_growth():

    db = get_db()

    # 🕐 Current time
    now = datetime.utcnow()
    one_hour_ago = now - timedelta(hours=1)
    two_hours_ago = now - timedelta(hours=2)

    # 🔢 Current 1 hour count
    curr = db.execute("""
        SELECT COUNT(*) as count
        FROM firewall_events
        WHERE timestamp >= ?
    """, (one_hour_ago,)).fetchone()["count"]

    # 🔢 Previous 1 hour count
    prev = db.execute("""
        SELECT COUNT(*) as count
        FROM firewall_events
        WHERE timestamp >= ? AND timestamp < ?
    """, (two_hours_ago, one_hour_ago)).fetchone()["count"]

    # 📈 Growth calculation
    if prev == 0:
        growth = 100 if curr > 0 else 0
    else:
        growth = round(((curr - prev) / prev) * 100, 2)

    return jsonify({
        "growth": growth
    })

# =========================
# Velocity
# =========================
@analytics_bp.route("/api/analytics/velocity", methods=["GET"])
def attack_velocity():

    db = get_db()

    rows = db.execute("""
        SELECT 
            strftime('%Y-%m-%d %H', timestamp) AS hour,
            COUNT(*) AS count
        FROM firewall_events
        GROUP BY hour
        ORDER BY hour DESC
        LIMIT 1
    """).fetchall()

    velocity = rows[0]["count"] if rows else 0

    return jsonify({
        "velocity": velocity
    })

# =========================
# Reputation Score
# score = total_attacks * 0.5 + unique_ports * 3 + unique_attack_types * 5
# A Suspicious IP Reputation Score is a numerical value that represents how malicious or risky an IP address appears based on its behavior in the network.
# =========================
@analytics_bp.route("/api/analytics/reputation", methods=["GET"])
def ip_reputation():

    db = get_db()

    rows = db.execute("""
        SELECT 
            src_ip,
            COUNT(*) as attacks,
            COUNT(DISTINCT dst_port) as ports,
            COUNT(DISTINCT attack_type) as attack_types
        FROM firewall_events
        WHERE src_ip IS NOT NULL
        GROUP BY src_ip
        ORDER BY attacks DESC
        LIMIT 10
    """).fetchall()

    max_attacks = rows[0]["attacks"] if rows else 1

    result = []

    for row in rows:

        attack_score = (row["attacks"] / max_attacks) * 40
        port_score = min(row["ports"] * 3, 30)
        type_score = min(row["attack_types"] * 10, 30)

        score = attack_score + port_score + type_score

        result.append({
            "ip": row["src_ip"],
            "score": round(score,2),
            "attacks": row["attacks"]
        })

    return jsonify(result)

# =========================
# Persistence Score
# Persistence = active_attack_hours / total_attack_hours
# An Attacker Persistence Score measures how consistently an attacker attempts to interact with the system over time.
# =========================
@analytics_bp.route("/api/analytics/persistence", methods=["GET"])
def attacker_persistence():

    db = get_db()

    rows = db.execute("""
        SELECT 
            src_ip,
            COUNT(*) as attacks,
            COUNT(DISTINCT strftime('%H', timestamp)) as active_hours
        FROM firewall_events
        WHERE src_ip IS NOT NULL
        GROUP BY src_ip
        ORDER BY attacks DESC
        LIMIT 10
    """).fetchall()

    result = []

    for row in rows:

        persistence = (row["active_hours"] / 24) * 100

        result.append({
            "ip": row["src_ip"],
            "persistence": round(persistence,2),
            "attacks": row["attacks"]
        })

    return jsonify(result)

# =========================
# IP Intelligence
# =========================
@analytics_bp.route("/api/analytics/intelligence", methods=["GET"])
def ip_intelligence():

    ip = request.args.get("ip")

    if not ip:
        return jsonify({"error": "IP address required"}), 400

    db = get_db()

    summary = db.execute("""
        SELECT
            COUNT(*) as attacks,
            COUNT(DISTINCT dst_port) as ports,
            COUNT(DISTINCT attack_type) as attack_types,
            MIN(timestamp) as first_seen,
            MAX(timestamp) as last_seen
        FROM firewall_events
        WHERE src_ip = ?
    """, (ip,)).fetchone()

    top_port = db.execute("""
        SELECT dst_port, COUNT(*) as c
        FROM firewall_events
        WHERE src_ip = ?
        GROUP BY dst_port
        ORDER BY c DESC
        LIMIT 1
    """, (ip,)).fetchone()

    top_attack = db.execute("""
        SELECT attack_type, COUNT(*) as c
        FROM firewall_events
        WHERE src_ip = ?
        GROUP BY attack_type
        ORDER BY c DESC
        LIMIT 1
    """, (ip,)).fetchone()

    return jsonify({
        "ip": ip,
        "attacks": summary["attacks"],
        "ports": summary["ports"],
        "attack_types": summary["attack_types"],
        "first_seen": summary["first_seen"],
        "last_seen": summary["last_seen"],
        "top_port": top_port["dst_port"] if top_port else None,
        "top_attack": top_attack["attack_type"] if top_attack else None
    })

@analytics_bp.route("/api/analytics/intelligence-list", methods=["GET"])
def ip_intelligence_list():

    db = get_db()

    rows = db.execute("""
        SELECT src_ip, COUNT(*) as attacks
        FROM firewall_events
        WHERE src_ip IS NOT NULL
        GROUP BY src_ip
        ORDER BY attacks DESC
        LIMIT 10
    """).fetchall()

    result = []

    for row in rows:
        result.append({
            "ip": row["src_ip"],
            "attacks": row["attacks"]
        })

    return jsonify(result)

# =========================
# Service Exposure
# =========================
@analytics_bp.route("/api/analytics/services", methods=["GET"])
def service_exposure():

    db = get_db()

    rows = db.execute("""
        SELECT dst_port, COUNT(*) as attacks
        FROM firewall_events
        WHERE dst_port IS NOT NULL
        GROUP BY dst_port
        ORDER BY attacks DESC
        LIMIT 10
    """).fetchall()

    result = []

    for row in rows:
        result.append({
            "port": row["dst_port"],
            "attacks": row["attacks"]
        })

    return jsonify(result)

# =========================
# Attack Correlation
# =========================
@analytics_bp.route("/api/analytics/correlation", methods=["GET"])
def attack_correlation():

    db = get_db()

    rows = db.execute("""
        SELECT attack_type, dst_port, COUNT(*) as count
        FROM firewall_events
        WHERE attack_type IS NOT NULL
        GROUP BY attack_type, dst_port
        ORDER BY count DESC
        LIMIT 50
    """).fetchall()

    result = []

    for row in rows:
        result.append({
            "attack_type": row["attack_type"],
            "port": row["dst_port"],
            "count": row["count"]
        })

    return jsonify(result)

# =========================
# Anomaly Detection
# =========================
@analytics_bp.route("/api/analytics/anomaly", methods=["GET"])
def anomaly_detection():

    db = get_db()

    # Average hourly attacks
    avg = db.execute("""
        SELECT AVG(count_per_hour) as avg_attacks
        FROM (
            SELECT COUNT(*) as count_per_hour
            FROM firewall_events
            GROUP BY strftime('%Y-%m-%d %H', timestamp)
        )
    """).fetchone()

    avg_attacks = avg["avg_attacks"] if avg["avg_attacks"] else 0

    # Current hour attacks
    current = db.execute("""
        SELECT COUNT(*) as current_attacks
        FROM firewall_events
        WHERE strftime('%Y-%m-%d %H', timestamp) =
              strftime('%Y-%m-%d %H', 'now')
    """).fetchone()

    current_attacks = current["current_attacks"]

    anomaly = current_attacks > (2 * avg_attacks)

    return jsonify({
        "average": round(avg_attacks,2),
        "current": current_attacks,
        "anomaly": anomaly
    })

# =========================
# Live Event Feed
# =========================
@analytics_bp.route("/api/analytics/live-events", methods=["GET"])
def live_events():

    db = get_db()

    rows = db.execute("""
        SELECT timestamp, src_ip, dst_port, attack_type, action
        FROM firewall_events
        ORDER BY timestamp DESC
        LIMIT 20
    """).fetchall()

    result = []

    for r in rows:
        result.append({
            "time": r["timestamp"],
            "ip": r["src_ip"],
            "port": r["dst_port"],
            "attack": r["attack_type"],
            "action": r["action"]
        })

    return jsonify(result)

# =========================
# Attack Intensity
# =========================
@analytics_bp.route("/api/analytics/intensity", methods=["GET"])
def attack_intensity():

    db = get_db()

    rows = db.execute("""
        SELECT
            src_ip,
            COUNT(*) as attacks,
            (strftime('%s', MAX(timestamp)) - strftime('%s', MIN(timestamp))) as duration
        FROM firewall_events
        GROUP BY src_ip
        HAVING attacks > 5
        ORDER BY attacks DESC
        LIMIT 10
    """).fetchall()

    result = []

    for r in rows:

        duration = r["duration"] if r["duration"] > 0 else 1
        intensity = r["attacks"] / duration

        result.append({
            "attacker": r["src_ip"],
            "attacks": r["attacks"],
            "intensity": round(intensity, 3)
        })

    return jsonify(result)