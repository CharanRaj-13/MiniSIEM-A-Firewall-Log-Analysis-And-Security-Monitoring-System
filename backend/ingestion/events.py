from flask import request, jsonify
from database.database import get_db
from auth.rbac import role_required

@role_required(["admin", "analyst"])
def ingest_event():
    data = request.json

    required = [
        "action", "interface", "src_ip", "dst_ip",
        "protocol", "src_port", "dst_port", "category"
    ]

    if not all(k in data for k in required):
        return jsonify({"error": "Missing fields"}), 400

    db = get_db()
    db.execute("""
        INSERT INTO firewall_events
        (action, interface, src_ip, dst_ip, protocol, src_port, dst_port, category)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    """, (
        data["action"],
        data["interface"],
        data["src_ip"],
        data["dst_ip"],
        data["protocol"],
        data["src_port"],
        data["dst_port"],
        data["category"]
    ))

    db.commit()

    return jsonify({"message": "Event stored"}), 201
