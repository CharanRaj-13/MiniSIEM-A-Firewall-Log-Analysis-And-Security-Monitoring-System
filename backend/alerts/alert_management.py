from flask import Blueprint, jsonify, request
from database.database import get_db
from auth.rbac import role_required

alert_bp = Blueprint("alert_bp", __name__)


@alert_bp.route("/api/alerts", methods=["GET"])
@role_required(["admin", "analyst"])
def get_alerts():

    db = get_db()

    alerts = db.execute("""
        SELECT id, src_ip, attack_type, severity, status, created_at
        FROM alerts
        ORDER BY created_at DESC
    """).fetchall()

    return jsonify([dict(a) for a in alerts])


@alert_bp.route("/api/alerts/<int:id>/acknowledge", methods=["PUT"])
@role_required(["admin", "analyst"])
def acknowledge_alert(id):

    user = request.user["username"]

    db = get_db()

    db.execute("""
        UPDATE alerts
        SET status='ACKNOWLEDGED',
            acknowledged_by=?,
            acknowledged_at=CURRENT_TIMESTAMP
        WHERE id=?
    """, (user, id))

    db.commit()

    return jsonify({"message": "Alert acknowledged"})


@alert_bp.route("/api/alerts/<int:id>/resolve", methods=["PUT"])
@role_required(["admin"])
def resolve_alert(id):

    user = request.user["username"]

    db = get_db()

    db.execute("""
        UPDATE alerts
        SET status='RESOLVED',
            resolved_by=?,
            resolved_at=CURRENT_TIMESTAMP
        WHERE id=?
    """, (user, id))

    db.commit()

    return jsonify({"message": "Alert resolved"})