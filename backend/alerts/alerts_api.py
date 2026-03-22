from flask import jsonify
from auth.rbac import role_required
from alerts.alert_engine import generate_alerts
from database.database import get_db

@role_required(["admin", "analyst"])
def run_alert_engine():
    count = generate_alerts()
    return jsonify({
        "message": "Alert engine executed",
        "alerts_created": count
    })


@role_required(["admin", "analyst", "viewer"])
def get_alerts():
    db = get_db()

    alerts = db.execute("""
        SELECT id, src_ip, attack_type, severity, created_at, status FROM alerts ORDER BY created_at DESC
    """).fetchall()

    return jsonify([dict(alert) for alert in alerts])